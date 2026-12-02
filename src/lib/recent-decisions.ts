import { createAdminClient } from "@/lib/supabase/admin";
import { caseEngineEnabled } from "@/lib/case-engine/client";
import { engineTiming } from "@/lib/case-engine/timing";
import { firstDecision, kindGroup, premiumStart, receivedOn, type KindGroup } from "@/lib/case-outlook";
import { asksFilingCategory } from "@/lib/filing-category";
import { asksFieldOffice } from "@/lib/field-office";
import { dayOfTime, isoDay } from "@/lib/community-timelines/days";
import { premiumOffered } from "@/lib/community-timelines/parse";
import { decisionsFor, engineCandidates, type Candidate, type DecisionRow, type Recent } from "@/lib/community-timelines/recent";

/** The kinds of case the case engine tracks in numbers, by our own code for the kind. */
const ENGINE_KIND: Record<string, Record<string, string>> = { "I-765": { c3b: "initial_opt", c3c: "stem_extension" } };

type CaseRow = {
  receipt_number: string;
  filing_category: string | null;
  field_office: string | null;
  status_history: { date: string; completedText: string }[] | null;
  status_description: string | null;
  current_status: string | null;
};
type SharedRow = {
  filing_category: string | null;
  premium: boolean | null;
  office: string | null;
  received_on: string;
  decided_on: string;
  outcome: "approved" | "denied";
};

export type RecentFor = {
  receipt: string;
  form: string | null;
  category: string | null;
  office: string | null;
  /** This case is on premium processing. */
  premium: boolean;
};

/**
 * "Recent decisions for cases like yours" for one case: decided cases people track here, the
 * newest decided cases our case engine tracks (OPT and STEM OPT work permits, where it holds far
 * more than we do) and published timelines people shared publicly, of the same form and kind.
 * Our own cases and the timelines are read fresh on every page load, so a corrected or withdrawn
 * timeline is gone on the next load; the engine's are read about once an hour.
 * Server only: it reads with the secret key, and only dates, days, outcome and source leave it.
 * Null when the form isn't known yet. "error" when the data can't be read, which is never shown
 * as "no matching cases".
 *
 * `pool` is every matching decision held in full (tracked here or shared publicly), for the charts
 * of the kinds of case the engine doesn't chart. It never leaves the server as rows.
 */
export async function recentForCase(
  c: RecentFor,
): Promise<{ recent: Recent; pool: DecisionRow[]; wide: { pool: DecisionRow[]; group: KindGroup } | null } | null> {
  if (!c.form) return null;
  const form = c.form;
  const asks = asksFilingCategory(form);
  const category = asks ? c.category : null;
  const admin = createAdminClient();
  const engineKind = category ? ENGINE_KIND[form]?.[category] : undefined;
  // Kinds USCIS handles on one clock with this one: read together, so the charts have a wider
  // group to fall back on. The list and the prediction still match the exact kind only.
  const group = engineKind ? null : kindGroup(form, category, c.premium);
  const found = await decisionsFor(
    { form, category, asksCategory: asks, premiumOffered: premiumOffered(form, category), premium: c.premium, office: asksFieldOffice(form) ? c.office : null },
    {
      async platform() {
        if (!admin) throw new Error("not configured");
        const all = admin
          .from("cases")
          .select("receipt_number, filing_category, field_office, status_history, status_description, current_status")
          .eq("form_type", form);
        const { data, error } = await (group ? all.in("filing_category", group.kinds) : category ? all.eq("filing_category", category) : all.is("filing_category", null))
          .limit(5000)
          .returns<CaseRow[]>();
        if (error) throw new Error(error.message);
        // A receipt saved by more than one account counts once; this case itself is not its own peer.
        const byReceipt = new Map<string, Candidate>();
        for (const row of data ?? []) {
          const receipt = String(row.receipt_number).toUpperCase();
          if (receipt === c.receipt.toUpperCase()) continue;
          const received = receivedOn(row);
          const decision = firstDecision(row);
          if (received === null || !decision || decision.on <= received) continue;
          byReceipt.set(receipt, {
            source: "platform",
            category: row.filing_category,
            premium: premiumStart(row) !== null,
            office: row.field_office,
            receivedOn: isoDay(dayOfTime(received)),
            decidedOn: isoDay(dayOfTime(decision.on)),
            outcome: decision.outcome,
          });
        }
        return [...byReceipt.values()];
      },
      // Left out where the engine isn't set up (a preview without its keys). Where it is, no
      // answer is an error: without its cases the list would be a much smaller, different sample.
      engine:
        engineKind && category && caseEngineEnabled()
          ? async () => {
              const timing = await engineTiming();
              if (!timing) throw new Error("case engine unavailable");
              return engineCandidates(timing.activity[engineKind]?.decided, category, c.premium);
            }
          : undefined,
      async shared() {
        if (!admin) throw new Error("not configured");
        const all = admin
          .from("community_timelines")
          .select("filing_category, premium, office, received_on, decided_on, outcome")
          .eq("form_type", form)
          .eq("status", "published");
        const { data, error } = await (group ? all.in("filing_category", group.kinds) : category ? all.eq("filing_category", category) : all.is("filing_category", null))
          .order("decided_on", { ascending: false })
          .limit(2000)
          .returns<SharedRow[]>();
        if (error) throw new Error(error.message);
        return (data ?? []).map((t) => ({
          source: "reddit" as const,
          category: t.filing_category,
          premium: t.premium,
          office: t.office,
          receivedOn: t.received_on,
          decidedOn: t.decided_on,
          outcome: t.outcome,
        }));
      },
    },
    group?.kinds,
  );
  return { recent: found.recent, pool: found.pool, wide: group ? { pool: found.wide, group } : null };
}
