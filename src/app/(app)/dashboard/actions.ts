"use server";

import { createClient } from "@/lib/supabase/server";
import { applyEngineStatus, SYNC_COLUMNS, syncUserCases, type SyncedCase } from "@/lib/case-engine/sync";
import { caseEngineEnabled, engine } from "@/lib/case-engine/client";
import { createAdminClient } from "@/lib/supabase/admin";
import { billingEnabled } from "@/lib/billing/stripe";
import { PLAN_COLUMNS, alertState, stopFinishedMonthly, type AlertPlanRow } from "@/lib/billing/entitlement";
import { caseFinished } from "@/lib/case-finished";
import { welcomePriceUntil } from "@/lib/billing/welcome";
import { premiumPriced } from "@/lib/billing/premium-price";
import { checkReceipt } from "@/lib/receipt";
import { replaceReceipt, type ReplaceResult } from "@/lib/new-receipt";
import { PREDICTION_COLUMNS, predictionFor, type PredictionCase, type PredictionReady } from "@/lib/case-prediction";

/**
 * Called by the browser after the person adds or removes a case. Registers new receipt
 * numbers with the status checker (and saves their first status) and drops removed ones.
 * Never throws: the case itself is already saved, and the dashboard retries later.
 */
export async function syncMyCases(): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  try {
    await syncUserCases(user.id);
  } catch (error) {
    console.error("Case sync failed:", error instanceof Error ? error.message : "unknown error");
  }
  // A removed case leaves its monthly plan with nothing to watch: stop it at the end of the paid month.
  const admin = billingEnabled() ? createAdminClient() : null;
  if (admin) await stopFinishedMonthly(admin, { userId: user.id });
}

export type RecheckResult = "found" | "not-found" | "too-soon" | "failed";

/**
 * "Check again" for a receipt number USCIS didn't recognize: one more lookup, which the
 * case engine allows at most hourly per case. Only for the person's own cases.
 */
export async function recheckMyCase(caseId: string): Promise<RecheckResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const admin = createAdminClient();
  if (!user || !admin || !caseEngineEnabled() || !/^[0-9a-f-]{36}$/i.test(caseId)) return "failed";
  // Read through row-level security first, so only the owner's case is touched.
  const { data: mine } = await supabase.from("cases").select("id").eq("id", caseId).maybeSingle();
  if (!mine) return "failed";
  const { data: row } = await admin.from("cases").select(SYNC_COLUMNS).eq("id", caseId).maybeSingle<SyncedCase>();
  if (!row || !row.uscis_not_found) return "failed";
  try {
    const { case: remote, rechecked } = await engine.recheck(user.id, row.receipt_number);
    const saved = await applyEngineStatus(admin, row, remote);
    if (!rechecked) return "too-soon";
    return saved.uscis_not_found ? "not-found" : "found";
  } catch {
    return "failed";
  }
}

/** New receipt numbers one account can try in a day; the same limit the database puts on adding cases. */
const DAILY_NUMBERS = 20;

/**
 * Puts the IOE number USCIS gave a case in place of its old one (rules in lib/new-receipt.ts).
 * The case keeps its row, so its name, answers and plan stay. Its status and history start again
 * from the new number. Only for the person's own cases.
 */
export async function replaceMyReceipt(caseId: string, input: string): Promise<ReplaceResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const admin = createAdminClient();
  if (!user || !admin || !caseEngineEnabled() || !/^[0-9a-f-]{36}$/i.test(caseId)) return "failed";
  const check = checkReceipt(String(input));
  if (!check.ok) return "invalid";
  // Read through row-level security first, so only the owner's case is touched.
  const { data: mine } = await supabase.from("cases").select("id").eq("id", caseId).maybeSingle();
  if (!mine) return "failed";
  const { data: row } = await admin.from("cases").select(SYNC_COLUMNS).eq("id", caseId).maybeSingle<SyncedCase>();
  if (!row || row.user_id !== user.id) return "failed";

  try {
    return await replaceReceipt(row, check.receipt, {
      alreadySaved: async (receipt) => {
        const { data, error } = await admin.from("cases").select("id").eq("user_id", user.id).eq("receipt_number", receipt).limit(1);
        if (error) throw error;
        return data.length > 0;
      },
      countTry: async () => {
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { count, error } = await admin
          .from("case_additions")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .gt("added_at", since);
        if (error || count === null) throw error ?? new Error("No count");
        if (count >= DAILY_NUMBERS) return false;
        const { error: e } = await admin.from("case_additions").insert({ user_id: user.id });
        if (e) throw e;
        return true;
      },
      lookUp: (receipt) => engine.add(user.id, receipt),
      forget: (receipt) => engine.remove(user.id, receipt),
      swap: async (from, to) => {
        const { data, error } = await admin
          .from("cases")
          .update({
            receipt_number: to,
            // Start again from the new number, as for a case just added: its first status isn't emailed as a change.
            current_status: null,
            status_description: null,
            status_history: [],
            status_changed_at: null,
            alerted_status: null,
            last_checked_at: null,
            engine_registered_at: null,
            uscis_not_found: false,
            checks_stopped: false,
          })
          .eq("id", row.id)
          .eq("receipt_number", from)
          .select("id");
        if (error || !data?.length) return false;
        // The plan and past notes follow the case by its ID; keep the number written on them right too.
        for (const table of ["alert_plans", "return_emails"]) {
          const { error: e } = await admin.from(table).update({ receipt_number: to }).eq("case_id", row.id);
          if (e) console.error(`New receipt number not saved on ${table}:`, e.message);
        }
        return true;
      },
      sync: () => syncUserCases(user.id),
    });
  } catch (error) {
    console.error("Replacing a receipt number failed:", error instanceof Error ? error.message : "unknown error");
    return "failed";
  }
}

/**
 * After a case is added: can email alerts be offered for it? Null when paid plans are off, the
 * case already has a plan (one came back with its receipt number), or there is nothing to watch.
 * Otherwise says how many Family Pass cases the person still has to use, and whether our
 * prediction for the case is ready (never the prediction itself).
 */
export async function alertOfferFor(
  caseId: string,
): Promise<{ familyCasesLeft: number; welcomeUntil: string | null; premiumPrice: boolean; prediction: PredictionReady | null } | null> {
  if (!billingEnabled() || !/^[0-9a-f-]{36}$/i.test(caseId)) return null;
  const supabase = await createClient();
  // Row-level security only returns the person's own case and plans.
  const { data: c } = await supabase
    .from("cases")
    .select(PREDICTION_COLUMNS)
    .eq("id", caseId)
    .maybeSingle<PredictionCase>();
  if (!c || c.uscis_not_found || c.checks_stopped || caseFinished(c.current_status)) return null;
  const { data: plans } = await supabase.from("alert_plans").select(PLAN_COLUMNS).returns<AlertPlanRow[]>();
  const state = alertState(plans ?? [], caseId);
  if (state.kind !== "off") return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Only that a prediction exists and how many decided cases it is made from; the prediction itself comes with a plan.
  const prediction = await predictionFor(c);
  const premiumPrice = premiumPriced(c);
  return {
    familyCasesLeft: state.familyCasesLeft,
    // A premium-processing work permit case has its own lower price, so no welcome price on it.
    welcomeUntil: user && !premiumPrice ? welcomePriceUntil(user.created_at, plans ?? []) : null,
    premiumPrice,
    prediction: prediction ? { cases: prediction.cases } : null,
  };
}
