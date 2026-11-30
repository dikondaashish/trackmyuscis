/**
 * Premium processing requests (Form I-907) for a form, by quarter: filed together with a new
 * petition, or an upgrade of one already pending. Lined up with the quarters of the all-forms file,
 * so the share of new petitions that came with premium can be worked out. USCIS's report doesn't
 * split a form by type (every I-129 counts together). Refresh with scripts/uscis-premium-to-json.py
 * (see docs/uscis-quarterly-refresh.md).
 */
import data from "@/lib/uscis-premium-data.json";
import { wholeForm } from "@/lib/uscis-quarterly";

const QUARTERS = data.quarters as unknown as Record<string, Record<string, [number | null, number | null]>>;

export type PremiumQuarter = {
  /** "Apr–Jun 2026". */
  label: string;
  /** Requests filed together with a new petition. */
  withFiling: number;
  /** Requests to upgrade a petition already pending. */
  upgrades: number;
  /** New petitions of the form filed in the quarter. */
  filed: number | null;
  /** Requests filed with a new petition, out of new petitions: about how many came with premium. */
  share: number | null;
};

/** Premium processing for this form by quarter, oldest first, or null when USCIS doesn't offer it for the form. */
export function premiumNumbers(form: string | null): PremiumQuarter[] | null {
  if (!form) return null;
  const whole = wholeForm(form);
  if (!whole) return null;
  const out = whole
    .map((q) => {
      const p = QUARTERS[q.id]?.[form];
      if (!p || p[0] === null || p[1] === null) return null;
      return { label: q.label, withFiling: p[0], upgrades: p[1], filed: q.received, share: q.received ? Math.min(1, p[0] / q.received) : null };
    })
    .filter((q): q is PremiumQuarter => q !== null);
  return out.length ? out : null;
}
