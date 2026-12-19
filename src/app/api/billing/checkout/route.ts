import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FAMILY_UPGRADE, PASS_MONTHS, PLANS, PREMIUM_CASE, REFUND_DAYS, checkoutReturnPath, isPlanId, type PlanId } from "@/lib/billing/plans";
import { PRICE_COLUMNS, premiumPriced, type PricedCase } from "@/lib/billing/premium-price";
import { openCheckout } from "@/lib/billing/checkout-session";
import { billingEnabled, stripe } from "@/lib/billing/stripe";
import { PLAN_COLUMNS, assignFamilyCase, covers, planForCase, type AlertPlanRow } from "@/lib/billing/entitlement";
import { caseFinished } from "@/lib/case-finished";
import { siteUrl } from "@/lib/email/unsubscribe";
import { COMPANY } from "@/lib/company";
import { maskReceipt } from "@/lib/email/case-status-email";
import { WELCOME_PRICE, welcomePriceUntil } from "@/lib/billing/welcome";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

type CaseRef = { id: string; receipt_number: string; uscis_not_found: boolean; checks_stopped: boolean } & PricedCase;

/**
 * Starts a payment for email alerts, for the signed-in person. Answers { url } to send the
 * browser to Stripe Checkout, or { ok } when nothing has to be paid.
 *
 *   { caseId, plan }                turn alerts on for a case; when the case has a Monthly plan
 *                                   and plan is "pass" or "family", the pass replaces it
 *   { caseId, useFamilyCase: true } use a Family Pass case already paid for
 *   { plan: "family" }              a Family Pass with no case chosen yet
 *   { plan: "family_upgrade" }      turn a Case Pass into a Family Pass for the difference
 *
 * Nothing is granted here: plans start, and a replaced Monthly plan stops, when Stripe's
 * webhook confirms the payment.
 */
export async function POST(request: Request) {
  if (!billingEnabled()) return fail("Paid plans aren't available yet.", 503);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail("Please sign in again.", 401);

  const body = (await request.json().catch(() => null)) as { caseId?: unknown; plan?: unknown; quote?: unknown; fromBilling?: unknown; useFamilyCase?: unknown } | null;
  const upgrade = body?.plan === FAMILY_UPGRADE.id;
  const plan: PlanId | null = upgrade ? "family" : isPlanId(body?.plan) ? body.plan : null;
  const useFamilyCase = body?.useFamilyCase === true;
  const caseId = !upgrade && typeof body?.caseId === "string" && /^[0-9a-f-]{36}$/i.test(body.caseId) ? body.caseId : null;
  // Only a Family Pass (or the upgrade to one) can be bought without choosing a case first.
  if (!caseId && (useFamilyCase || plan !== "family")) return fail(plan || useFamilyCase ? "We couldn't find that case." : "Choose a plan first.", 400);

  const admin = createAdminClient()!;
  let c: CaseRef | null = null;
  let replacesMonthly = false;
  if (caseId) {
    // Row-level security only returns the person's own cases.
    const { data } = await supabase
      .from("cases")
      .select(`id, receipt_number, uscis_not_found, checks_stopped, ${PRICE_COLUMNS}`)
      .eq("id", caseId)
      .maybeSingle<CaseRef>();
    if (!data) return fail("We couldn't find that case.", 404);
    c = data;

    const current = await planForCase(admin, c.id);
    // A Monthly plan can be swapped for a pass. Anything else already covers the case.
    replacesMonthly = current?.kind === "monthly" && (plan === "pass" || plan === "family") && !useFamilyCase;
    if (current && !replacesMonthly) return fail("Email alerts are already on for this case.", 409);
    // Nothing left to alert about: don't take money (or a Family Pass case) for it.
    if (caseFinished(c.current_status)) return fail("USCIS has already finished with this case, so there are no alerts to turn on.", 409);
    if (c.uscis_not_found || c.checks_stopped) return fail("USCIS doesn't recognize this receipt number yet, so alerts can't be turned on.", 409);

    if (useFamilyCase) {
      const used = await assignFamilyCase(admin, user.id, c);
      return used ? NextResponse.json({ ok: true }) : fail("You have no Family Pass cases left.", 409);
    }
  }
  if (!plan) return fail("Choose a plan first.", 400);

  const { data: mine, error: plansError } = await admin.from("alert_plans").select(PLAN_COLUMNS).eq("user_id", user.id).order("created_at", { ascending: false }).returns<AlertPlanRow[]>();
  if (plansError) return fail("We couldn’t check your current plans. Please try again.", 503);
  // An upgrade builds on a Case Pass still running, and is bought once: a refund of it ends
  // the added cases, which makes the pass upgradable again.
  if (upgrade) {
    const live = (mine ?? []).filter((p) => covers(p));
    if (live.some((p) => p.source === "family")) return fail("You already have a Family Pass.", 409);
    if (!live.some((p) => p.kind === "pass" && p.source === "single")) return fail("You need an active Case Pass to upgrade to a Family Pass.", 409);
  }
  // Reuse the person's Stripe customer so their payments and the portal stay in one place.
  const customer = (mine ?? []).find((p) => p.stripe_customer_id)?.stripe_customer_id ?? null;

  // A Case Pass for a premium-processing work permit case: the lower price and the shorter cover.
  const premium = plan === "pass" && !upgrade && c !== null && premiumPriced(c);
  const metadata: Record<string, string> = { user_id: user.id, plan: upgrade ? FAMILY_UPGRADE.id : plan };
  if (c) metadata.case_id = c.id;
  // The webhook reads this to set how long the pass covers.
  if (premium) metadata.term = "premium";

  const billing = `${siteUrl()}/dashboard/settings/subscription`;
  const back = c ? `${siteUrl()}/dashboard/cases/${c.id}` : billing;
  const monthly = plan === "monthly";
  // What the person sees on Stripe's page: the plan, the case it is for and what it covers.
  const receipt = c ? maskReceipt(c.receipt_number) : null;
  const until = `until USCIS decides each case (up to ${PASS_MONTHS} months). One payment, no renewal.`;
  const description = upgrade
    ? `Turns your Case Pass into a Family Pass: email alerts for ${FAMILY_UPGRADE.cases} more cases, ${until} You choose the cases from each case page.`
    : {
        pass: `One payment for ${receipt}. No renewal. Includes status emails, recent decisions and a decision estimate when enough similar cases are available. Covers this case until a decision, up to ${premium ? PREMIUM_CASE.months : PASS_MONTHS} months.`,
        family: receipt
          ? `Email alerts for ${PLANS.family.cases} cases, starting with ${receipt}: we email you each time USCIS changes a status, ${until}`
          : `Email alerts for ${PLANS.family.cases} cases: we email you each time USCIS changes a status, ${until} You choose the cases from each case page.`,
        monthly: `Status emails for ${receipt}, recent decisions and an estimate when enough similar cases are available. Renews monthly until a decision or cancellation.`,
      }[plan];
  const independent = `${COMPANY.product} is independent and not affiliated with USCIS.`;
  const terms = monthly
    ? `Cancel anytime from your case page. You keep access through the paid month. ${independent}`
    : `${replacesMonthly ? "Your Monthly plan for this case stops when you pay; the month already paid is not refunded. " : ""}Full refund of this payment if you ask within ${REFUND_DAYS} days. ${independent}`;

  const basePrice = upgrade ? FAMILY_UPGRADE.cents : premium ? PREMIUM_CASE.cents : PLANS[plan].cents;
  // Both Stripe's cancel link and browser Back must restore the server-validated choice.
  const returnPath = checkoutReturnPath(plan, c?.id, body?.fromBilling === true);
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: monthly ? "subscription" : "payment",
    client_reference_id: user.id,
    metadata,
    success_url: c ? `${back}?alerts=on` : `${billing}?changed=1`,
    custom_text: { submit: { message: terms } },
    cancel_url: siteUrl() + returnPath,
    // Shows "Add promotion code" on Stripe's page. Codes are made in the Stripe dashboard.
    allow_promotion_codes: true,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: basePrice,
          product_data: {
            name: `${COMPANY.product} ${PLANS[plan].name}${upgrade ? " upgrade" : ""}`,
            description,
            images: [`${siteUrl()}/brand/logo-app.png`],
          },
          ...(monthly ? { recurring: { interval: "month" as const } } : {}),
        },
      },
    ],
    ...(customer ? { customer } : { customer_email: user.email ?? undefined }),
    ...(monthly
      ? { subscription_data: { metadata } }
      : { payment_intent_data: { metadata, ...(user.email ? { receipt_email: user.email } : {}) }, customer_creation: customer ? undefined : "always" }),
  };

  // A new account's first Case Pass comes with the welcome price already applied.
  // Not on the premium-case price, which is already lower than the welcome price.
  const eligible = plan === "pass" && !upgrade && !premium && !!welcomePriceUntil(user.created_at, mine ?? []);
  const welcome = eligible ? await welcomePromotion() : null;
  const changedPrice = () => fail("We couldn't confirm the displayed price. Refresh the page and review the price before continuing.", 409);
  if (eligible && !welcome) return changedPrice();
  if (body?.quote === "welcome" && !welcome && !premium) return changedPrice();
  if (body?.quote === "premium" && !premium) return changedPrice();

  try {
    const checkout = await openCheckout(
      stripe().checkout.sessions,
      welcome ? { ...params, allow_promotion_codes: undefined, discounts: [{ promotion_code: welcome }] } : params,
      welcome ? WELCOME_PRICE.cents : basePrice,
    );
    if (!checkout) return fail("Checkout already completed. Refresh your case to check activation before trying again.", 409);
    return NextResponse.json({ ...checkout, returnPath }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    // Never log Stripe parameters or retry a refused discount at full price.
    const code = error instanceof Error && "code" in error ? error.code : null;
    if (welcome && (code === "promotion_code_invalid" || code === "resource_missing")) return changedPrice();
    console.error("Checkout unavailable", { plan, code: typeof code === "string" ? code : "unknown" });
    return fail("We couldn’t open Stripe. Please try again or return to Plans and billing.", 502);
  }
}

/** The welcome price's Stripe promotion code, looked up by its code so test and live mode both work. */
async function welcomePromotion(): Promise<string | null> {
  try {
    const { data } = await stripe().promotionCodes.list({ code: WELCOME_PRICE.code, active: true, limit: 1 });
    return data[0]?.id ?? null;
  } catch {
    return null;
  }
}
