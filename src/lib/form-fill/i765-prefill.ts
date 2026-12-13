import { emptyI765, type I765Answers } from "./i765.ts";

/**
 * First answers for a new I-765, read from what the person already saved: their profile and
 * the fields AI read from their documents (src/lib/documents/ai.ts). Only used when there is no
 * draft yet, and every answer is shown for the person to check. A value we can't read for sure
 * (an ambiguous date like 01/02/2000) is left empty rather than guessed.
 */

export type PrefillDoc = { category: string; fields: Record<string, string> | null; expiry_date: string | null };
export type PrefillProfile = { firstName: string | null; lastName: string | null; email: string | null };

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "2000-01-31", "31 JAN 2000", "Jan 31, 2000" → "2000-01-31". Numbers-only dates other than ISO → "". */
export function readDate(v: string | null | undefined): string {
  const s = (v ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const words = s.toLowerCase().replace(/[.,]/g, " ").split(/[\s/-]+/).filter(Boolean);
  const m = words.findIndex((w) => MONTHS.includes(w.slice(0, 3)));
  if (m < 0) return "";
  const nums = words.filter((_, i) => i !== m).map(Number);
  const year = nums.find((n) => n > 1900 && n < 2100);
  const day = nums.find((n) => n >= 1 && n <= 31);
  if (!year || !day) return "";
  const iso = `${year}-${String(MONTHS.indexOf(words[m].slice(0, 3)) + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return Number.isNaN(Date.parse(`${iso}T00:00:00Z`)) ? "" : iso;
}

const get = (d: PrefillDoc, ...keys: string[]) => {
  for (const k of keys) {
    const v = d.fields?.[k]?.trim();
    if (v) return v;
  }
  return "";
};

/** Answers to start from, and which saved things they came from ("your passport", "your I-94"…), ready for a sentence. */
export function prefillI765(docs: PrefillDoc[], profile: PrefillProfile): { answers: I765Answers; from: string[] } {
  const a = emptyI765();
  const from = new Set<string>();
  // Newest document of each type wins: the list comes newest first.
  const latest = (type: string) => docs.find((d) => d.category === type);

  if (profile.lastName?.trim() && profile.firstName?.trim()) {
    a.name.family = profile.lastName.trim();
    a.name.given = profile.firstName.trim();
    from.add("your profile");
  }
  if (profile.email?.trim()) {
    a.email = profile.email.trim();
    from.add("your profile");
  }

  const passport = latest("passport");
  if (passport) {
    a.passport = get(passport, "passport_number", "document_number").replace(/\s/g, "").toUpperCase();
    a.passportCountry = get(passport, "issuing_country", "country_of_issue");
    a.citizenship = [get(passport, "nationality")];
    a.dob = readDate(get(passport, "date_of_birth"));
    a.passportExpiry = passport.expiry_date ?? "";
    if (a.passport || a.passportCountry) from.add("your passport");
  }

  const ead = latest("ead_card");
  if (ead) {
    // The "USCIS#" on a work permit is the A-Number.
    const uscis = get(ead, "uscis_number", "a_number").replace(/\D/g, "");
    if (uscis.length >= 7 && uscis.length <= 9) a.aNumber = uscis;
    a.birthCountry = get(ead, "country_of_birth");
    a.filedBefore = "yes";
    from.add("your work permit");
  }

  const i94 = latest("i94");
  if (i94) {
    const n = get(i94, "admission_number", "i94_number").replace(/\s/g, "").toUpperCase();
    if (/^[A-Z0-9]{11}$/.test(n)) a.i94 = n;
    a.lastArrival = readDate(get(i94, "most_recent_entry", "date_of_entry", "admission_date"));
    const cls = get(i94, "class_of_admission").toUpperCase().replace(/\s/g, "");
    if (cls === "F1" || cls === "F-1") a.statusAtArrival = "F-1 student";
    from.add("your I-94");
  }

  const i20 = latest("i20");
  if (i20) {
    const sevis = get(i20, "sevis_id", "sevis_number").replace(/\D/g, "");
    if (sevis.length === 10) {
      a.sevis = sevis;
      from.add("your I-20");
    }
  }

  return { answers: a, from: [...from] };
}
