/**
 * Paid email alerts: the plans, their prices and the launch switch. The pricing page, the case
 * page, checkout, the Terms and the Refund Policy all read from here, so a price is changed once.
 * Safe to import in the browser (no keys here).
 */

/**
 * Paid plans launched on November 29, 2026. Set to false to switch them off again: the site then
 * says everything is free, nobody can pay, and status emails go to everyone.
 */
export const PAID_PLANS_LIVE = true;

/** A pass covers a case until USCIS decides it, for at most this many months. */
export const PASS_MONTHS = 24;

/** Days after paying in which a pass is refunded on request. */
export const REFUND_DAYS = 14;

export const PLANS = {
  monthly: { name: "Monthly", cents: 599, cases: 1 },
  pass: { name: "Case Pass", cents: 1499, cases: 1 },
  family: { name: "Family Pass", cents: 2499, cases: 5 },
} as const;

/**
 * Turning a Case Pass into a Family Pass: the person pays the difference and gets the other
 * cases. Not a plan of its own, so it is not in PLANS (and not on the pricing page).
 */
export const FAMILY_UPGRADE = {
  id: "family_upgrade",
  cents: PLANS.family.cents - PLANS.pass.cents,
  cases: PLANS.family.cases - PLANS.pass.cases,
} as const;

/** "$10.00". */
export const upgradePrice = `$${(FAMILY_UPGRADE.cents / 100).toFixed(2)}`;

/**
 * A Case Pass for a work permit (Form I-765) case on premium processing: USCIS decides these in
 * weeks, so the pass costs less and covers a shorter time. Same plan, same rights, other price.
 * Which cases count is decided in premium-price.ts from what USCIS says about the case.
 */
export const PREMIUM_CASE = { cents: 499, months: 3 } as const;

/** "$4.99". */
export const premiumCasePrice = `$${(PREMIUM_CASE.cents / 100).toFixed(2)}`;

/** One sentence for the Terms, the pricing page and anywhere else prices are listed. */
export const PREMIUM_CASE_NOTE = `For a work permit (Form I-765) case that is on premium processing, a ${PLANS.pass.name} is ${premiumCasePrice} and covers the case until USCIS decides it, for up to ${PREMIUM_CASE.months} months.`;

export type PlanId = keyof typeof PLANS;
export const isPlanId = (v: unknown): v is PlanId => typeof v === "string" && Object.hasOwn(PLANS, v);

/** The client may ask for a price check, but cannot grant itself a discount. */
export function displayedQuote(plan: PlanId, premium: boolean, welcomeUntil: string | null) {
  if (plan !== "pass") return "standard";
  return premium ? "premium" : welcomeUntil ? "welcome" : "standard";
}

export const BILLING_PATH = "/dashboard/settings/subscription";

/** A selection only. Ownership, eligibility and amounts are resolved again at checkout. */
export function billingPath(plan: PlanId, caseId?: string | null): string {
  const query = new URLSearchParams({ plan });
  if (caseId && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(caseId)) query.set("case", caseId);
  return `${BILLING_PATH}?${query}`;
}

/** Use one validated selection for both the Stripe cancel link and browser history. */
export function checkoutReturnPath(plan: PlanId, caseId: string | undefined, fromBilling: boolean) {
  if (!fromBilling && caseId && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(caseId)) {
    return `/dashboard/cases/${caseId}?unlock=1&checkout=${plan}`;
  }
  return `${billingPath(plan, caseId)}&checkout=returned`;
}

/** "$14.99". */
export const planPrice = (id: PlanId) => `$${(PLANS[id].cents / 100).toFixed(2)}`;

/**
 * What any plan adds to a case, in the homepage's words ("Every plan adds"). The decision date
 * comes first: it is what people pay for, since USCIS's own account can email status changes. The plan email
 * lists the same things, so what people read before and after paying matches.
 */
export const PLAN_ADDS = [
  "Our estimate of when a decision is likely, from real decided cases like yours, where we have enough of them",
  "The most recent decisions for cases like yours, with days and outcome",
  "An email when our daily check detects a status change",
  "If the case runs late: the steps that usually help, with letters to copy",
] as const;

/** Average days in a month, for cost-per-day sums. */
export const DAYS_PER_MONTH = 365.25 / 12;

/**
 * What a plan costs per day of waiting, in cents, for a case that takes `months`. Monthly is
 * paid every month until the decision; a pass once; a Family Pass is per case.
 */
export function perDayCents(id: PlanId, months: number) {
  const days = months * DAYS_PER_MONTH;
  if (id === "monthly") return (PLANS.monthly.cents * months) / days;
  return PLANS[id].cents / PLANS[id].cases / days;
}

/** 8.2 -> "8.2¢", 19.7 -> "20¢", 120 -> "$1.20". */
export function centsText(cents: number) {
  if (cents >= 100) return `$${(cents / 100).toFixed(2)}`;
  if (cents >= 10) return `${Math.round(cents)}¢`;
  return `${cents.toFixed(1)}¢`;
}

/** What a case's alerts look like to its owner. Built on the server, shown by CaseAlerts. */
export type CaseAlertState =
  | { kind: "on"; plan: "monthly"; renewsOn: string | null; endsOn: string | null }
  | { kind: "on"; plan: "pass" | "launch"; coveredUntil: string | null }
  | { kind: "off"; familyCasesLeft: number }
  /** No plan, and none is sold: USCIS has finished with the case, or doesn't recognize the receipt number. */
  | { kind: "closed"; why: "finished" | "not_found" };
