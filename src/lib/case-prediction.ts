import type { CaseRow } from "@/lib/cases";
import { caseFinished } from "@/lib/case-finished";
import { caseOutlook, firstDecision, premiumStart, receivedOn } from "@/lib/case-outlook";
import { asksFilingCategory } from "@/lib/filing-category";
import { recentForCase } from "@/lib/recent-decisions";
import { predictDecision, type Prediction } from "@/lib/community-timelines/recent";
import { dayOfTime, isoDay } from "@/lib/community-timelines/days";
import { alertState, type AlertPlanRow } from "@/lib/billing/entitlement";

/** The columns of a case the prediction is worked out from. */
export const PREDICTION_COLUMNS =
  "receipt_number, form_type, filing_category, field_office, current_status, uscis_not_found, checks_stopped, status_history, status_description";

export type PredictionCase = Pick<
  CaseRow,
  "receipt_number" | "form_type" | "filing_category" | "field_office" | "current_status" | "uscis_not_found" | "checks_stopped" | "status_history" | "status_description"
>;

/** A slow read never holds up the page that only wants to mention the prediction. */
const WAIT_MS = 2500;

/**
 * Our prediction for one case, by the same rule as its own page (dashboard/cases/[id]/page.tsx):
 * a case still waiting on regular processing, with a received date and at least one recent decided
 * case like it. Null otherwise, when the data can't be read, or when reading it takes too long.
 * Server only: it reads decided cases with the secret key. Keep the two in step.
 */
export async function predictionFor(c: PredictionCase): Promise<Prediction | null> {
  if (c.uscis_not_found || caseFinished(c.current_status)) return null;
  const outlook = caseOutlook(c, asksFilingCategory(c.form_type));
  const received = receivedOn(c);
  if (!outlook || outlook.premium || outlook.daysWaiting === null || received === null) return null;
  const decision = firstDecision(c);
  if (decision && decision.on > received) return null;
  const waited = outlook.daysWaiting;
  const read = recentForCase({
    receipt: c.receipt_number,
    form: c.form_type,
    category: c.filing_category,
    office: c.field_office,
    premium: premiumStart(c) !== null,
  })
    .then((found) => {
      const recent = found?.recent;
      if (!recent || recent.state !== "ok" || recent.rows.length === 0) return null;
      return predictDecision(recent.rows, isoDay(dayOfTime(received)), waited);
    })
    .catch(() => null);
  return Promise.race([read, new Promise<null>((resolve) => setTimeout(() => resolve(null), WAIT_MS))]);
}

/**
 * That a prediction exists for a case with no plan, and how many decided cases it is made from.
 * Never the prediction itself: that comes with a plan.
 */
export type PredictionReady = { cases: number };

/** A case with nothing left to watch gets no plan offer; a plan it already has keeps showing. */
export const canSell = (c: Pick<CaseRow, "current_status" | "uscis_not_found" | "checks_stopped">) =>
  !caseFinished(c.current_status) && !c.uscis_not_found && !c.checks_stopped;

/**
 * The one line a case gets in the list of cases, under its status:
 * - with a plan and a prediction: the prediction itself;
 * - with no plan and a prediction: that it is ready, to be unlocked (nothing of it leaves the server);
 * - with no plan and none: that email alerts are off.
 */
export type CaseHook = { kind: "prediction"; text: string } | { kind: "locked"; cases: number } | { kind: "alerts-off" };

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The prediction in the words the case page uses for it. */
export const predictionText = (p: Prediction) =>
  p.kind === "date" ? day.format(Date.parse(`${p.on}T00:00:00Z`)) : p.kind === "soon" ? "Any day now" : "Taking longer than recent cases like it";

/** The list line for each of the person's cases, by case ID. Cases with nothing to say are left out. */
export async function caseHooks(cases: (PredictionCase & { id: string })[], plans: AlertPlanRow[]): Promise<Record<string, CaseHook>> {
  const found = await Promise.all(
    cases.map(async (c): Promise<[string, CaseHook] | null> => {
      const covered = alertState(plans, c.id).kind === "on";
      if (!covered && !canSell(c)) return null;
      const prediction = await predictionFor(c);
      if (covered) return prediction ? [c.id, { kind: "prediction", text: predictionText(prediction) }] : null;
      return [c.id, prediction ? { kind: "locked", cases: prediction.cases } : { kind: "alerts-off" }];
    }),
  );
  return Object.fromEntries(found.filter((x): x is [string, CaseHook] => x !== null));
}
