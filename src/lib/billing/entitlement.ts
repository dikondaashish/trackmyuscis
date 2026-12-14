import type { SupabaseClient } from "@supabase/supabase-js";
import { PLANS, type CaseAlertState, type PlanId } from "@/lib/billing/plans";
import { stripe } from "@/lib/billing/stripe";
import { caseFinished } from "@/lib/case-finished";

export type AlertPlanRow = {
  id: string;
  user_id: string;
  case_id: string | null;
  receipt_number: string | null;
  kind: "monthly" | "pass" | "launch";
  source: "single" | "family" | "launch";
  status: "active" | "ended";
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  expires_at: string | null;
};

export const PLAN_COLUMNS =
  "id, user_id, case_id, receipt_number, kind, source, status, stripe_customer_id, stripe_subscription_id, current_period_end, cancel_at_period_end, expires_at";

/** A row still pays for emails: active, and a pass hasn't run past its last day. */
export const covers = (p: Pick<AlertPlanRow, "status" | "expires_at">, now = Date.now()) =>
  p.status === "active" && (!p.expires_at || new Date(p.expires_at).getTime() > now);

/** A Family Pass case nobody has used yet. */
export const unused = (p: AlertPlanRow) => covers(p) && p.kind === "pass" && !p.case_id && !p.receipt_number;

/** The plan that covers this case right now, if any. Server only (service role client). */
export async function planForCase(admin: SupabaseClient, caseId: string) {
  const { data } = await admin
    .from("alert_plans")
    .select(PLAN_COLUMNS)
    .eq("case_id", caseId)
    .eq("status", "active")
    .maybeSingle<AlertPlanRow>();
  return data && covers(data) ? data : null;
}

/** What the case page shows, from the person's own rows (their session client can read them). */
export function alertState(plans: AlertPlanRow[], caseId: string): CaseAlertState {
  const plan = plans.find((p) => p.case_id === caseId && covers(p));
  if (!plan) return { kind: "off", familyCasesLeft: plans.filter(unused).length };
  if (plan.kind === "monthly") {
    return {
      kind: "on",
      plan: "monthly",
      renewsOn: plan.cancel_at_period_end ? null : plan.current_period_end,
      endsOn: plan.cancel_at_period_end ? plan.current_period_end : null,
    };
  }
  return { kind: "on", plan: plan.kind, coveredUntil: plan.expires_at };
}

/** Puts one unused Family Pass case on this case. False when there is none left or the case is covered. */
export async function assignFamilyCase(admin: SupabaseClient, userId: string, c: { id: string; receipt_number: string }) {
  const { data: plans } = await admin.from("alert_plans").select(PLAN_COLUMNS).eq("user_id", userId).returns<AlertPlanRow[]>();
  const free = (plans ?? []).find(unused);
  if (!free || (plans ?? []).some((p) => p.case_id === c.id && covers(p))) return false;
  const { data } = await admin
    .from("alert_plans")
    .update({ case_id: c.id, receipt_number: c.receipt_number })
    .eq("id", free.id)
    .is("case_id", null)
    .is("receipt_number", null)
    .select("id");
  return !!data?.length;
}

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : error && typeof error === "object" && "message" in error ? String(error.message) : "unknown error";

/** Monthly plans that still renew. */
const renewingMonthly = (admin: SupabaseClient) =>
  admin.from("alert_plans").select(PLAN_COLUMNS).eq("kind", "monthly").eq("status", "active").eq("cancel_at_period_end", false);

/**
 * Sets each plan to stop at the end of the month already paid for, in Stripe and in our table.
 * One plan failing does not stop the others. Returns how many were stopped and how many failed.
 */
async function stopPlans(admin: SupabaseClient, plans: AlertPlanRow[], reason: string) {
  let stopped = 0;
  let failed = 0;
  for (const plan of plans) {
    if (!plan.stripe_subscription_id) continue;
    try {
      await stripe().subscriptions.update(plan.stripe_subscription_id, { cancel_at_period_end: true });
      const { error } = await admin.from("alert_plans").update({ cancel_at_period_end: true }).eq("id", plan.id);
      // Stripe's subscription.updated webhook writes the same flag, so a failed write here heals itself.
      if (error) console.error(`Monthly plan ${plan.id} stopped in Stripe, saving it failed:`, errorText(error));
      console.log(`Monthly plan ${plan.id} set to stop at period end (${reason}).`);
      stopped++;
    } catch (error) {
      console.error(`Stopping monthly plan ${plan.id} failed:`, errorText(error));
      failed++;
    }
  }
  return { stopped, failed };
}

/**
 * Stops monthly plans that have nothing left to watch, at the end of the month already paid for:
 * the case was removed, or USCIS has finished with it (see case-finished.ts).
 * Never throws. A plan missed here is caught by the daily sweep (stopAllFinishedMonthly).
 */
export async function stopFinishedMonthly(admin: SupabaseClient, where: { userId: string } | { caseId: string; status: string }) {
  try {
    let query = renewingMonthly(admin);
    if ("userId" in where) query = query.eq("user_id", where.userId).is("case_id", null);
    else if (caseFinished(where.status)) query = query.eq("case_id", where.caseId);
    else return;
    const { data, error } = await query.returns<AlertPlanRow[]>();
    if (error) throw error;
    await stopPlans(admin, data ?? [], "userId" in where ? "case removed" : "case finished");
  } catch (error) {
    console.error("Stopping a monthly plan failed:", errorText(error));
  }
}

/**
 * Daily sweep: every monthly plan that still renews though its case was removed or is finished.
 * Catches any plan the status update missed. Throws when the plans or cases can't be read.
 */
export async function stopAllFinishedMonthly(admin: SupabaseClient) {
  const { data: plans, error } = await renewingMonthly(admin).returns<AlertPlanRow[]>();
  if (error) throw error;
  const caseIds = [...new Set((plans ?? []).flatMap((p) => (p.case_id ? [p.case_id] : [])))];
  const status = new Map<string, string | null>();
  if (caseIds.length) {
    const { data: cases, error: casesError } = await admin
      .from("cases")
      .select("id, current_status")
      .in("id", caseIds)
      .returns<{ id: string; current_status: string | null }[]>();
    if (casesError) throw casesError;
    for (const c of cases ?? []) status.set(c.id, c.current_status);
  }
  const removed = (plans ?? []).filter((p) => !p.case_id || !status.has(p.case_id));
  const finished = (plans ?? []).filter((p) => p.case_id && caseFinished(status.get(p.case_id) ?? ""));
  const a = await stopPlans(admin, removed, "case removed");
  const b = await stopPlans(admin, finished, "case finished");
  return { checked: plans?.length ?? 0, stopped: a.stopped + b.stopped, failed: a.failed + b.failed };
}

/** The rows one purchase creates: what kind, and how many cases it covers. */
export const purchaseRows = (plan: PlanId) => ({
  kind: plan === "monthly" ? ("monthly" as const) : ("pass" as const),
  source: plan === "family" ? ("family" as const) : ("single" as const),
  count: PLANS[plan].cases,
});
