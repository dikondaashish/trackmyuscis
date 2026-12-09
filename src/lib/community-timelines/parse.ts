/**
 * Read USCIS case timelines out of a public post, by rules only. A timeline is kept only when
 * the post itself states all four of: the form, the day USCIS received (or the person filed) it,
 * the day it was approved or denied, and which of the two. Nothing is guessed: the kind of case,
 * premium processing and the office stay unknown (null) unless the post says them, and a post
 * date is never used in place of a date the post doesn't give.
 *
 * Only approvals and denials are decisions. Evidence requests, interviews, transfers, biometrics
 * and card production or delivery are milestones and are never read as a decision.
 *
 * A timeline that is stated but doubtful is still returned, with the reason in `review`, so it
 * can be checked by a person instead of being dropped or published.
 *
 * No imports from the app (relative imports with the extension only), so the same file runs in the
 * site, in the daily job and in `node --experimental-strip-types`.
 */
import { dayNumber, dayOfTime, isoDay } from "./days.ts";

export const EXTRACTOR = "rules-2";

export type RawPost = {
  id: string;
  subreddit: string;
  /** When it was posted, in seconds. */
  created: number;
  /** When it was last edited, in seconds, when known. */
  editedAt?: number | null;
  title: string;
  text: string;
};

/** Why a stated timeline needs a person to look before it is shown. */
export type ReviewReason =
  | "ambiguous_date" // 03/04/2026 reads as March 4 or April 3 and both make a valid timeline
  | "short_timeline" // decided within 14 days on regular (or unknown) processing
  | "duration_mismatch" // the post says "approved in 8 months" and the dates give something else
  | "multiple_cases" // several cases of one form in the post that can't be told apart cleanly
  | "readers_disagree"; // the rules and the AI reader don't state the same timeline

export type Timeline = {
  form: string;
  /** 0 for the first case of this form in the post, 1 for the second, and so on. */
  caseIndex: number;
  category: string | null;
  receivedOn: string;
  decidedOn: string;
  days: number;
  outcome: "approved" | "denied";
  /** true or false only when the post says so, or the form has no premium processing; else null. */
  premium: boolean | null;
  /** USCIS field office code, only when the post names one we know. */
  office: string | null;
  review: ReviewReason[];
  /** Things worth knowing that don't hold a timeline back. */
  notes: string[];
  /** The words in the post each field was read from (never stored). */
  evidence: { received: string; decided: string };
};

export type Parsed = {
  timelines: Timeline[];
  /** The post gives a received date for a form but no decision yet: worth reading again later. */
  pending: boolean;
};

export type Office = { code: string; name: string };

const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const MON = "(jan|feb|mar|apr|may|jun|jul|aug|sept|sep|oct|nov|dec)[a-z]*\\.?";

type Found = { index: number; end: number; y: number | null; m: number; d: number; numeric: boolean };

/** Every date in a piece of text, in order. Numeric dates read month first unless dayFirst. */
function findDates(text: string, dayFirst: boolean): Found[] {
  const found: Found[] = [];
  const add = (index: number, end: number, y: number | null, m: number, d: number, numeric = false) => {
    if (!(m >= 0 && m <= 11) || !(d >= 1 && d <= 31)) return;
    if (found.some((f) => index < f.end && end > f.index)) return;
    found.push({ index, end, y, m, d, numeric });
  };
  const year = (s: string | undefined) => (s ? (s.length === 2 ? 2000 + Number(s) : Number(s)) : null);
  const md = (a: string, b: string): [number, number] => (dayFirst ? [Number(b) - 1, Number(a)] : [Number(a) - 1, Number(b)]);
  for (const r of text.matchAll(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/g)) add(r.index, r.index + r[0].length, Number(r[1]), Number(r[2]) - 1, Number(r[3]));
  // 18 May 2026, 18th of May, 07-Nov-2025
  for (const r of text.matchAll(new RegExp(`\\b(\\d{1,2})(st|nd|rd|th)?[\\s-]+(?:of\\s+)?${MON}(?:[\\s,-]+(20\\d{2})\\b)?`, "gi"))) {
    // "12 may" without an ordinal or a year is usually the verb.
    if (r[3].toLowerCase() === "may" && !r[2] && !r[4]) continue;
    add(r.index, r.index + r[0].length, year(r[4]), MONTHS[r[3].toLowerCase()], Number(r[1]));
  }
  // May 18, 2026 and May 18
  for (const r of text.matchAll(new RegExp(`\\b${MON}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(20\\d{2})\\b)?`, "gi")))
    add(r.index, r.index + r[0].length, year(r[3]), MONTHS[r[1].toLowerCase()], Number(r[2]));
  for (const r of text.matchAll(/(?<![\w/.-])(\d{1,2})[/.](\d{1,2})(?:[/.](20\d{2}|\d{2}))?(?![\w/])/g)) {
    const [m, d] = md(r[1], r[2]);
    add(r.index, r.index + r[0].length, year(r[3]), m, d, true);
  }
  for (const r of text.matchAll(/(?<![\w/.-])(\d{1,2})-(\d{1,2})-(20\d{2}|\d{2})(?![\w/-])/g)) {
    const [m, d] = md(r[1], r[2]);
    add(r.index, r.index + r[0].length, year(r[3]), m, d, true);
  }
  return found.sort((a, b) => a.index - b.index);
}

/** What the numeric dates in a post say about their own order: day first, month first, or nothing. */
function numericOrder(text: string): "dmy" | "mdy" | "unknown" | "none" {
  let dmy = 0;
  let mdy = 0;
  let any = 0;
  for (const r of text.matchAll(/(?<![\w/.-])(\d{1,2})[/.-](\d{1,2})(?:[/.-](20\d{2}|\d{2}))?(?![\w/-])/g)) {
    const [a, b] = [Number(r[1]), Number(r[2])];
    if (a < 1 || b < 1 || a > 31 || b > 31 || (a > 12 && b > 12)) continue;
    any++;
    if (a > 12) dmy++;
    else if (b > 12) mdy++;
  }
  if (!any) return "none";
  if (mdy) return "mdy";
  return dmy ? "dmy" : "unknown";
}

// Forms, written the way people write them.
const FORM =
  /\b(?:form\s+)?i[- ]?(765|485|130|140|129f|129|539|131|360|751|90|821d|821|730|601a?|290b|526e?|829|824|600|918|914)(?![\w])|\bn[- ]?(400|600)\b/gi;
// Short names, read only where no form number is written.
const ALIASES: [RegExp, string][] = [
  [/\bh-?4 ?ead\b/i, "I-765"],
  [/\b(stem opt|opt|ead|work permit|work authorization|employment authorization)\b/i, "I-765"],
  [/\b(advance parole|travel parole|combo card|re-?entry permit)\b/i, "I-131"],
  [/\b(visitor[- ]extension|b-?[12](?:\/b-?2)? extension|extension of stay|b-?[12])\b/i, "I-539"],
  [/\btps\b/i, "I-821"],
  [/\b(green card|aos|adjustment of status|gc)\b/i, "I-485"],
  [/\b(roc|removal of conditions)\b/i, "I-751"],
  [/\b(citizenship|naturali[sz]ation)\b/i, "N-400"],
  [/\b(k-?1|fianc[eé]e? (?:visa|petition))\b/i, "I-129F"],
  [/\bdaca\b/i, "I-821D"],
  [/\b(niw|national interest waiver|eb-?1a|eb-?1b|eb-?1c)\b/i, "I-140"],
  [/\bh-?1b?\b/i, "I-129"],
  [/\bh-?4\b/i, "I-539"],
];
// Things that are approved, denied or received but are not one of our forms: a date about them
// is never given to a form the post mentions elsewhere.
const FOREIGN =
  /\b(i-?907|i-?20|i-?983|i-?94|ds-?\d{3,4}|perm|lca|pwd|prevailing wage|eta-?\d*|nvc|consulate|consular|embassy|stamping|dropbox|visa (?:interview|appointment|stamp\w*)|sevis|cpt|ssn|social security|passport|licen[sc]e|loan|mortgage|offer|lottery|registration)\b/i;
// Papers that travel with a form but are never the case itself.
const COMPANION = /\b(i-?693|i-?864|i-?944|i-?130a|i-?485 ?j|supplement j)\b/i;
const OTHER_THING = new RegExp(`${FOREIGN.source}|${COMPANION.source}`, "i");

const formName = (m: RegExpMatchArray) => (m[2] ? `N-${m[2]}` : `I-${m[1].toUpperCase()}`);

/** Forms a piece of text names by number. */
function namedForms(text: string): string[] {
  return [...new Set([...text.matchAll(FORM)].map(formName))];
}
/** Forms a piece of text points to by a short name ("EAD", "green card"), each read once. */
function aliasForms(text: string): string[] {
  const out = new Set<string>();
  let rest = text;
  for (const [re, form] of ALIASES) {
    const all = new RegExp(re.source, "gi");
    if (all.test(rest)) out.add(form);
    rest = rest.replace(all, " ");
  }
  return [...out];
}
/** Forms a piece of text points to: by number, or (when none) by short name. */
function formsIn(text: string): string[] {
  const named = namedForms(text);
  return named.length ? named : aliasForms(text);
}

// The words that say what a date is about. The one nearest the date decides.
const DECISION = /\b(approved|approval|denied|denial)\b/gi;
const RECEIPT =
  /\b(receipt date|received date|date received|date of receipt|rd|noa[- ]?1|case (?:was )?rec(?:ei|ie)ved|uscis rec(?:ei|ie)ve[sd]|rec(?:ei|ie)ved by uscis|rec(?:ei|ie)ve[sd]|receipts?|accepted)\b/gi;
const FILED = /\b(filed|e-?filed|filing date|file date|date filed|date of filing|submitted|applied|application date|submission)\b/gi;
const MILESTONE =
  /\b(priority date|pd|biometrics?|bio|fingerprints?|interview\w*|rfe|rfie|noid|noir|evidence|transferr?\w*|ftao|fta0|congress\w*|senator|e-?request|expedit\w*|emma|ombudsman|oath|ceremony|mailed|delivered|delivery|in hand|picked up|arrived|shipped|tracking|card|produced|production|printed|bulletin|current|expir\w*|valid\w*|graduat\w*|start date|end date|travel\w*|entered|entry|married|marriage|wedding|moved|medical|upgrad\w*|respon\w+|replied|mandamus|lawsuit|wom|inquiry|service request|tier ?2|called|emailed|notice date|nd|selected|joined|born|birthday|dob|reopen\w*|appeal\w*|motion|withdr\w+|rejected|rejection|returned|dismissed)\b/gi;
// Words that say something happened without saying what: looked past when a clearer word follows.
const WEAK = /\b(updated?|updates|silent|status|scheduled|appointment|issued|sent|posted|changed|notification|notified)\b/gi;

// A decision about something that is not the case itself.
const NOT_THE_CASE =
  /\b(expedit\w*|request|waiver|appeal|motion|reschedul\w*|upgrade|visa|loan|leave|extension request|fee|refund|pto|vacation|recommended|recommendation)\b/i;
// Something filed or received that is not the case itself.
const NOT_THE_FILING =
  /\b(premium|pp|upgrad\w*|rfe|rfie|noid|evidence|respon\w+|reply|expedit\w*|mandamus|lawsuit|suit|complaint|inquiry|appeal|motion|withdraw\w*|waiver|tax|taxes|return|irs|letter|email|mail|text|message|call|check|payment|refund|card|ead card|notification|approval|decision|request|ticket|offer)\b/i;
const A_NOTICE = /\b(notices?|receipts|receipt notices?|noa)\b/i;
// A decision that hasn't happened.
const NOT_YET =
  /\b(expect\w*|hop(?:e|es|ed|ing|efully)|should|will|would|could|might|estimat\w*|if|whether|until|unless|deadline|predict\w*|not|never|yet|pending|waiting|still|to (?:be|get))\b|n['’]t\b|\?/i;

type Word = { kind: "decided" | "receipt" | "filed" | "milestone" | "weak"; index: number; end: number; text: string };

function wordsIn(label: string): Word[] {
  const out: Word[] = [];
  const take = (re: RegExp, kind: Word["kind"]) => {
    for (const r of label.matchAll(re)) out.push({ kind, index: r.index, end: r.index + r[0].length, text: r[0].toLowerCase() });
  };
  take(DECISION, "decided");
  take(RECEIPT, "receipt");
  take(FILED, "filed");
  take(MILESTONE, "milestone");
  take(WEAK, "weak");
  return out.sort((a, b) => a.index - b.index);
}

type Event = {
  form: string;
  kind: "decided" | "receipt" | "filed" | "notice";
  outcome: "approved" | "denied";
  day: number;
  inferredYear: boolean;
  numeric: boolean;
  segment: number;
  evidence: string;
};

const ANY_FORM = new RegExp(`${FORM.source}|${ALIASES.map(([re]) => re.source).join("|")}`, "gi");
function afterLastForm(text: string): string {
  const all = [...text.matchAll(ANY_FORM)];
  const last = all[all.length - 1];
  return last ? text.slice(last.index + last[0].length) : "";
}
function beforeFirstForm(text: string): string {
  const first = [...text.matchAll(ANY_FORM)][0];
  return first ? text.slice(0, first.index) : "";
}

/** What one date is about, from the words next to it (after it when the line leads with the date). */
function readLabel(label: string, dateFirst: boolean): { kind: Event["kind"]; outcome: Event["outcome"] } | null {
  const all = wordsIn(label);
  // Nearest word first. Vague words ("updated", "status") are looked past.
  const words = (dateFirst ? all : [...all].reverse()).filter((w) => w.kind !== "weak");
  let tried = 0;
  for (const word of words) {
    const gap = dateFirst ? word.index : label.length - word.end;
    if (gap > 90 || word.kind === "milestone") return null;
    const before = label.slice(Math.max(0, word.index - 60), word.index);
    const after = label.slice(word.end, word.end + 60);
    const subject = before.split(/\s+/).filter(Boolean).slice(-5).join(" ");
    const object = after.split(/\s+/).filter(Boolean).slice(0, 6).join(" ");
    if (word.kind === "decided") {
      // "approval notice" and "approval letter" date the mail, not the decision.
      if (/^(approval|denial)$/.test(word.text) && /^\s*(notice|letter)/i.test(after)) return null;
      // What was approved or denied: the words just before, unless they name a form.
      if (!formsIn(subject).length && NOT_THE_CASE.test(subject)) return null;
      if (OTHER_THING.test(subject)) return null;
      if (NOT_YET.test(dateFirst ? label.slice(0, word.end) : label.slice(Math.max(0, word.index - 40)))) return null;
      return { kind: "decided", outcome: /^den/.test(word.text) ? "denied" : "approved" };
    }
    // A received or filed date, unless what was received or filed is something else (an RFE
    // response, a premium upgrade, a lawsuit): then the next nearest word is tried once.
    const names = formsIn(`${subject} ${object}`).length > 0;
    const around = `${subject} ${object}`;
    const milestone = all.some((w) => w.kind === "milestone" && w.end > word.index - 40 && w.index < word.end + 40);
    // The words between a form's name and the verb say what was filed: "I-140 PP upgrade filed",
    // "submitted the RFE response for the I-485".
    const between = `${afterLastForm(subject)} ${beforeFirstForm(object)}`;
    const other =
      FOREIGN.test(around) ||
      /\b(approv\w+|deni\w+)\b/i.test(around) ||
      NOT_THE_FILING.test(between) ||
      (!names && (NOT_THE_FILING.test(around) || COMPANION.test(around) || milestone));
    const unsure = /\b(will|should|not|yet|if|to (?:be|get)|plan\w*|going to)\b|n['’]t\b/i.test(before.slice(-28));
    if (other || unsure) {
      if (++tried >= 2) return null;
      continue;
    }
    if (word.kind === "filed") return { kind: "filed", outcome: "approved" };
    // The day a receipt notice arrived is not the day USCIS received the case: used only when
    // the post gives no other date for it.
    const bare = /^(rec(?:ei|ie)ve[sd]|receipts?|accepted)$/.test(word.text);
    const notice = bare && (A_NOTICE.test(`${subject} ${object}`) || /^receipts$/.test(word.text) || /^\s*notices?\b/i.test(after));
    return { kind: notice ? "notice" : "receipt", outcome: "approved" };
  }
  return null;
}

/** Kinds of case per form (as in filing-category.ts) and the words that point to each. */
const KINDS: Record<string, [string, RegExp][]> = {
  "I-765": [
    ["c3c", /\bstem\b|\bc ?\(?3\)? ?\(?c\)?\b|\bc3c\b/],
    ["c3a", /\bpre-?completion\b|\bc3a\b/],
    ["c3b", /^(?![\s\S]*\bstem\b)(?![\s\S]*\bpre-?completion\b)[\s\S]*(\bopt\b|\bc3b\b|\bpost-?completion\b)/],
    ["c26", /\bh-?4 ?ead\b|\bc ?\(?26\)?\b/],
    ["a18", /\bl-?2\b/],
    ["c33", /\bdaca\b|\bc ?\(?33\)?\b/],
    ["tps", /\btps\b/],
    ["c8", /\basylum\b|\bc ?\(?8\)?\b/],
    ["c9", /\bi-?485\b|\baos\b|\badjustment of status\b|\bc ?\(?9\)?\b|\bc09\b/],
  ],
  "I-485": [
    ["i485-employment", /\beb-?[1-5][abc]?\b|\bniw\b|\bperm\b|\bi-?140\b|\bemployment[- ]based\b/],
    ["i485-asylum", /\basylee\b|\bgranted asylum\b|\basylum (was )?granted\b/],
    ["i485-refugee", /\brefugee\b/],
    ["i485-diversity", /\bdiversity visa\b|\bdv-?20\d{2}\b|\blottery\b/],
    ["i485-family", /\bmarriage\b|\bspouse\b|\bwife\b|\bhusband\b|\busc\b|\bi-?130\b|\bfamily[- ]based\b/],
  ],
  "I-130": [
    ["i130-family-lpr", /\bf2a\b|\b(green card holder|lpr|permanent resident) (spouse|husband|wife)\b/],
    ["i130-adult-child-lpr", /\bf2b\b/],
    ["i130-sibling-citizen", /\bf4\b|\bsibling\b/],
    ["i130-married-child-citizen", /\bf3\b/],
    ["i130-adult-child-citizen", /\bf1 (category|preference)\b/],
    ["i130-spouse-citizen", /^(?![\s\S]*\b(f2a|lpr|green card holder)\b)[\s\S]*(\bmarriage\b|\bspouse\b|\bwife\b|\bhusband\b|\bcr-?1\b|\bir-?1\b)/],
    ["i130-parent-citizen", /\bir-?5\b|\bfor (my|our) (mom|mother|dad|father|parents)\b/],
  ],
  "I-140": [
    ["i140-eb2niw", /\bniw\b|\bnational interest\b/],
    ["i140-eb1a", /\beb-?1a\b|\bextraordinary ability\b/],
    ["i140-eb1b", /\beb-?1b\b/],
    ["i140-eb1c", /\beb-?1c\b/],
    ["i140-eb3", /\beb-?3\b/],
    ["i140-eb2perm", /^(?![\s\S]*\bniw\b)[\s\S]*\beb-?2\b/],
  ],
  "I-129": [
    ["i129-h1b-transfer", /\bh-?1b?\b[\s\S]*\b(transfer|new employer)\b/],
    ["i129-h1b-extension", /\bh-?1b?\b[\s\S]*\bextension\b/],
    ["i129-h1b-amendment", /\bh-?1b?\b[\s\S]*\bamendment\b/],
    ["i129-h1b-cos", /\bh-?1b?\b[\s\S]*(\bcos\b|\bchange of status\b|\bf-?1\b|\bopt\b|\bcap\b)/],
    ["i129-l1", /\bl-?1[ab]?\b/],
    ["i129-o1", /\bo-?1\b/],
    ["i129-tn", /\btn (visa|status|petition)\b/],
    ["i129-e3", /\be-?3 (visa|status|petition)\b/],
  ],
  "I-539": [
    ["i539-h4", /^(?![\s\S]*\b(cos|change of status)\b)[\s\S]*\bh-?4\b/],
    ["i539-h4-cos", /\bh-?4\b[\s\S]*\b(cos|change of status)\b|\b(cos|change of status)\b[\s\S]*\bh-?4\b/],
    ["i539-l2", /^(?![\s\S]*\b(cos|change of status)\b)[\s\S]*\bl-?2\b/],
    ["i539-f1-j1", /\b(cos|change of status)\b[\s\S]*\b[fj]-?1\b|\b[fj]-?1\b[\s\S]*\b(cos|change of status)\b/],
    ["i539-visitor", /^(?![\s\S]*\b(cos|change of status)\b)[\s\S]*(\bb-?[12]\b|\bvisitor\b|\btourist\b)/],
    ["i539-b-cos", /\bb-?[12]\b[\s\S]*\b(cos|change of status)\b|\b(cos|change of status)\b[\s\S]*\bb-?[12]\b/],
  ],
  "I-131": [
    ["i131-reentry", /\bre-?entry permit\b/],
    ["i131-refugee", /\brefugee travel\b/],
    ["i131-advance-parole", /\badvance parole\b|\bcombo card\b|\bi-?485\b/],
  ],
  "N-400": [
    ["n400-military", /\bmilitary\b/],
    ["n400-3year", /\b3[- ]year\b|\bthree[- ]year\b/],
    ["n400-5year", /\b5[- ]year\b|\bfive[- ]year\b/],
  ],
  "I-751": [["i751-joint", /^(?![\s\S]*\b(waiver|divorce)\b)[\s\S]*(\bjoint\b|\bwith my (wife|husband|spouse)\b)/]],
  "I-821D": [
    ["i821d-renewal", /\brenewal\b/],
    ["i821d-initial", /\binitial\b|\bfirst[- ]time\b/],
  ],
  "I-129F": [
    ["i129f-k1", /^(?![\s\S]*\bk-?3\b)[\s\S]*(\bk-?1\b|\bfianc[eé]e?\b)/],
    ["i129f-k3", /\bk-?3\b/],
  ],
  "I-90": [
    ["i90-replacement", /\blost\b|\bstolen\b|\bdamaged\b|\breplace\w*\b/],
    ["i90-renewal", /\brenew\w*\b|\bexpir\w*\b/],
  ],
};

/** The site's kind of case for a form: only when exactly one kind fits the text, else unknown. */
function categoryFor(form: string, lower: string): string | null {
  const fits = (KINDS[form] ?? []).filter(([, re]) => re.test(lower)).map(([kind]) => kind);
  return fits.length === 1 ? fits[0] : null;
}

/**
 * Whether a kind of case can use premium processing at all: true, false, or null when that
 * depends on a kind the post doesn't give. Same rule the site uses for the premium card.
 */
export function premiumOffered(form: string, category: string | null): boolean | null {
  if (form === "I-129" || form === "I-140") return true;
  if (form === "I-765") return category === null ? null : ["c3a", "c3b", "c3c"].includes(category);
  if (form === "I-539") return category === null ? null : category === "i539-f1-j1";
  return false;
}

const USED_PREMIUM = /\b(premium processing|premium|pp|i-?907)\b/i;
const NO_PREMIUM =
  /\b(regular processing|normal processing|standard processing|non[- ]?premium|no premium|without premium|not premium|no pp|without pp|did ?n['o]t (?:use|opt|file|do|go|pay)[^.\n]{0,24}(?:premium|pp)|regular (?:filing|queue)|(?:premium processing|premium|pp)\s*(?:used|requested)?\s*[:=?–-]\s*(?:no|none|n\/a)(?![a-z])(?!\s+(?:rfe|rfie|noid|issues?|problems?|interview|biometrics?)\b))(?![a-z])/i;
/**
 * A premium request added after filing ("Upgraded to PP: April 17", "PP submitted: Aug 6",
 * "Converted to premium on 10/15"). The wait from the receipt date is then partly regular.
 */
const UPGRADE =
  /\b(?:upgrad\w*|convert\w*|switch\w*|changed (?:it |the case |my case )?to)\b[^.\n]{0,30}\b(?:premium|pp)\b|\b(?:premium processing|premium|pp|i-?907)\b[^.\n]{0,30}\b(?:upgrad\w*|requested|added|applied|submitted|accepted|received)\b|\b(?:added|requested|submitted|decided to pay for)\s+(?:the\s+)?(?:premium|pp|i-?907)\b/i;
/** A dated premium line in a timeline list: "PP date: Dec 5, 2025", "Sep 4: Premium processing". */
const PREMIUM_LABEL =
  /^[\s*•●·\\-]*(?:(?:date|filed|applied for|submitted)\s+)?(?:premium processing|premium|pp)(?:\s+(?:date|filed|applied|requested|submitted|started|upgrade))?\s*[:–-]\s*\S|^[\s*•●·\\-]*(?:[a-z]{3,9}\.? \d{1,2}(?:st|nd|rd|th)?(?:,? 20\d\d)?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s*[:–-]\s*(?:filed |requested |applied for )?(?:premium processing|premium|pp)\b/i;
/** Status lines about the premium clock are about the case, not when premium was asked for. */
const PREMIUM_CLOCK = /\bclock/i;
/** An upgrade the post doesn't date but says came later. */
const UPGRADE_LATER = /\b(?:later|afterwards?|after (?:a|some|several|\d+) (?:days?|weeks?|months?))\b/i;
/** An upgrade "at the time of filing" or filed together with the case is ordinary premium. */
const UPGRADE_AT_FILING = /\b(?:at|on|with)\s+(?:the\s+)?(?:time of\s+)?filing\b|\btogether\b|\bsame day\b/i;
/** Days after the receipt date within which a premium request still counts as premium. */
const UPGRADE_GRACE_DAYS = 14;

/**
 * Day number of the premium request in an upgrade line: the first date after the upgrade words
 * ("PP upgrade: 6/25/2026"), else the last one before them ("April 17: upgraded to PP"). A date
 * with no year is read as falling on or after `from` (give or take the grace days).
 */
function upgradeDayIn(line: string, from: number, dayFirst: boolean): number | null {
  const at = (UPGRADE.exec(line) ?? USED_PREMIUM.exec(line))?.index ?? 0;
  const fromYear = new Date(from * 86_400_000).getUTCFullYear();
  const dated = findDates(line, dayFirst)
    .map((f) => {
      let day: number | null;
      if (f.y !== null) day = dayNumber(f.y, f.m, f.d);
      else {
        const same = dayNumber(fromYear, f.m, f.d);
        day = same !== null && same >= from - UPGRADE_GRACE_DAYS ? same : dayNumber(fromYear + 1, f.m, f.d);
      }
      return { index: f.index, day };
    })
    .filter((f): f is { index: number; day: number } => f.day !== null)
    .sort((a, b) => a.index - b.index);
  const after = dated.find((f) => f.index >= at);
  return (after ?? dated[dated.length - 1])?.day ?? null;
}

/**
 * Premium processing as the post states it for this form: true, false, or null (not said).
 * A premium request added more than two weeks after the receipt date (or with no date, when the
 * post says it came later) makes it null: that wait is partly regular processing, so it fits
 * neither group.
 */
function premiumFor(
  form: string,
  category: string | null,
  segments: string[],
  onlyOffered: boolean,
  receivedDay: number | null = null,
  dayFirst = false,
): boolean | null {
  const offered = premiumOffered(form, category);
  if (offered === false) return false;
  // A statement counts for this form when its line names the form, or this is the only form in
  // the post that could use premium processing.
  const about = segments.filter((s) => (USED_PREMIUM.test(s) || NO_PREMIUM.test(s)) && (formsIn(s).includes(form) || (onlyOffered && !namedForms(s).length)));
  const late = about.some((s) => {
    if (NO_PREMIUM.test(s) || PREMIUM_CLOCK.test(s) || UPGRADE_AT_FILING.test(s)) return false;
    const line = s.trim();
    if (!UPGRADE.test(line) && !PREMIUM_LABEL.test(line)) return false;
    const asked = receivedDay === null ? null : upgradeDayIn(line, receivedDay, dayFirst);
    if (asked === null) return UPGRADE.test(line) && UPGRADE_LATER.test(line);
    return asked - receivedDay! > UPGRADE_GRACE_DAYS;
  });
  if (late) return null;
  const no = about.some((s) => NO_PREMIUM.test(s));
  const yes = about.some((s) => USED_PREMIUM.test(s.replace(new RegExp(NO_PREMIUM.source, "gi"), " ")));
  if (yes && !no) return true;
  if (no && !yes) return false;
  return null;
}

/** A field office the post names ("FO: Dallas", "Dallas field office"), as a code we know. */
function officeFor(text: string, offices: Office[]): string | null {
  const names = new Set<string>();
  for (const r of text.matchAll(/\b(?:FO|field office|local office)\b\s*(?:is|was|[:=–-])?\s*([A-Z][A-Za-z.' ]{2,28})/g)) names.add(r[1]);
  for (const r of text.matchAll(/\b([A-Z][A-Za-z.']+(?: [A-Z][A-Za-z.']+){0,2}),? (?:[A-Z]{2} )?(?:field office|FO)\b/g)) names.add(r[1]);
  const codes = new Set<string>();
  for (const raw of names) {
    const name = raw.trim().toLowerCase().replace(/\s+/g, " ");
    const hits = offices.filter((o) => {
      const n = o.name.toLowerCase();
      return name === n || name.startsWith(`${n} `) || name.startsWith(`${n},`);
    });
    if (hits.length === 1) codes.add(hits[0].code);
  }
  return codes.size === 1 ? [...codes][0] : null;
}

/** How long the post itself says the case took ("approved in 3.5 months", "after 260 days"), in days. */
function statedDurations(segments: string[]): number[] {
  const out: number[] = [];
  const unit = (n: number, u: string) => (/^d/i.test(u) ? n : /^w/i.test(u) ? n * 7 : /^m/i.test(u) ? n * 30.44 : n * 365.25);
  for (const s of segments) {
    if (!/\b(approv\w+|denied|denial|decision|processing time)\b/i.test(s)) continue;
    if (
      /\b(journey|priority date|pd|since (?:my |the )?(?:pd|priority)|total|card|interview|biometrics|rfe|expedit\w*|premium|pp|deadline|within \d+ (?:business|calendar))\b/i.test(
        s,
      )
    )
      continue;
    for (const r of s.matchAll(/\b(\d+(?:\.\d+)?)\s*(days?|weeks?|months?|years?)(?:\s*(?:,|and)?\s*(\d+)\s*(days?|weeks?|months?))?/gi)) {
      const days = unit(Number(r[1]), r[2]) + (r[3] ? unit(Number(r[3]), r[4]) : 0);
      if (days >= 1 && days <= 3650) out.push(days);
    }
  }
  return out;
}

const FIRST_DAY = dayNumber(2019, 0, 1)!;
const SENTENCE = new RegExp(
  `\\n+|\\s[•●▪◦]\\s|(?:^|\\s)\\|\\s|(?<=[.;!])(?<!\\b(?:jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec|approx|no|st)\\.)\\s+(?=[A-Z0-9*•-])`,
  "i",
);
const LEADS_WITH_DATE = /^(?:[\s\-–—*•●:#>|()[\]]|\b(?:on|in|as of|then|and|so|finally|around|approx\.?|date)\b)*$/i;

/**
 * The form a line belongs to when it names none: the one form in the title, else the one form
 * in the whole post; with no form number anywhere, the one short name in the title. "NIW" alone
 * is not enough when the post is about the green card step (biometrics, a field office, a card).
 */
function fallbackForm(title: string, text: string): string | null {
  const inTitle = namedForms(title);
  if (inTitle.length === 1) return inTitle[0];
  if (inTitle.length > 1) return null;
  const inText = namedForms(text);
  if (inText.length === 1) return inText[0];
  if (inText.length > 1) return null;
  let alias = aliasForms(title);
  // No short name in the title either: the one short name the whole post uses, never "NIW" alone.
  if (!alias.length) alias = aliasForms(text).length === 1 ? aliasForms(text).filter((f) => f !== "I-140") : [];
  if (alias.length !== 1) return null;
  if (alias[0] === "I-140" && /\b(biometrics?|card|field office|fo|interview\w*|greened|aos|ead)\b/i.test(text)) return null;
  return alias[0];
}

/** "485 approved" in a post that also writes "I-485", or "I-130 and 485": the number is the form. */
function nameBareForms(text: string): string {
  const numbers = "485|765|130|131|140|539|751|129f|129";
  const known = new Set([...text.matchAll(FORM)].map((m) => (m[1] ?? "").toLowerCase()));
  for (const r of text.matchAll(new RegExp(`\\bi[- ]?\\d{3}[a-z]?\\b[^.\\n]{0,30}?(?:\\band\\b|&|\\+|\\/|,)\\s*(${numbers})\\b`, "gi")))
    known.add(r[1].toLowerCase());
  if (!known.size) return text;
  return text.replace(new RegExp(`(?<![\\w$#.-])(${numbers})(?![\\w%-])(?!\\s*(?:days?|weeks?|months?|years?|dollars?|usd|k\\b))`, "gi"), (m, n: string) =>
    known.has(n.toLowerCase()) ? `I-${n}` : m,
  );
}

function clean(post: RawPost): string {
  return nameBareForms(cleanText(post));
}

function cleanText(post: RawPost): string {
  return `${post.title}\n${post.text}`
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\b[A-Z]{3}\d{10}\b/g, " ")
    .replace(/\\([*_#>\-()[\].])/g, "$1")
    .replace(/\*\*|__|`|~~/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\b1-(90|485|765|130|131|140|539|751|129f?)\b/g, "I-$1")
    .replace(/[\u200b\u00a0]/g, " ");
}

/** One reading of a post, with numeric dates taken month first or day first. */
function read(post: RawPost, dayFirst: boolean, offices: Office[]): Parsed {
  // The last moment the text could have been written: when it was posted, or last edited.
  const written = Math.max(post.created, post.editedAt ?? 0);
  const posted = dayOfTime(written * 1000);
  const postYear = new Date(post.created * 1000).getUTCFullYear();
  const text = clean(post);
  const lower = text.toLowerCase();
  const segments = text.split(SENTENCE).filter((s) => s && s.trim());
  const fallback = fallbackForm(clean({ ...post, text: "" }), text);
  const events: Event[] = [];
  let lastYear: number | null = null;
  let lastDay: number | null = null;
  let heading: string | null = null;

  segments.forEach((segment, si) => {
    const dates = findDates(segment, dayFirst);
    const segForms = formsIn(segment);
    if (!dates.length) {
      // A short line naming one form ("I-485 timeline:", "I-130") heads the lines under it.
      // Only a bare title: a line that says something happened ("I-140: approved") heads nothing,
      // and "NIW" alone could mean either the petition or the green card step.
      const line = segment.trim();
      const bare = !wordsIn(line).some((w) => w.kind !== "weak");
      const named = namedForms(line);
      const heads = named.length ? named : line.length <= 25 ? segForms.filter((f) => f !== "I-140") : [];
      if (bare && (line.length <= 40 || (line.length <= 70 && /[:：]$/.test(line))) && (heads.length || segForms.length))
        heading = heads.length === 1 ? heads[0] : null;
      return;
    }
    const dateFirst = LEADS_WITH_DATE.test(segment.slice(0, dates[0].index));
    dates.forEach((dt, i) => {
      const before = segment.slice(i ? dates[i - 1].end : 0, dt.index);
      const after = segment.slice(dt.end, i + 1 < dates.length ? dates[i + 1].index : undefined);
      // The words about this date: after it when the line leads with dates, else before it; and
      // when those say nothing, the other side ("on September 24th I saw my case was approved").
      const says = (l: string) => wordsIn(l).some((w) => w.kind !== "weak");
      const first = dateFirst || !before.trim() ? after : before;
      const useAfter = first === after || !says(before);
      const label = useAfter ? after : before;
      const leading = useAfter;
      const meaning = says(label);
      let y = dt.y;
      const inferredYear = y === null;
      if (y === null) {
        // No year written: the year of the dates around it, never later than the post.
        y = lastYear ?? postYear;
        let guess = dayNumber(y, dt.m, dt.d);
        if (guess !== null && lastDay !== null && guess < lastDay - 45) y += 1;
        guess = dayNumber(y, dt.m, dt.d);
        if (guess !== null && guess > posted + 1) y -= 1;
      }
      const day = dayNumber(y, dt.m, dt.d);
      if (day === null) return;
      if (!inferredYear) lastYear = y;
      if (!inferredYear || meaning) lastDay = day;
      const read = readLabel(label, leading);
      if (!read) return;
      // Which form the date belongs to: the form its own words name, then the line's, then the
      // heading above, then the only form the post is about.
      const near = formsIn(label);
      let forms: string[];
      if (near.length) forms = near;
      else if (segForms.length === 1) forms = segForms;
      else if (segForms.length > 1) forms = read.kind === "decided" ? [] : segForms;
      else if (OTHER_THING.test(label)) forms = [];
      else if (heading) forms = [heading];
      else if (read.kind === "decided") {
        // A decision that names no form belongs to the one form still waiting for one, when
        // there is exactly one; with several, to the form the post is about if it is waiting.
        const open = [...new Set(events.filter((e) => e.kind !== "decided").map((e) => e.form))].filter(
          (f) => !events.some((e) => e.form === f && e.kind === "decided"),
        );
        forms = open.length === 1 ? open : fallback && (open.includes(fallback) || !open.length) ? [fallback] : [];
      } else forms = fallback ? [fallback] : [];
      if (read.kind === "decided" && /\b(consulate|consular|embassy|stamping|dropbox)\b/i.test(label)) forms = [];
      for (const form of forms)
        events.push({
          form,
          kind: read.kind,
          outcome: read.outcome,
          day,
          inferredYear,
          numeric: dt.numeric,
          segment: si,
          evidence: segment.trim().slice(0, 160),
        });
    });
  });

  const offered = [...new Set(events.map((e) => e.form))].filter((f) => premiumOffered(f, null) !== false);
  const durations = statedDurations(segments);
  const office = offices.length ? officeFor(text, offices) : null;
  const timelines: Timeline[] = [];
  let pending = false;

  for (const form of new Set(events.map((e) => e.form))) {
    const mine = events.filter((e) => e.form === form);
    const cases = pairCases(mine);
    if (!cases.pairs.length) {
      if (mine.some((e) => e.kind !== "decided")) pending = true;
      continue;
    }
    cases.pairs.forEach(({ received, decided }, caseIndex) => {
      const days = decided.day - received.day;
      if (days < 1 || days > 3650 || received.day < FIRST_DAY || decided.day > posted + 1) return;
      const own = cases.pairs.length > 1 ? [segments[received.segment], segments[decided.segment]].join("\n").toLowerCase() : lower;
      const category = categoryFor(form, own);
      const premium = premiumFor(
        form,
        category,
        cases.pairs.length > 1 ? [segments[received.segment], segments[decided.segment]] : segments,
        offered.length === 1,
        received.day,
        dayFirst,
      );
      const review: ReviewReason[] = [];
      const notes: string[] = [];
      if (cases.unclear) review.push("multiple_cases");
      if (premium !== true && days < 14) review.push("short_timeline");
      if (cases.pairs.length === 1 && new Set(events.map((e) => e.form)).size === 1 && durations.length) {
        const close = durations.some((d) => Math.abs(d - days) <= Math.max(10, d * 0.12));
        if (close) notes.push("duration_confirmed");
        else review.push("duration_mismatch");
      }
      if (received.inferredYear || decided.inferredYear) notes.push("year_inferred");
      if (received.kind === "filed") notes.push("received_is_filing_date");
      if (received.kind === "notice") notes.push("received_is_notice_date");
      timelines.push({
        form,
        caseIndex,
        category,
        receivedOn: isoDay(received.day),
        decidedOn: isoDay(decided.day),
        days,
        outcome: decided.outcome,
        premium,
        office: ["N-400", "I-485", "I-130"].includes(form) ? office : null,
        review,
        notes,
        evidence: { received: received.evidence, decided: decided.evidence },
      });
    });
  }
  return { timelines, pending };
}

/**
 * Pair each case's received date with its first decision. One received date (a filing date and a
 * receipt date a few days apart are the same case, and the receipt date wins) gives one case.
 * Several give several cases only when the post lists them one after another (received,
 * decision, received, decision); otherwise the first is kept and marked unclear.
 */
function pairCases(events: Event[]): { pairs: { received: Event; decided: Event }[]; unclear: boolean } {
  const starts = events.filter((e) => e.kind !== "decided");
  const ends = events.filter((e) => e.kind === "decided");
  if (!starts.length || !ends.length) return { pairs: [], unclear: false };
  const firstAfter = (r: Event) => ends.filter((d) => d.day > r.day).sort((a, b) => a.day - b.day)[0];
  // The same case stated twice: prefer the receipt date over the filing date.
  const earliest = (list: Event[], kind: Event["kind"]) => list.filter((e) => e.kind === kind).sort((a, b) => a.day - b.day)[0];
  const best = (list: Event[]) => earliest(list, "receipt") ?? earliest(list, "filed") ?? earliest(list, "notice");
  const days = [...new Set(starts.map((e) => e.day))].sort((a, b) => a - b);
  const receipts = [...new Set(starts.filter((e) => e.kind === "receipt").map((e) => e.day))];
  const oneCase = days.length === 1 || (receipts.length <= 1 && days[days.length - 1] - days[0] <= 30);
  if (oneCase) {
    const received = best(starts);
    const decided = firstAfter(received);
    return { pairs: decided ? [{ received, decided }] : [], unclear: false };
  }
  // In the order written: received, decision, received, decision.
  const pairs: { received: Event; decided: Event }[] = [];
  let open: Event[] = [];
  let clean = true;
  const ordered = [...events].sort((a, b) => a.segment - b.segment);
  for (const e of ordered) {
    if (e.kind !== "decided") {
      if (open.length && Math.abs(e.day - open[0].day) > 30) clean = false;
      open.push(e);
    } else if (open.length) {
      const received = best(open);
      if (e.day > received.day) pairs.push({ received, decided: e });
      else clean = false;
      open = [];
    } else if (!pairs.some((p) => p.decided.day === e.day)) clean = false;
  }
  if (clean && pairs.length) return { pairs, unclear: false };
  const received = best(starts.filter((e) => e.day === days[0]));
  const decided = firstAfter(received);
  return { pairs: decided ? [{ received, decided }] : [], unclear: true };
}

const same = (a: Timeline, b: Timeline) => a.form === b.form && a.caseIndex === b.caseIndex && a.receivedOn === b.receivedOn && a.decidedOn === b.decidedOn;

/**
 * The timelines a post states. Numeric dates are read the way the post's own dates show
 * (13/02 can only be day first). When nothing shows the order and both readings give a valid but
 * different timeline, the U.S. reading is kept and marked "ambiguous_date" for review.
 */
export function parsePost(post: RawPost, offices: Office[] = []): Parsed {
  const order = numericOrder(clean(post));
  if (order === "dmy") return read(post, true, offices);
  const us = read(post, false, offices);
  if (order !== "unknown") return us;
  const other = read(post, true, offices);
  for (const t of us.timelines) {
    const alt = other.timelines.find((o) => o.form === t.form && o.caseIndex === t.caseIndex);
    if (alt && !same(alt, t)) t.review.push("ambiguous_date");
  }
  // Only the day-first reading works: the dates can't be U.S. order, so it is not a guess.
  for (const o of other.timelines) {
    if (!us.timelines.some((t) => t.form === o.form && t.caseIndex === o.caseIndex)) us.timelines.push({ ...o, notes: [...o.notes, "day_first_dates"] });
  }
  return { timelines: us.timelines, pending: us.pending || other.pending };
}

/** The same reading of text, dates and attributes, shared with the AI extractor's checks. */
export const reading = { findDates, numericOrder, clean, formsIn, categoryFor, premiumFor, officeFor, SENTENCE, FIRST_DAY, DECISION, NOT_THE_CASE };
