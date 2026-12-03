/**
 * The USCIS field office handling a case, which the owner picks on the case page for the forms
 * whose processing time and quarterly counts USCIS publishes per office (Forms N-400, I-485 and
 * I-130). Saved as USCIS's three-letter code (cases.field_office). The office list comes from the
 * processing times snapshot; the counts from scripts/uscis-offices-to-json.py.
 */
import data from "@/lib/uscis-office-data.json";
import { PT_LATEST } from "@/lib/processing-times";
import { stateName } from "@/lib/office-facts";

/** Counts for one category at one office: received, approved, denied, pending (null when USCIS hides a small count). */
type Counts = [received: number | null, approved: number | null, denied: number | null, pending: number | null];
type FormOffices = { total: Record<string, Counts>; offices: Record<string, Record<string, Counts>> };
const FORMS = data.forms as unknown as Record<string, FormOffices>;

export const OFFICE_FORMS = ["N-400", "I-485", "I-130"];
export const asksFieldOffice = (form: string | null) => Boolean(form && OFFICE_FORMS.includes(form));

export type FieldOffice = { code: string; name: string; state: string };

/** Every field office USCIS posts a time for, by state, then name ("San Jose", "CA"). */
export const FIELD_OFFICES: FieldOffice[] = (PT_LATEST.forms["N-400"] ?? [])
  .flatMap((c) => c.offices)
  .filter((o, i, all) => /^[A-Z]{3}$/.test(o.code) && all.findIndex((x) => x.code === o.code) === i)
  .map((o) => {
    const m = /^(.*)\s([A-Z]{2})$/.exec(o.name);
    return { code: o.code, name: m ? m[1] : o.name, state: m ? m[2] : "" };
  })
  .sort((a, b) => stateName(a.state).localeCompare(stateName(b.state)) || a.name.localeCompare(b.name));

export const fieldOffice = (code: string | null) => (code ? FIELD_OFFICES.find((o) => o.code === code) : undefined);

/** The offices by state, for the question on the case page. */
export function officeGroups() {
  const groups: { label: string; offices: { code: string; title: string }[] }[] = [];
  for (const o of FIELD_OFFICES) {
    const label = stateName(o.state).replace(/^the /, "");
    const last = groups.at(-1);
    const item = { code: o.code, title: officeTitle(o) };
    if (last?.label === label) last.offices.push(item);
    else groups.push({ label, offices: [item] });
  }
  return groups;
}

/** "San Jose, CA". */
export const officeTitle = (o: FieldOffice) => (o.state ? `${o.name}, ${o.state}` : o.name);

/** Which column of USCIS's office file this case belongs in, with how to name it. */
function part(form: string, category: string | null): { key: string; covers: string } | null {
  if (form === "N-400")
    return category === "n400-military" ? { key: "military", covers: "military naturalization" } : { key: "naturalization", covers: "naturalization" };
  if (form === "I-130") {
    if (!category) return null;
    return /spouse-citizen|parent-citizen|child-citizen/.test(category) && !/adult|married/.test(category)
      ? { key: "immediate", covers: "immediate relatives of U.S. citizens" }
      : { key: "other", covers: "family preference relatives" };
  }
  if (form === "I-485") {
    if (!category) return null;
    if (category === "i485-family") return { key: "family", covers: "family-based" };
    if (category === "i485-employment") return { key: "employment", covers: "employment-based" };
    if (category === "i485-asylum" || category === "i485-refugee") return { key: "humanitarian", covers: "asylee and refugee" };
    return { key: "other", covers: "other categories" };
  }
  return null;
}

export type OfficeCounts = { received: number | null; approved: number | null; denied: number | null; pending: number | null };
export type OfficeNumbers = {
  office: FieldOffice;
  /** "Apr–Jun 2026". */
  label: string;
  /** "Form N-400, naturalization". */
  covers: string;
  here: OfficeCounts;
  us: OfficeCounts;
};

const counts = (c: Counts | undefined): OfficeCounts => ({
  received: c?.[0] ?? null,
  approved: c?.[1] ?? null,
  denied: c?.[2] ?? null,
  pending: c?.[3] ?? null,
});

/** The office pages' category in USCIS's office file: naturalization for Form N-400, family-based for Form I-485. */
const PAGE_PART: Record<string, { key: string; what: string }> = {
  "N-400": { key: "naturalization", what: "naturalization applications" },
  "I-485": { key: "family", what: "family-based green card applications" },
};

export type OfficeQuarter = { label: string; what: string; here: OfficeCounts; us: OfficeCounts };

/** USCIS's newest quarter for a form's office page, next to the whole country; null when USCIS has no row for the office. */
export function officeQuarter(form: string, code: string): OfficeQuarter | null {
  const p = PAGE_PART[form];
  const row = p ? FORMS[form]?.offices[code]?.[p.key] : undefined;
  if (!p || !row || row.every((n) => n === null || n === 0)) return null;
  return { label: data.label, what: p.what, here: counts(row), us: counts(FORMS[form].total[p.key]) };
}

/** USCIS's newest quarter for this case's office and category, next to the whole country. */
export function officeNumbers(form: string | null, category: string | null, code: string | null): OfficeNumbers | null {
  const office = fieldOffice(code);
  const file = form ? FORMS[form] : undefined;
  const p = form ? part(form, category) : null;
  if (!office || !file || !p) return null;
  const row = file.offices[office.code]?.[p.key];
  if (!row || row.every((n) => n === null || n === 0)) return null;
  return { office, label: data.label, covers: `Form ${form}, ${p.covers}`, here: counts(row), us: counts(file.total[p.key]) };
}
