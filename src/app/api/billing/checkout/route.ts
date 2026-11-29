import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PASS_MONTHS, PLANS, REFUND_DAYS, isPlanId } from "@/lib/billing/plans";
import { billingEnabled, stripe } from "@/lib/billing/stripe";
import { assignFamilyCase, planForCase } from "@/lib/billing/entitlement";
import { caseFinished } from "@/lib/case-finished";
import { siteUrl } from "@/lib/email/unsubscribe";
import { COMPANY } from "@/lib/company";
import { maskReceipt } from "@/lib/email/case-status-email";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/**
 * Turns on email alerts for one of the signed-in person's cases.
 * Body: { caseId, plan } starts Stripe Checkout and answers { url } to send the browser to;
 * { caseId, useFamilyCase: true } uses a Family Pass case already paid for and answers { ok }.
 * Nothing is granted here: the plan starts when Stripe's webhook confirms the payment.
 */
export async function POST(request: Request) {
  if (!billingEnabled()) return fail("Paid plans aren't available yet.", 503);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail("Please sign in again.", 401);

  const body = (await request.json().catch(() => null)) as { caseId?: unknown; plan?: unknown; useFamilyCase?: unknown } | null;
  const caseId = typeof body?.caseId === "string" && /^[0-9a-f-]{36}$/i.test(body.caseId) ? body.caseId : null;
  if (!caseId) return fail("We couldn't find that case.", 400);

  // Row-level security only returns the person's own cases.
  const { data: c } = await supabase
    .from("cases")
    .select("id, receipt_number, current_status, uscis_not_found, checks_stopped")
    .eq("id", caseId)
    .maybeSingle<{ id: string; receipt_number: string; current_status: string | null; uscis_not_found: boolean; checks_stopped: boolean }>();
  if (!c) return fail("We couldn't find that case.", 404);

  const admin = createAdminClient()!;
  if (await planForCase(admin, c.id)) return fail("Email alerts are already on for this case.", 409);
  // Nothing left to alert about: don't take money (or a Family Pass case) for it.
  if (caseFinished(c.current_status)) return fail("USCIS has already finished with this case, so there are no alerts to turn on.", 409);
  if (c.uscis_not_found || c.checks_stopped) return fail("USCIS doesn't recognize this receipt number yet, so alerts can't be turned on.", 409);

  if (body?.useFamilyCase === true) {
    const used = await assignFamilyCase(admin, user.id, c);
    return used ? NextResponse.json({ ok: true }) : fail("You have no Family Pass cases left.", 409);
  }

  if (!isPlanId(body?.plan)) return fail("Choose a plan first.", 400);
  const plan = body.plan;

  // Reuse the person's Stripe customer so their payments and the portal stay in one place.
  const { data: earlier } = await admin
    .from("alert_plans")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .not("stripe_customer_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ stripe_customer_id: string }>();

  const metadata = { user_id: user.id, case_id: c.id, plan };
  const back = `${siteUrl()}/dashboard/cases/${c.id}`;
  const monthly = plan === "monthly";
  // What the person sees on Stripe's page: the plan, the case it is for and what it covers.
  const receipt = maskReceipt(c.receipt_number);
  const description = {
    pass: `Email alerts for case ${receipt}: we email you each time USCIS changes its status, until USCIS decides the case (up to ${PASS_MONTHS} months). One payment, no renewal.`,
    family: `Email alerts for ${PLANS.family.cases} cases, starting with ${receipt}: we email you each time USCIS changes a status, until USCIS decides each case (up to ${PASS_MONTHS} months). One payment, no renewal.`,
    monthly: `Email alerts for case ${receipt}: we email you each time USCIS changes its status. Renews every month until you cancel, and stops by itself once USCIS decides the case.`,
  }[plan];
  const terms = monthly
    ? `Cancel any time from your case page. ${COMPANY.product} is independent and not affiliated with USCIS.`
    : `Full refund if you ask within ${REFUND_DAYS} days. ${COMPANY.product} is independent and not affiliated with USCIS.`;
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: monthly ? "subscription" : "payment",
    client_reference_id: user.id,
    metadata,
    success_url: `${back}?alerts=on`,
    custom_text: { submit: { message: terms } },
    cancel_url: back,
    // Shows "Add promotion code" on Stripe's page. Codes are made in the Stripe dashboard.
    allow_promotion_codes: true,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: PLANS[plan].cents,
          product_data: { name: `${COMPANY.product} ${PLANS[plan].name}`, description, images: [`${siteUrl()}/brand/logo-app.png`] },
          ...(monthly ? { recurring: { interval: "month" as const } } : {}),
        },
      },
    ],
    ...(earlier?.stripe_customer_id ? { customer: earlier.stripe_customer_id } : { customer_email: user.email ?? undefined }),
    ...(monthly ? { subscription_data: { metadata } } : { payment_intent_data: { metadata, ...(user.email ? { receipt_email: user.email } : {}) }, customer_creation: earlier?.stripe_customer_id ? undefined : "always" }),
  };

  try {
    const session = await stripe().checkout.sessions.create(params);
    if (!session.url) throw new Error("No checkout URL");
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout failed:", error instanceof Error ? error.message : "unknown error");
    return fail("We couldn't start the payment. Please try again.", 502);
  }
}
