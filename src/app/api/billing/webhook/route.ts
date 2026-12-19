import { after, NextResponse } from "next/server";
import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { FAMILY_UPGRADE, PASS_MONTHS, PLANS, PREMIUM_CASE, isPlanId } from "@/lib/billing/plans";
import { renewalFields } from "@/lib/billing/renewal";
import { stripe } from "@/lib/billing/stripe";
import { purchaseRows } from "@/lib/billing/entitlement";
import { caseTitle } from "@/lib/cases";
import { planEmail, type PlanEmailInput } from "@/lib/email/plan-email";
import { emailEnabled, sendEmail } from "@/lib/email/send";

const idOf = (v: string | { id: string } | null) => (typeof v === "string" ? v : (v?.id ?? null));

/** The last day a pass bought now covers. */
function passEnd(months: number = PASS_MONTHS) {
  const end = new Date();
  end.setMonth(end.getMonth() + months);
  return end.toISOString();
}

/** Emails the buyer once the response has gone out. Never fails the webhook. */
function confirm(admin: SupabaseClient, userId: string, input: Omit<PlanEmailInput, "firstName" | "emailsOff">) {
  if (!emailEnabled()) return;
  after(async () => {
    try {
      const { data: profile } = await admin
        .from("profiles")
        .select("email, first_name, email_notifications")
        .eq("user_id", userId)
        .maybeSingle<{ email: string | null; first_name: string | null; email_notifications: boolean }>();
      if (!profile?.email) return;
      const message = planEmail({ ...input, firstName: profile.first_name, emailsOff: !profile.email_notifications });
      await sendEmail({ to: profile.email, ...message });
    } catch {
      console.error("Plan confirmation email failed");
    }
  });
}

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
        const { user_id, case_id, plan, term } = session.metadata ?? {};
        if (!user_id) break;
        const paidCents = session.amount_total ?? 0;
        const payment = {
          user_id,
          stripe_session_id: session.id,
          stripe_customer_id: idOf(session.customer),
          stripe_payment_intent_id: idOf(session.payment_intent),
        };

        // A Case Pass becomes a Family Pass: the other cases are added, not yet used on a case.
        // The pass itself is left as it is, so refunding this payment undoes the upgrade cleanly.
        if (plan === FAMILY_UPGRADE.id) {
          const expires_at = passEnd();
          const rows = Array.from({ length: FAMILY_UPGRADE.cases }, (_, slot) => ({
            ...payment,
            case_id: null,
            receipt_number: null,
            kind: "pass" as const,
            source: "family" as const,
            slot,
            stripe_subscription_id: null,
            current_period_end: null,
            expires_at,
          }));
          // A retry finds the rows already there and changes nothing.
          const { data: created, error } = await admin
            .from("alert_plans")
            .upsert(rows, { onConflict: "stripe_session_id,slot", ignoreDuplicates: true })
            .select("id");
          if (error) throw error;
          if (created?.length) {
            confirm(admin, user_id, { plan: "family", paidCents, onCase: null, coveredUntil: expires_at, renewsOn: null, casesLeft: FAMILY_UPGRADE.cases });
          }
          break;
        }

        if (!isPlanId(plan)) break;
        // A Family Pass can be bought with no case chosen. Otherwise the case may have been
        // removed while the person was paying; either way the plan then waits unused.
        const { data: c } = case_id
          ? await admin
              .from("cases")
              .select("id, receipt_number, label, form_type, filing_category")
              .eq("id", case_id)
              .eq("user_id", user_id)
              .maybeSingle<{ id: string; receipt_number: string; label: string | null; form_type: string | null; filing_category: string | null }>()
          : { data: null };
        let { data: taken } = c
          ? await admin
              .from("alert_plans")
              .select("id, kind, stripe_subscription_id")
              .eq("case_id", c.id)
              .eq("status", "active")
              .maybeSingle<{ id: string; kind: "monthly" | "pass" | "launch"; stripe_subscription_id: string | null }>()
          : { data: null };

        // A pass bought for a case on a Monthly plan replaces it: the subscription stops now.
        if (taken?.kind === "monthly" && plan !== "monthly") {
          if (taken.stripe_subscription_id) {
            const old = await stripe().subscriptions.retrieve(taken.stripe_subscription_id);
            if (old.status !== "canceled") await stripe().subscriptions.cancel(old.id);
          }
          const { error: ended } = await admin.from("alert_plans").update({ status: "ended" }).eq("id", taken.id);
          if (ended) throw ended;
          taken = null;
        }
        const onCase = c && !taken;

        const subscriptionId = idOf(session.subscription);
        const sub = subscriptionId ? await stripe().subscriptions.retrieve(subscriptionId) : null;
        const { kind, source, count } = purchaseRows(plan);
        // A Case Pass sold at the premium-case price covers the shorter time (checkout sets the term).
        const expires_at = kind === "pass" ? passEnd(plan === "pass" && term === "premium" ? PREMIUM_CASE.months : PASS_MONTHS) : null;

        const rows = Array.from({ length: count }, (_, slot) => ({
          ...payment,
          case_id: slot === 0 && onCase ? c.id : null,
          receipt_number: slot === 0 && onCase ? c.receipt_number : null,
          kind,
          source,
          slot,
          stripe_subscription_id: subscriptionId,
          ...(sub ? renewalFields(sub) : { current_period_end: null, cancel_at_period_end: false }),
          expires_at,
        }));
        // A retry finds the rows already there and changes nothing.
        const { data: created, error } = await admin
          .from("alert_plans")
          .upsert(rows, { onConflict: "stripe_session_id,slot", ignoreDuplicates: true })
          .select("id");
        if (error) throw error;

        // Only the first delivery creates rows, so the confirmation goes out once.
        if (created?.length) {
          confirm(admin, user_id, {
            plan,
            paidCents,
            onCase: onCase ? { id: c.id, title: caseTitle(c), receiptNumber: c.receipt_number } : null,
            coveredUntil: rows[0].cancel_at_period_end ? rows[0].current_period_end : expires_at,
            renewsOn: rows[0].cancel_at_period_end ? null : rows[0].current_period_end,
            casesLeft: PLANS[plan].cases - (onCase ? 1 : 0),
          });
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        // An older webhook can arrive after a cancellation or a resumption.
        const sub = event.type === "customer.subscription.updated"
          ? await stripe().subscriptions.retrieve(event.data.object.id)
          : event.data.object;
        const active = event.type !== "customer.subscription.deleted" && ["active", "trialing", "past_due"].includes(sub.status);
        const { error } = await admin
          .from("alert_plans")
          .update({ status: active ? "active" : "ended", ...renewalFields(sub) })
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
