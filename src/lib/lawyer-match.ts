/**
 * Which lawyers fit a person's own cases: the kind of case (a directory practice area) from the
 * form and the filing category they told us, and the state from the field office they picked.
 * Also which case statuses are worth a lawyer's help. Pure functions, no data reads.
 */

/** A directory practice area value (see PRACTICE_AREAS in directory.ts). */
export type PracticeArea = "family" | "employment" | "work-visas" | "students" | "citizenship" | "asylum" | "removal" | "waivers";

/** Filing categories that say more than the form does. Anything unlisted falls back to the form. */
const BY_CATEGORY: Record<string, PracticeArea | null> = {
  // I-765 work permits
  c3a: "students",
  c3b: "students",
  c3c: "students",
  c9: null, // a pending green card, family or work: the form alone can't say which
  c8: "asylum",
  "c8-renewal": "asylum",
  a5: "asylum",
  a3: "asylum",
  tps: "asylum",
  c11: "asylum",
  c26: "work-visas",
  a18: "work-visas",
  a17: "work-visas",
  c10: "removal",
  c18: "removal",
  // I-485 green cards
  "i485-family": "family",
  "i485-employment": "employment",
  "i485-asylum": "asylum",
  "i485-refugee": "asylum",
  "i485-t-visa": "asylum",
  "i485-u-visa": "asylum",
  // I-539 extensions and changes of status
  "i539-h4": "work-visas",
  "i539-h4-cos": "work-visas",
  "i539-l2": "work-visas",
  "i539-l2-cos": "work-visas",
  "i539-f1-j1": "students",
  "i539-fmj-ext": "students",
  "i539-reinstatement": "students",
  "i539-t": "asylum",
  "i539-u": "asylum",
  // I-131 travel documents
  "i131-refugee": "asylum",
  "i131-humanitarian": "asylum",
  // I-360 special immigrants
  "i360-religious": "employment",
  "i360-sij": "asylum",
  "i360-vawa": "asylum",
  "i360-widow": "family",
  "i360-afghan-iraqi": "asylum",
};

/** Forms whose kind of case is clear without a category. */
const BY_FORM: Record<string, PracticeArea> = {
  "I-130": "family",
  "I-129F": "family",
  "I-751": "family",
  "I-140": "employment",
  "I-526": "employment",
  "I-129": "work-visas",
  "N-400": "citizenship",
  "N-600": "citizenship",
  "I-589": "asylum",
  "I-290B": "waivers",
  "I-601": "waivers",
  "I-601A": "waivers",
  "I-212": "waivers",
};

/** The practice area for one case, or null when we can't tell. */
export function practiceAreaFor(form: string | null, category: string | null): PracticeArea | null {
  if (category && category in BY_CATEGORY) return BY_CATEGORY[category];
  return form ? (BY_FORM[form] ?? null) : null;
}

/** A status where many people get a lawyer's help. Null for every other status. */
export type LawyerHelp = "rfe" | "intent" | "denied";

export function lawyerHelpFor(status: string | null | undefined): LawyerHelp | null {
  const s = status?.trim() ?? "";
  if (!s || /response|appeal was received|motion was received/i.test(s)) return null;
  if (/intent to (deny|revoke|terminate)/i.test(s)) return "intent";
  if (/request for .*evidence was (sent|mailed)/i.test(s)) return "rfe";
  if (/\b(denied|revoked)\b/i.test(s)) return "denied";
  return null;
}

/** What the card on the case page says for each kind of status. */
export const LAWYER_HELP_TEXT: Record<LawyerHelp, string> = {
  rfe: "A Request for Evidence comes with a firm deadline. Many people have a lawyer check their answer before they send it.",
  intent: "A notice of intent to deny gives you a short time to answer. A lawyer can help you respond with the right evidence.",
  denied: "After a denial there may be a way to appeal, reopen the case or file again, often with a 30-day deadline. A lawyer can tell you which applies.",
};

type MatchCase = {
  form_type: string | null;
  filing_category: string | null;
  current_status: string | null;
  /** The office's two-letter state, worked out by the caller from the saved field office. */
  officeState: string | null;
};

/**
 * The case to match lawyers to: one with a status that needs help comes first, then the newest
 * case whose kind we know. `cases` are in the order they were saved (oldest first).
 */
export function caseToMatch<C extends MatchCase>(cases: C[]): { c: C; area: PracticeArea | null; state: string | null } | null {
  const newestFirst = [...cases].reverse();
  const known = newestFirst.filter((c) => practiceAreaFor(c.form_type, c.filing_category));
  const c = newestFirst.find((x) => lawyerHelpFor(x.current_status)) ?? known[0];
  if (!c) return null;
  // The case's own office first, else any office the person told us about.
  const state = c.officeState ?? newestFirst.find((x) => x.officeState)?.officeState ?? null;
  return { c, area: practiceAreaFor(c.form_type, c.filing_category), state };
}

/** A link to the directory with this search filled in. */
export function lawyerSearchHref(base: string, search: { area?: string | null; location?: string | null }) {
  const q = new URLSearchParams();
  if (search.location) q.set("location", search.location);
  if (search.area) q.set("case", search.area);
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}
