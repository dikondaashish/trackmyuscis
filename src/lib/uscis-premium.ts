/**
 * Premium processing requests (Form I-907) for a form, by quarter: filed together with a new
 * petition or application, or an upgrade of one already pending. Lined up with the quarters of
 * the all-forms file, so the share of new filings that came with premium can be worked out.
 * USCIS's report doesn't split a form by type (every I-129 counts together). For Form I-765,
 * premium is offered to students, so the share is out of student work permits (pre-completion
 * OPT, OPT and STEM OPT) and only those cases show it. For Form I-539 it is offered only for a
 * change to F, M or J status, which the all-forms file doesn't count on its own, so those cases
 * show the requests without a share. Refresh with scripts/uscis-premium-to-json.py
 * (see docs/uscis-quarterly-refresh.md).
 */
import data from "@/lib/uscis-premium-data.json";
import { i765Rows, wholeForm, type QuarterRow } from "@/lib/uscis-quarterly";

const QUARTERS = data.quarters as unknown as Record<string, Record<string, [number | null, number | null]>>;
const STUDENT_I765 = ["c3a", "c3b", "c3c"];
/** Change of status to F, M or J: the only Form I-539 premium processing is offered for. */
const STUDENT_I539 = "i539-f1-j1";

export type PremiumQuarter = {
  /** "Apr–Jun 2026". */
  label: string;
  /** Requests filed together with a new petition or application. */
  withFiling: number;
  /** Requests to upgrade one already pending. */
  upgrades: number;
  /** New filings in the quarter the share is out of. */
  filed: number | null;
  /** Requests filed with a new filing, out of new filings: about how many came with premium. */
  share: number | null;
};

export type PremiumUse = {
  form: string;
  /** "petition" or "application". */
  noun: string;
  /** What the share is out of: "new Form I-140 petitions". */
  filedWhat: string;
  /** What USCIS's report lumps together, when it is wider than the case. */
  note?: string;
  /** Oldest first. */
  quarters: PremiumQuarter[];
};

/** withShare false: the filings USCIS counts are wider than the ones premium is offered for, so no share. */
function lineUp(form: string, base: QuarterRow[], withShare: boolean): PremiumQuarter[] {
  return base
    .map((q) => {
      const p = QUARTERS[q.id]?.[form];
      if (!p || p[0] === null || p[1] === null) return null;
      if (!withShare) return { label: q.label, withFiling: p[0], upgrades: p[1], filed: null, share: null };
      return { label: q.label, withFiling: p[0], upgrades: p[1], filed: q.received, share: q.received ? Math.min(1, p[0] / q.received) : null };
    })
    .filter((q): q is PremiumQuarter => q !== null);
}

/** Premium processing for this case's form by quarter, or null when the case can't use it or USCIS doesn't report it. */
export function premiumNumbers(form: string | null, category: string | null): PremiumUse | null {
  let use: Omit<PremiumUse, "quarters"> & { base: QuarterRow[] | null; withShare?: false };
  if (form === "I-129" || form === "I-140") {
    use = { form, noun: "petition", filedWhat: `new Form ${form} petitions`, base: wholeForm(form) };
  } else if (form === "I-539" && category === STUDENT_I539) {
    use = {
      form,
      noun: "application",
      filedWhat: "new Form I-539 applications",
      note: "Premium processing for Form I-539 is offered only for a change to F, M or J status (students, exchange visitors and their families). USCIS's report counts every Form I-539 together, so we can't say how many in 100 used it.",
      base: wholeForm(form),
      withShare: false,
    };
  } else if (form === "I-765" && category && STUDENT_I765.includes(category)) {
    use = {
      form,
      noun: "application",
      filedWhat: "new student work permit applications (pre-completion OPT, OPT and STEM OPT)",
      note: "USCIS's premium report counts every Form I-765 together. Premium processing for work permits is offered to students, so the share is out of their applications.",
      base: i765Rows(["C03A", "C03B", "C03C"]),
    };
  } else return null;
  if (!use.base) return null;
  const quarters = lineUp(use.form, use.base, use.withShare !== false);
  return quarters.length ? { form: use.form, noun: use.noun, filedWhat: use.filedWhat, note: use.note, quarters } : null;
}
