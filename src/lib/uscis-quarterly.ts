/**
 * USCIS's own quarterly counts for a case's form (and, for a work permit, its eligibility
 * category), from the data files USCIS posts each quarter. Refresh with
 * scripts/uscis-quarterly-to-json.py (see docs/uscis-quarterly-refresh.md).
 */
import data from "@/lib/uscis-quarterly-data.json";
import detail from "@/lib/uscis-detail-data.json";

type Counts = [received: number | null, approved: number | null, denied: number | null, pending: number | null, months?: number | null];

const QUARTERS = data.quarters as { id: string; from: string; to: string }[];
const FORMS = data.forms as unknown as Record<string, { form: string; title: string; q: (Counts | null)[] }>;
const I765 = data.i765 as unknown as Record<string, { name: string; q: (Counts | null)[] }>;
/** Per-form files, keyed by quarter id ("FY2026 Q1"); I-129 rows add decided, decided with an RFE and approved after one. */
type DetailRow = { q: Record<string, number[]> };
const I129 = detail.i129 as unknown as Record<string, DetailRow>;
const I140 = detail.i140 as unknown as Record<string, DetailRow>;
const DACA = detail.daca as unknown as Record<string, Record<string, number[]>>;

/** Of the petitions decided in a quarter: how many had a request for evidence, and how many of those were approved. */
export type Rfe = { decided: number; withRfe: number; approvedAfterRfe: number };
export type QuarterRow = {
  id: string;
  label: string;
  received: number | null;
  approved: number | null;
  denied: number | null;
  pending: number | null;
  rfe: Rfe | null;
};
export type UscisNumbers = {
  /** What the numbers cover, e.g. "Form I-765, category (c)(3)(B)". */
  covers: string;
  /** What USCIS's numbers lump together, when they are wider than the case's own category. */
  note?: string;
  /** The cases in a sentence, e.g. "H-1B petitions" (only with RFE counts). */
  kind?: string;
  /** Oldest first. */
  quarters: QuarterRow[];
};

/** Our I-765 category values to the codes in USCIS's file (USCIS dropped the footnote digits, like A055 for (a)(5), in FY2026 Q4; the import joins the old codes in). */
const I765_CODES: Record<string, string[]> = {
  c3b: ["C03B"],
  c3c: ["C03C"],
  c3a: ["C03A"],
  c9: ["C09"],
  c8: ["C08"],
  "c8-renewal": ["C08"],
  a5: ["A05"],
  a3: ["A03"],
  c26: ["C26"],
  a18: ["A18"],
  a17: ["A17"],
  tps: ["A12", "C19"],
  c11: ["C11"],
  c33: ["C33"],
  c10: ["C10"],
  c18: ["C18"],
};

/** Rows in the all-forms file for the forms USCIS splits by type. */
const SPLIT: Record<string, (category: string | null) => string | null> = {
  "I-130": (c) => (!c ? null : /spouse-citizen|parent-citizen|child-citizen/.test(c) && !/adult|married/.test(c) ? "immediaterelative" : "allotherrelative"),
  "I-485": (c) =>
    !c
      ? null
      : c === "i485-family"
        ? "family"
        : c === "i485-employment"
          ? "employment"
          : c === "i485-asylum"
            ? "asylum"
            : c === "i485-refugee"
              ? "refugee"
              : "other",
  "I-131": (c) => (c === "i131-advance-parole" ? "advanceparole" : null),
  "N-400": () => "naturalization",
};

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const label = (q: { from: string; to: string }) => `${monthYear.format(Date.parse(q.from))}–${monthYear.format(Date.parse(q.to))} ${q.to.slice(0, 4)}`;

/** A per-form row lined up with the quarters of the all-forms file. */
const aligned = (byId: Record<string, number[]>) => QUARTERS.map((q) => (byId[q.id] as Counts | undefined) ?? null);

function rows(series: (Counts | null)[][], withRfe = false): QuarterRow[] {
  return QUARTERS.map((q, i) => {
    const parts = series.map((s) => s[i]).filter((c): c is Counts => Array.isArray(c));
    const sum = (k: number) => (parts.length && parts.every((p) => p[k] != null) ? parts.reduce((n, p) => n + (p[k] as number), 0) : null);
    const decided = withRfe ? sum(4) : null;
    const rfe = decided ? { decided, withRfe: sum(5) ?? 0, approvedAfterRfe: sum(6) ?? 0 } : null;
    return { id: q.id, label: label(q), received: sum(0), approved: sum(1), denied: sum(2), pending: sum(3), rfe };
  });
}

/** Our I-129 categories to the classifications in USCIS's RFE file, with how to name them. */
const I129_KINDS: Record<string, { keys: string[]; covers: string; kind: string; note?: string }> = {
  h1b: {
    keys: ["h1b"],
    covers: "Form I-129, H-1B petitions",
    kind: "H-1B petitions",
    note: "USCIS counts every H-1B petition together: new, change of status, extensions and transfers.",
  },
  l1: { keys: ["l1a", "l1b", "blanketl"], covers: "Form I-129, L-1 petitions (L-1A, L-1B and blanket L)", kind: "L-1 petitions" },
  o1: { keys: ["o"], covers: "Form I-129, O-1 and O-2 petitions", kind: "O petitions" },
  p: { keys: ["p"], covers: "Form I-129, P petitions", kind: "P petitions" },
  r: { keys: ["r1"], covers: "Form I-129, R-1 petitions", kind: "R-1 petitions" },
  tn: { keys: ["tn"], covers: "Form I-129, TN petitions", kind: "TN petitions" },
  h2a: { keys: ["h2a"], covers: "Form I-129, H-2A petitions", kind: "H-2A petitions" },
  h2b: { keys: ["h2b"], covers: "Form I-129, H-2B petitions", kind: "H-2B petitions" },
};
const i129Kind = (c: string | null) => (!c ? null : c.startsWith("i129-h1b") ? "h1b" : c.replace(/^i129-/, ""));

/** Our I-140 categories to the preference rows in USCIS's I-140 file, with how to name them. */
const I140_KINDS: Record<string, { keys: string[]; name: string }> = {
  "i140-eb1a": { keys: ["E11"], name: "EB-1A, extraordinary ability (E11)" },
  "i140-eb1b": { keys: ["E12"], name: "EB-1B, outstanding professor or researcher (E12)" },
  "i140-eb1c": { keys: ["E13"], name: "EB-1C, multinational executive or manager (E13)" },
  "i140-eb2perm": { keys: ["E21"], name: "EB-2, advanced degree with PERM (E21)" },
  "i140-eb2niw": { keys: ["NIW"], name: "EB-2, national interest waiver (NIW)" },
  "i140-eb3": { keys: ["E31", "E32"], name: "EB-3, skilled workers and professionals (E31 and E32)" },
  "i140-ew3": { keys: ["EW3"], name: "EB-3, other workers (EW3)" },
};

/** The per-form file's numbers for this category, when USCIS publishes one that splits it out. */
function detailNumbers(form: string, category: string | null): UscisNumbers | null {
  if (form === "I-129") {
    const k = I129_KINDS[i129Kind(category) ?? ""];
    const found = k?.keys.map((key) => I129[key]).filter(Boolean);
    if (!k || !found?.length) return null;
    return {
      covers: k.covers,
      kind: k.kind,
      note: k.note,
      quarters: rows(
        found.map((f) => aligned(f.q)),
        true,
      ),
    };
  }
  if (form === "I-140") {
    const k = category ? I140_KINDS[category] : undefined;
    const found = k?.keys.map((key) => I140[key]).filter(Boolean);
    if (!k || !found?.length) return null;
    return { covers: `Form I-140, ${k.name}`, quarters: rows(found.map((f) => aligned(f.q))) };
  }
  if (form === "I-821D") {
    const part = category === "i821d-renewal" ? "renewal" : category === "i821d-initial" ? "initial" : null;
    if (!part || !DACA[part]) return null;
    return {
      covers: `Form I-821D, ${part === "renewal" ? "renewal requests" : "first (initial) requests"}`,
      note: part === "initial" ? "USCIS's report shows first requests being accepted but not approved in these quarters." : undefined,
      quarters: rows([aligned(DACA[part])]),
    };
  }
  return null;
}

/** USCIS's counts for this case's form and category, or null when its file doesn't split them out the way we need. */
export function uscisNumbers(form: string | null, category: string | null, categoryLabel: string | null): UscisNumbers | null {
  if (!form) return null;
  const own = detailNumbers(form, category);
  if (own) return own;
  if (form === "I-131" && (category === "i131-reentry" || category === "i131-refugee")) {
    // USCIS renamed this row with the new I-131 edition; the old and new rows each cover some quarters.
    const parts = ["I-131|applicationfortraveldocument", "I-131|applicationfortraveldocumentsparoledocumentsandarrivaldeparturerecords"]
      .map((k) => FORMS[k])
      .filter(Boolean);
    if (!parts.length) return null;
    return {
      covers: "Form I-131, travel documents",
      note: "USCIS counts re-entry permits and refugee travel documents together with other travel and parole documents (but not advance parole).",
      quarters: rows(parts.map((p) => p.q)),
    };
  }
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

/** Every filing of a form that USCIS reports as one row (Form I-129, say), by quarter; null when it splits the form into several rows. */
export function wholeForm(form: string): QuarterRow[] | null {
  const keys = Object.keys(FORMS).filter((k) => FORMS[k].form === form);
  return keys.length === 1 ? rows([FORMS[keys[0]].q]) : null;
}

/** Form I-765 filings for these eligibility codes in USCIS's file (C03B for OPT), added together by quarter. */
export function i765Rows(codes: string[]): QuarterRow[] | null {
  const found = codes.map((c) => I765[c]).filter(Boolean);
  return found.length ? rows(found.map((f) => f.q)) : null;
}
