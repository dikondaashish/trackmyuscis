import { createAdminClient } from "@/lib/supabase/admin";
import { decidedOn, premiumStart, receivedOn } from "@/lib/case-outlook";
import type { QuarterRow } from "@/lib/uscis-quarterly";

/** How many decided cases a prediction is made from. */
export const LAST_DECIDED = 5;

/**
 * Days from receipt to decision for the last few decided cases, shortest first. scope "kind" is
 * the same form and kind as the case, "form" every kind of the same form (when the kind has too
 * few); shared counts how many came from timelines people shared publicly.
 */
export type LastDecided = { cases: number; days: number[]; scope: "kind" | "form"; shared: number };

const DAY = 86_400_000;
type Decided = { category: string | null; decided: number; days: number; shared: boolean };

/**
 * The last LAST_DECIDED cases of this form (and kind, when there are enough) that USCIS decided
 * (approved or denied) on regular processing: every account's saved cases, plus timelines people
 * shared publicly (public.community_timelines). Server only (it reads with the secret key), read
 * fresh on every page load. Only day counts leave this function; a receipt saved by more than
 * one account counts once. Null with too few, or when the server can't read.
 */
export async function lastDecided(form: string | null, category: string | null): Promise<LastDecided | null> {
  if (!form) return null;
  const admin = createAdminClient();
  if (!admin) return null;
  const [saved, shared] = await Promise.all([
    admin.from("cases").select("receipt_number, filing_category, status_history, status_description, current_status").eq("form_type", form).limit(5000),
    admin
      .from("community_timelines")
      .select("filing_category, received_on, decided_on")
      .eq("form_type", form)
      .eq("premium", false)
      .order("decided_on", { ascending: false })
      .limit(2000),
  ]);
  const all: Decided[] = [];
  const byReceipt = new Map<string, Decided>();
  for (const c of saved.data ?? []) {
    if (premiumStart(c) !== null) continue;
    const received = receivedOn(c);
    const decided = decidedOn(c);
    if (received === null || decided === null || decided <= received) continue;
    byReceipt.set(String(c.receipt_number).toUpperCase(), {
      category: c.filing_category,
      decided,
      days: Math.round((decided - received) / DAY),
      shared: false,
    });
  }
  all.push(...byReceipt.values());
  for (const t of shared.data ?? []) {
    const received = Date.parse(`${t.received_on}T00:00:00Z`);
    const decided = Date.parse(`${t.decided_on}T00:00:00Z`);
    if (!Number.isFinite(received) || !Number.isFinite(decided) || decided <= received) continue;
    all.push({ category: t.filing_category, decided, days: Math.round((decided - received) / DAY), shared: true });
  }
  const newest = (list: Decided[]) => [...list].sort((a, b) => b.decided - a.decided).slice(0, LAST_DECIDED);
  const kind = category ? newest(all.filter((d) => d.category === category)) : [];
  const [picked, scope] = kind.length === LAST_DECIDED ? [kind, "kind" as const] : [newest(all), "form" as const];
  if (picked.length < LAST_DECIDED) return null;
  return { cases: picked.length, days: picked.map((d) => d.days).sort((a, b) => a - b), scope, shared: picked.filter((d) => d.shared).length };
}

/** The engine's last decided cases for OPT and STEM OPT, checked; null when malformed or too few. */
export function validLastDecided(x: unknown): LastDecided | null {
  if (!x || typeof x !== "object") return null;
  const { cases, days } = x as { cases: unknown; days: unknown };
  if (!Array.isArray(days) || days.length < LAST_DECIDED || cases !== days.length) return null;
  if (!days.every((d) => typeof d === "number" && Number.isFinite(d) && d >= 0)) return null;
  return { cases: days.length, days: [...days].sort((a, b) => a - b), scope: "kind", shared: 0 };
}

/**
 * When there aren't 5 decided cases of the form yet: how long a case waits at USCIS's pace, from
 * its own quarterly numbers. Cases waiting at the end of the newest quarter divided by cases
 * decided per month over the last (up to) four quarters, so one slow or fast quarter doesn't swing
 * it (the average time in the queue), applied to this case. Null when USCIS's numbers for the form
 * are missing or it decided none.
 */
export function queuePrediction(quarters: QuarterRow[], received: number, waited: number) {
  const latest = [...quarters].reverse().find((x) => x.pending != null);
  const recent = quarters.filter((x) => x.approved != null || x.denied != null).slice(-4);
  if (!latest || !recent.length) return null;
  const decided = recent.reduce((n, x) => n + (x.approved ?? 0) + (x.denied ?? 0), 0);
  if (decided <= 0) return null;
  const perMonth = decided / (recent.length * 3);
  const days = Math.round((latest.pending! / perMonth) * 30.4);
  if (!Number.isFinite(days) || days < 7 || days > 3650) return null;
  const kind: "date" | "soon" | "late" = waited > days * 1.5 ? "late" : waited > days ? "soon" : "date";
  const span = recent.length === 4 ? "over the last year" : `over its last ${recent.length} quarter${recent.length === 1 ? "" : "s"}`;
  return { on: received + days * DAY, kind, days, months: Math.max(1, Math.round(days / 30.4)), span, asOf: latest.label };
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
  return { on, kind, shortest, longest, cases: last.cases, scope: last.scope, shared: last.shared };
}
