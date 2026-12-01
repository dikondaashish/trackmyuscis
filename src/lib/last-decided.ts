import { createAdminClient } from "@/lib/supabase/admin";
import { decidedOn, premiumStart, receivedOn } from "@/lib/case-outlook";

/** How many decided cases a prediction is made from. */
export const LAST_DECIDED = 5;

/** Days from receipt to decision for the last few cases like this one, shortest first. */
export type LastDecided = { cases: number; days: number[] };

const DAY = 86_400_000;

/**
 * The last LAST_DECIDED cases of this form and kind that USCIS decided (approved or denied) on
 * regular processing, across every account's saved cases: days from receipt to decision only.
 * Server only (it reads with the secret key). Read fresh on every page load. No case, receipt or person leaves this function, and a receipt
 * saved by more than one account counts once. Null with too few, or when the server can't read.
 */
export async function lastDecided(form: string | null, category: string | null): Promise<LastDecided | null> {
  if (!form || !category) return null;
  const admin = createAdminClient();
  if (!admin) return null;
  const { data, error } = await admin
    .from("cases")
    .select("receipt_number, status_history, status_description, current_status")
    .eq("form_type", form)
    .eq("filing_category", category)
    .limit(2000);
  if (error || !data) return null;
  const byReceipt = new Map<string, { decided: number; days: number }>();
  for (const c of data) {
    if (premiumStart(c) !== null) continue;
    const received = receivedOn(c);
    const decided = decidedOn(c);
    if (received === null || decided === null || decided < received) continue;
    byReceipt.set(String(c.receipt_number).toUpperCase(), { decided, days: Math.round((decided - received) / DAY) });
  }
  const last = [...byReceipt.values()].sort((a, b) => b.decided - a.decided).slice(0, LAST_DECIDED);
  if (last.length < LAST_DECIDED) return null;
  return { cases: last.length, days: last.map((x) => x.days).sort((a, b) => a - b) };
}

/** The engine's last decided cases for OPT and STEM OPT, checked; null when malformed or too few. */
export function validLastDecided(x: unknown): LastDecided | null {
  if (!x || typeof x !== "object") return null;
  const { cases, days } = x as LastDecided;
  if (!Array.isArray(days) || days.length < LAST_DECIDED || cases !== days.length) return null;
  if (!days.every((d) => typeof d === "number" && Number.isFinite(d) && d >= 0)) return null;
  return { cases, days: [...days].sort((a, b) => a - b) };
}

/**
 * Our prediction for a case still waiting: the day USCIS received it plus the middle of the
 * last decided cases' times. "soon" once that day has passed but the case is still within the
 * longest of them, "late" once it has waited longer than all of them.
 */
export function predictDecision(last: LastDecided, received: number, waited: number) {
  const middle = last.days[Math.floor(last.days.length / 2)];
  const [shortest, longest] = [last.days[0], last.days.at(-1)!];
  const on = received + middle * DAY;
  const kind: "date" | "soon" | "late" = waited > longest ? "late" : waited > middle ? "soon" : "date";
  return { on, kind, shortest, longest, cases: last.cases };
}
