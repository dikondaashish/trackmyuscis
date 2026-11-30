/**
 * USCIS's own quarterly counts for a case's form (and, for a work permit, its eligibility
 * category), from the data files USCIS posts each quarter. Refresh with
 * scripts/uscis-quarterly-to-json.py (see docs/uscis-quarterly-refresh.md).
 */
import data from "@/lib/uscis-quarterly-data.json";

type Counts = [received: number | null, approved: number | null, denied: number | null, pending: number | null, months?: number | null];

const QUARTERS = data.quarters as { id: string; from: string; to: string }[];
const FORMS = data.forms as unknown as Record<string, { form: string; title: string; q: (Counts | null)[] }>;
const I765 = data.i765 as unknown as Record<string, { name: string; q: (Counts | null)[] }>;
export const USCIS_DATA_SOURCE = data.source;

export type QuarterRow = { id: string; label: string; received: number | null; approved: number | null; denied: number | null; pending: number | null };
export type UscisNumbers = {
  /** What the numbers cover, e.g. "Form I-765, category (c)(3)(B)". */
  covers: string;
  /** Oldest first. */
  quarters: QuarterRow[];
};

/** Our I-765 category values to the codes in USCIS's file (which carry footnote digits, like A055 for (a)(5)). */
const I765_CODES: Record<string, string[]> = {
  c3b: ["C03B"],
  c3c: ["C03C"],
  c3a: ["C03A"],
  c9: ["C09"],
  c8: ["C086"],
  "c8-renewal": ["C086"],
  a5: ["A055"],
  a3: ["A03"],
  c26: ["C26"],
  a18: ["A185"],
  a17: ["A175"],
  tps: ["A125", "C19"],
  c11: ["C11"],
  c33: ["C33"],
  c10: ["C10"],
  c18: ["C18"],
};

/** Rows in the all-forms file for the forms USCIS splits by type. */
const SPLIT: Record<string, (category: string | null) => string | null> = {
  "I-130": (c) => (!c ? null : /spouse-citizen|parent-citizen|child-citizen/.test(c) && !/adult|married/.test(c) ? "immediaterelative" : "allotherrelative"),
  "I-485": (c) =>
    !c ? null : c === "i485-family" ? "family" : c === "i485-employment" ? "employment" : c === "i485-asylum" ? "asylum" : c === "i485-refugee" ? "refugee" : "other",
  "I-131": (c) => (c === "i131-advance-parole" ? "advanceparole" : null),
  "N-400": () => "naturalization",
};

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const label = (q: { from: string; to: string }) =>
  `${monthYear.format(Date.parse(q.from))}–${monthYear.format(Date.parse(q.to))} ${q.to.slice(0, 4)}`;

function rows(series: (Counts | null)[][]): QuarterRow[] {
  return QUARTERS.map((q, i) => {
    const parts = series.map((s) => s[i]).filter((c): c is Counts => Array.isArray(c));
    const sum = (k: number) => (parts.length && parts.every((p) => p[k] !== null) ? parts.reduce((n, p) => n + (p[k] as number), 0) : null);
    return { id: q.id, label: label(q), received: sum(0), approved: sum(1), denied: sum(2), pending: sum(3) };
  });
}

/** USCIS's counts for this case's form and category, or null when its file doesn't split them out the way we need. */
export function uscisNumbers(form: string | null, category: string | null, categoryLabel: string | null): UscisNumbers | null {
  if (!form) return null;
  if (form === "I-765") {
    const codes = category ? I765_CODES[category] : undefined;
    const found = codes?.map((c) => I765[c]).filter(Boolean);
    if (!found?.length) return null;
    return { covers: `Form I-765${categoryLabel ? `, ${categoryLabel}` : ""}`, quarters: rows(found.map((f) => f.q)) };
  }
  const keys = Object.keys(FORMS).filter((k) => FORMS[k].form === form);
  let key: string | undefined;
  if (SPLIT[form]) {
    const part = SPLIT[form](category);
    key = part ? keys.find((k) => k.endsWith(part)) : undefined;
  } else if (keys.length === 1) key = keys[0];
  if (!key) return null;
  const row = FORMS[key];
  const kind = /\(([^)]+)\)\s*$/.exec(row.title)?.[1];
  return { covers: `Form ${form}${kind ? `, ${kind.toLowerCase()}` : ""}`, quarters: rows([row.q]) };
}

/** Approved out of everything decided in the quarter, or null without decisions. */
export function approvalRate(q: QuarterRow): number | null {
  if (q.approved === null || q.denied === null || q.approved + q.denied === 0) return null;
  return q.approved / (q.approved + q.denied);
}
