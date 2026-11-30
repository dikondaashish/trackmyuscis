/**
 * USCIS's newest monthly counts for a case's form, from the processing report it posts each
 * month (Forms I-130, I-360, I-485 by type, I-751, I-765 and N-400). Refresh with
 * scripts/uscis-monthly-to-json.py (see docs/uscis-quarterly-refresh.md).
 */
import data from "@/lib/uscis-monthly-data.json";

export type MonthCounts = {
  received: number | null;
  approved: number | null;
  denied: number | null;
  pending: number | null;
  pendingOver6: number | null;
  avgMonths: number | null;
};

export type UscisMonth = {
  /** "October 2026". */
  label: string;
  /** What the row covers, e.g. "Form I-485, employment-based". */
  covers: string;
  /** True when the row is wider than the case's own category (USCIS doesn't split it further). */
  broader: boolean;
  counts: MonthCounts;
};

const ROWS = data.rows as unknown as Record<string, MonthCounts>;

/** Our I-485 categories to the type in USCIS's row. */
const I485: Record<string, string> = {
  "i485-family": "family",
  "i485-employment": "employment",
  "i485-asylum": "asylum",
  "i485-refugee": "refugee",
};

/** USCIS's newest month for this form (and I-485 type), or null when the report doesn't cover it. */
export function uscisMonth(form: string | null, category: string | null): UscisMonth | null {
  if (!form) return null;
  let key: string;
  let covers = `Form ${form}`;
  let broader = false;
  if (form === "I-485") {
    if (!category) return null;
    const type = I485[category] ?? "other";
    key = `I-485|${type}`;
    covers = `Form I-485, ${type === "other" ? "other categories" : `${type}-based`}`;
  } else if (form === "I-765") {
    key = "I-765|all";
    covers = "Every Form I-765, all categories";
    broader = Boolean(category);
  } else if (form === "I-130") {
    key = "I-130|all";
    covers = "Every Form I-130, all relatives";
    broader = Boolean(category);
  } else {
    key = `${form}|all`;
  }
  const counts = ROWS[key];
  return counts ? { label: data.label, covers, broader, counts } : null;
}
