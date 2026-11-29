import { after, NextResponse } from "next/server";
import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { PASS_MONTHS, isPlanId } from "@/lib/billing/plans";
import { periodEnd, stripe } from "@/lib/billing/stripe";
import { purchaseRows } from "@/lib/billing/entitlement";
import { caseTitle } from "@/lib/cases";
import { planEmail } from "@/lib/email/plan-email";
import { emailEnabled, sendEmail } from "@/lib/email/send";

/**
 * Stripe tells us here when a payment succeeded, a monthly plan changed or ended, or a payment
 * was refunded. This is the only place a plan is created. Signed with STRIPE_WEBHOOK_SECRET.
 * A non-2xx answer makes Stripe retry, so every step is safe to run twice.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const admin = createAdminClient();
  if (!secret || !process.env.STRIPE_SECRET_KEY || !admin) return NextResponse.json({ ok: false }, { status: 503 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await request.text(), request.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        // "unpaid" is a bank payment still on its way. A 100% off code leaves nothing to pay and still counts.
        if (session.payment_status === "unpaid") break;
        const { user_id, case_id, plan } = session.metadata ?? {};
        if (!user_id || !case_id || !isPlanId(plan)) break;
        const id = (v: string | { id: string } | null) => (typeof v === "string" ? v : (v?.id ?? null));

        // The case may have been removed while the person was paying; the plan then waits unused.
        const { data: c } = await admin
          .from("cases")
          .select("id, receipt_number, label, form_type, filing_category")
          .eq("id", case_id)
          .eq("user_id", user_id)
          .maybeSingle<{ id: string; receipt_number: string; label: string | null; form_type: string | null; filing_category: string | null }>();
        const { data: taken } = c ? await admin.from("alert_plans").select("id").eq("case_id", c.id).eq("status", "active").maybeSingle() : { data: null };
        const onCase = c && !taken;

        const subscriptionId = id(session.subscription);
        const sub = subscriptionId ? await stripe().subscriptions.retrieve(subscriptionId) : null;
        const expires = new Date();
        expires.setMonth(expires.getMonth() + PASS_MONTHS);
        const { kind, source, count } = purchaseRows(plan);

        const rows = Array.from({ length: count }, (_, slot) => ({
          user_id,
          case_id: slot === 0 && onCase ? c.id : null,
          receipt_number: slot === 0 && onCase ? c.receipt_number : null,
          kind,
          source,
          slot,
          stripe_session_id: session.id,
          stripe_customer_id: id(session.customer),
          stripe_subscription_id: subscriptionId,
          stripe_payment_intent_id: id(session.payment_intent),
          current_period_end: sub ? periodEnd(sub) : null,
          expires_at: kind === "pass" ? expires.toISOString() : null,
        }));
        // A retry finds the rows already there and changes nothing.
        const { data: created, error } = await admin
          .from("alert_plans")
          .upsert(rows, { onConflict: "stripe_session_id,slot", ignoreDuplicates: true })
          .select("id");
        if (error) throw error;

        // Only the first delivery creates rows, so the confirmation goes out once.
        if (created?.length && emailEnabled()) {
          const paidCents = session.amount_total ?? 0;
          after(async () => {
            try {
              const { data: profile } = await admin
                .from("profiles")
                .select("email, first_name, email_notifications")
                .eq("user_id", user_id)
                .maybeSingle<{ email: string | null; first_name: string | null; email_notifications: boolean }>();
              if (!profile?.email) return;
              const message = planEmail({
                firstName: profile.first_name,
                plan,
                paidCents,
                onCase: onCase ? { id: c.id, title: caseTitle(c), receiptNumber: c.receipt_number } : null,
                coveredUntil: rows[0].expires_at,
                renewsOn: rows[0].current_period_end,
                emailsOff: !profile.email_notifications,
              });
              await sendEmail({ to: profile.email, ...message });
            } catch {
              console.error("Plan confirmation email failed");
            }
          });
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const active = event.type !== "customer.subscription.deleted" && ["active", "trialing", "past_due"].includes(sub.status);
        const { error } = await admin
          .from("alert_plans")
          .update({ status: active ? "active" : "ended", current_period_end: periodEnd(sub), cancel_at_period_end: sub.cancel_at_period_end })
          .eq("stripe_subscription_id", sub.id);
        if (error) throw error;
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object;
        const intent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        // A full refund of a pass ends it. Monthly plans end through their subscription events.
        if (!intent || !charge.refunded) break;
        const { error } = await admin.from("alert_plans").update({ status: "ended" }).eq("stripe_payment_intent_id", intent).eq("kind", "pass");
        if (error) throw error;
        break;
      }
    }
  } catch (error) {
    console.error("Stripe webhook failed:", event.type, error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
