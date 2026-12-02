/**
 * What a saved case can expect, worked out from its own USCIS history and the processing
 * times USCIS posts: when most cases like it are decided, whether it is past the date USCIS
 * takes questions about, the premium-processing deadline, and where it is in the usual steps.
 * Nothing here is a promise; every number is USCIS's own, applied to this case's dates.
 */
import type { CaseRow } from "@/lib/cases";
import { FORM_PURPOSES } from "@/lib/filing-category";
import type { EngineCohort } from "@/lib/case-engine/client";
import { caseFinished } from "@/lib/case-finished";
import { PT_LATEST, formatTime, inMonths, isPartial, officeName, type PtOffice } from "@/lib/processing-times";

/** Our "what is this case for" answers, matched to USCIS's processing-time categories. Unlisted answers have no separate time. */
const PT_CATEGORY: Record<string, string> = {
  // I-765
  c3a: "147-C3",
  c3b: "147-C3",
  c3c: "147-C3",
  c9: "147-C9",
  c8: "147-C8I",
  "c8-renewal": "147-C8",
  a5: "147-A5",
  a3: "147-A3",
  a18: "147-A18",
  c11: "147-C11",
  c10: "147-C10",
  c18: "147-C18",
  // I-140
  "i140-eb1a": "136A-E11",
  "i140-eb1b": "136A-E12",
  "i140-eb1c": "136A-E13",
  "i140-eb2perm": "136A-E21",
  "i140-eb2niw": "136A-NIW",
  "i140-eb3": "136A-E31",
  "i140-ew3": "136A-EW3",
  "i140-nurse": "136A-NUR",
  // I-129
  "i129-h1b-new": "137-H1B1",
  "i129-h1b-cos": "137-H1B2",
  "i129-h1b-extension": "137-H1B3",
  "i129-l1": "137-L",
  "i129-o1": "137-O",
  "i129-e": "137-E",
  "i129-e3": "137-E3",
  "i129-tn": "137-TN",
  "i129-h2b": "137-H2B",
  "i129-h3": "137-H3",
  "i129-p": "137-P",
  "i129-q": "137-Q",
  "i129-r": "137-R",
  // I-485
  "i485-family": "131A-FAM",
  "i485-employment": "131A",
  "i485-asylum": "131B",
  "i485-refugee": "131C",
  "i485-t-visa": "131T",
  "i485-u-visa": "131U",
  // I-130
  "i130-spouse-citizen": "134A-IR",
  "i130-parent-citizen": "134A-IR",
  "i130-child-citizen": "134A-IR",
  "i130-adult-child-citizen": "134B-F11",
  "i130-married-child-citizen": "134B-F31",
  "i130-sibling-citizen": "134B-F41",
  "i130-family-lpr": "134A-F21",
  "i130-adult-child-lpr": "134B-F24",
  // I-131
  "i131-advance-parole": "141B-OTH",
  "i131-reentry": "141A-RT",
  "i131-refugee": "141A-RT",
  // I-90
  "i90-renewal": "140B",
  "i90-replacement": "140A",
  "i90-never-received": "140A",
};

/** Forms with one USCIS time whatever the answer. */
const PT_WHOLE_FORM: Record<string, string> = { "I-751": "148A", "N-400": "160A" };

/**
 * Business days USCIS has to act on a premium-processing case, by form. For Form I-140 it is
 * longer for multinational managers (E13) and national interest waivers.
 */
function premiumDays(form: string | null, category: string | null): number | null {
  if (form === "I-129") return 15;
  if (form === "I-140") return category === "i140-eb1c" || category === "i140-eb2niw" ? 45 : 15;
  if (form === "I-765" || form === "I-539") return 30;
  return null;
}

const DAY = 86_400_000;

/** Names for the posted-time rows that several kinds of case share, as they read in "decided … cases". */
const SHARED_ROW: Record<string, string> = {
  "134A-IR": "immediate relative petition",
  "141A-RT": "reentry permit and refugee travel document",
  "140A": "replacement green card",
};

export type KindGroup = { kinds: string[]; name: string; why: string };

/**
 * The kinds of case USCIS itself handles on one clock with this one, for when there are too few
 * decided cases of the exact kind to chart. On regular processing: the kinds USCIS posts a single
 * processing time for. On premium processing: every kind of the same form with the same deadline.
 * Null when the kind stands alone, so nothing is ever pooled just because it shares a form.
 */
export function kindGroup(form: string | null, category: string | null, premium: boolean): KindGroup | null {
  if (!form || !category) return null;
  if (premium) {
    const days = premiumDays(form, category);
    if (!days || (form !== "I-129" && form !== "I-140")) return null;
    const kinds = (FORM_PURPOSES[form]?.options ?? []).map((o) => o.value).filter((k) => premiumDays(form, k) === days);
    if (!kinds.includes(category)) kinds.push(category);
    return kinds.length > 1
      ? { kinds, name: `Form ${form}`, why: `on premium processing they all have the same ${days}-business-day deadline` }
      : null;
  }
  const row = PT_CATEGORY[category];
  const name = row ? SHARED_ROW[row] : undefined;
  if (!row || !name) return null;
  const kinds = Object.keys(PT_CATEGORY).filter((k) => PT_CATEGORY[k] === row);
  return kinds.length > 1 ? { kinds, name, why: "USCIS posts one processing time for all of them" } : null;
}

/** Kinds of case with enough real, tracked cases to say how long they take. */
const REAL_KIND: Record<string, { key: string; name: string }> = {
  c3b: { key: "initial_opt", name: "OPT work permit" },
  c3c: { key: "stem_extension", name: "STEM OPT work permit" },
};

/** Fewer cases than this still waiting at a point, and we don't read anything from it. */
const MIN_WAITING = 15;

/**
 * For a case that has waited `waited` days: how many more days until half, and until 9 in 10,
 * of the cases that had also waited that long were approved. Null where too few cases back it.
 */
export function remainingDays(
  points: number[][],
  waited: number,
): { half: number | null; most: number | null; through: number; approved: number; switched: number; cases: number } | null {
  const start = points.filter((p) => p[0] <= waited).at(-1);
  if (!start || start[2] < MIN_WAITING) return null;
  let waiting = 1;
  let approved = 0;
  let switched = 0;
  let through = 0;
  let half: number | null = null;
  let most: number | null = null;
  for (const [day, atRisk, riskAfter, approvals, other] of points) {
    if (day <= waited) continue;
    if (atRisk < MIN_WAITING) break;
    approved += (waiting * approvals) / atRisk;
    switched += (waiting * other) / atRisk;
    waiting *= 1 - (approvals + other) / atRisk;
    through = day - waited;
    if (half === null && approved >= 0.5) half = through;
    if (most === null && approved >= 0.9) most = through;
    if (most !== null || riskAfter < MIN_WAITING) break;
  }
  return { half, most, through, approved, switched, cases: start[2] };
}

/**
 * The same estimate for the kinds of case the engine doesn't chart, from decided cases like this
 * one: of those that took longer than this case has waited, when half and 9 in 10 were approved.
 * Days count from the day USCIS received each case. Null where too few cases back it.
 */
export function decidedEstimate(cohort: { points: number[][] }, name: string, received: number, now: number): CaseOutlook["real"] {
  const waited = Math.max(0, Math.round((now - received) / DAY));
  const left = remainingDays(cohort.points, waited);
  if (!left || left.half === null) return null;
  const end = left.most ?? left.half;
  return {
    name,
    cases: left.cases,
    premium: false,
    decided: true,
    half: now + left.half * DAY,
    soFar: null,
    most: left.most === null ? null : now + left.most * DAY,
    elapsed: waited / (waited + end),
  };
}

/** USCIS history dates come as "YYYY-MM-DD", ISO timestamps or "MM-DD-YYYY ...". */
function readDate(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const us = /^(\d{2})-(\d{2})-(\d{4})/.exec(value.trim());
  if (us) return Date.UTC(Number(us[3]), Number(us[1]) - 1, Number(us[2]));
  const t = Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

type Dated = Pick<CaseRow, "status_history" | "status_description" | "current_status">;

const history = (c: Dated) => (Array.isArray(c.status_history) ? c.status_history : []).filter((h) => h && typeof h.completedText === "string");

/** The day USCIS received the case: from its history, else from the sentence under the current status. */
export function receivedOn(c: Dated): number | null {
  const dates = history(c)
    .filter((h) => /\bwe received your (form|case)\b|\bcase was received\b/i.test(h.completedText))
    .map((h) => readDate(h.date))
    .filter((t): t is number => t !== null);
  if (dates.length) return Math.min(...dates);
  const said = /\bOn ([A-Z][a-z]+ \d{1,2}, \d{4}), we received your\b/.exec(c.status_description ?? "");
  const t = said ? Date.parse(`${said[1]} UTC`) : NaN;
  return Number.isFinite(t) ? t : null;
}

/** A history line where USCIS approved or denied the case itself (not a fee waiver, expedite or premium request). */
const DECISION = /\b(approved|denied)\b/i;
const NOT_A_DECISION = /\b(expedite|fee waiver|premium[- ]processing|reopen\w*|recommended|reschedul\w*)\b/i;

/** The day USCIS approved or denied the case, from its history (the earliest such line), or null. */
/**
 * The first decision on a case: the earliest history line saying it was approved or denied
 * (not an expedite, fee waiver, premium upgrade, reopening or recommendation), with which it was.
 */
export function firstDecision(c: Dated): { on: number; outcome: "approved" | "denied" } | null {
  const lines = history(c)
    .filter((h) => DECISION.test(h.completedText) && !NOT_A_DECISION.test(h.completedText))
    .map((h) => ({ on: readDate(h.date), outcome: /\bdenied\b/i.test(h.completedText) ? ("denied" as const) : ("approved" as const) }))
    .filter((d): d is { on: number; outcome: "approved" | "denied" } => d.on !== null)
    .sort((x, y) => x.on - y.on);
  return lines[0] ?? null;
}
export function premiumStart(c: Dated): number | null {
  const dates = history(c)
    .filter((h) => /premium[- ]processing/i.test(h.completedText))
    .map((h) => readDate(h.date))
    .filter((t): t is number => t !== null);
  if (dates.length) return Math.max(...dates);
  const said = /premium[- ]processing clock started on ([A-Z][a-z]+ \d{1,2}, \d{4})/i.exec(c.status_description ?? "");
  const t = said ? Date.parse(`${said[1]} UTC`) : NaN;
  return Number.isFinite(t) ? t : null;
}

/** Counts weekdays forward. Federal holidays are not skipped, so the real date can be a day or two later. */
function addBusinessDays(from: number, days: number) {
  let t = from;
  for (let left = days; left > 0;) {
    t += DAY;
    const weekday = new Date(t).getUTCDay();
    if (weekday !== 0 && weekday !== 6) left--;
  }
  return t;
}

function businessDaysBetween(from: number, to: number) {
  let n = 0;
  for (let t = from + DAY; t <= to; t += DAY) {
    const weekday = new Date(t).getUTCDay();
    if (weekday !== 0 && weekday !== 6) n++;
  }
  return n;
}

export type OutlookOffice = {
  office: string;
  /** "5 months". */
  time: string;
  /** Received date plus the time: 8 in 10 cases are decided by then. */
  by: number;
  /** Share of that time already gone, 0 to 1 and beyond. */
  elapsed: number;
  /** USCIS takes questions about cases received before this day. */
  inquiry: number | null;
};

export type CaseOutlook = {
  receivedOn: number | null;
  daysWaiting: number | null;
  /** USCIS's name for the category the time belongs to. */
  category: string | null;
  /** One line per office that handles the category (at most three). */
  offices: OutlookOffice[];
  /** Why there is no estimate: nothing to say yet, or the person has to tell us more. */
  missing: "received" | "purpose" | "office" | "none" | null;
  /** Past the date USCIS takes questions about, at every office listed. Null when unknown or mixed. */
  late: boolean | null;
  premium: { startedOn: number; days: number; due: number; daysLeft: number } | null;
  /** From real tracked cases of the same kind that had waited as long as this one. */
  real: {
    /** "OPT work permit". */
    name: string;
    /** Cases behind the numbers. */
    cases: number;
    /** Counted from the day premium processing started, not the received date. */
    premium: boolean;
    /** Made from decided cases only (tracked here or shared publicly): nobody still waiting is counted. */
    decided?: boolean;
    /** Half of them were approved by this day; null when too few cases have waited longer to say. */
    half: number | null;
    /** Without a date: what happened to them over the next `days` days, as shares from 0 to 1. */
    soFar: { days: number; waiting: number; approved: number; switched: number } | null;
    /** 9 in 10 were approved by this day; null when the data doesn't reach that far. */
    most: number | null;
    /** Share of the wait to `most` (or `half`) already gone, 0 to 1. */
    elapsed: number;
  } | null;
};

/** Null when there is nothing to work out: no status yet, not found, or USCIS has finished with the case. */
export function caseOutlook(
  c: Dated & Pick<CaseRow, "form_type" | "filing_category" | "uscis_not_found"> & { field_office?: string | null },
  asksPurpose: boolean,
  timing: Record<string, EngineCohort> | null = null,
  now = Date.now(),
): CaseOutlook | null {
  if (!c.current_status || c.uscis_not_found || caseFinished(c.current_status)) return null;
  const today = Math.floor(now / DAY) * DAY;
  const received = receivedOn(c);

  const code = (c.filing_category && PT_CATEGORY[c.filing_category]) || (c.form_type ? PT_WHOLE_FORM[c.form_type] : undefined);
  const category = code ? PT_LATEST.forms[c.form_type ?? ""]?.find((k) => k.code === code) : undefined;
  // A time that covers only part of a category (adoption cases, EB-4 and EB-5) isn't this case's time.
  let rows: PtOffice[] = (category?.offices ?? []).filter((o) => !isPartial(o));
  // When the time differs by field office, the one the owner picked.
  const mine = rows.length > 3 && c.field_office ? rows.filter((o) => o.code === c.field_office) : null;
  if (mine?.length) rows = mine;

  let missing: CaseOutlook["missing"] = null;
  if (received === null) missing = "received";
  else if (!category) missing = asksPurpose && !c.filing_category ? "purpose" : "none";
  else if (rows.length > 3) missing = "office";
  else if (!rows.length) missing = "none";

  const offices: OutlookOffice[] =
    missing || received === null
      ? []
      : rows.map((o) => {
          const span = inMonths(o) * 30.44 * DAY;
          return {
            office: officeName(o.name),
            time: formatTime(o),
            by: received + Math.round(span / DAY) * DAY,
            elapsed: (today - received) / span,
            inquiry: readDate(o.inquiry),
          };
        });

  const inquiries = offices.map((o) => o.inquiry);
  let late: boolean | null = null;
  if (received !== null && inquiries.length && inquiries.every((d): d is number => d !== null)) {
    if (inquiries.every((d) => received < d)) late = true;
    else if (inquiries.every((d) => received >= d)) late = false;
  }

  const started = premiumStart(c);
  const days = premiumDays(c.form_type, c.filing_category);
  const due = started !== null && days ? addBusinessDays(started, days) : null;

  const premium =
    started !== null && days && due !== null ? { startedOn: started, days, due, daysLeft: due >= today ? businessDaysBetween(today, due) : -1 } : null;

  // Real cases: the same kind, on the same clock (from the premium start once there is one).
  let real: CaseOutlook["real"] = null;
  const kind = c.form_type === "I-765" && c.filing_category ? REAL_KIND[c.filing_category] : undefined;
  const from = premium ? premium.startedOn : received;
  const cohort = kind && timing?.[`${kind.key}:${premium ? "premium" : "regular_unconfirmed"}`];
  if (kind && cohort && from !== null && Array.isArray(cohort.points)) {
    const waited = Math.max(0, Math.round((today - from) / DAY));
    const left = remainingDays(cohort.points, waited);
    if (left && left.half !== null) {
      const end = left.most ?? left.half;
      real = {
        name: kind.name,
        cases: cohort.size,
        premium: premium !== null,
        half: today + left.half * DAY,
        soFar: null,
        most: left.most === null ? null : today + left.most * DAY,
        elapsed: waited / (waited + end),
      };
    } else if (left && left.through >= 14) {
      // Too few older cases for a date. Say what did happen to the ones that had waited this long.
      real = {
        name: kind.name,
        cases: cohort.size,
        premium: premium !== null,
        half: null,
        soFar: { days: left.through, waiting: left.cases, approved: left.approved, switched: left.switched },
        most: null,
        elapsed: 0,
      };
    }
  }

  return {
    receivedOn: received,
    daysWaiting: received === null ? null : Math.max(0, Math.round((today - received) / DAY)),
    category: category?.name ?? null,
    offices,
    missing,
    late,
    premium,
    real,
  };
}

/**
 * Which of the form's usual steps the case has reached, as an index into its milestones, read
 * from the status and history wording. -1 when it can't be told. Once biometrics are done (USCIS
 * says so, or the owner confirmed the day they went), the case is at the step after them.
 */
export function currentStep(milestones: string[], c: Dated, biometricsDone: string | null = null): number {
  const find = (re: RegExp) => milestones.findIndex((m) => re.test(m));
  const status = c.current_status ?? "";
  if (!status) return -1;
  const texts = [status, ...history(c).map((h) => h.completedText)];
  const seen = (re: RegExp) => texts.some((t) => re.test(t));

  const reached = [0];
  const biometrics = find(/biometric/i);
  if (seen(/biometric|fingerprint/i)) reached.push(biometrics);
  if (biometrics >= 0 && (biometricsDone || seen(/fingerprints? (?:were|was) taken|biometrics?\b.*\b(?:completed|taken)/i)))
    reached.push(Math.min(biometrics + 1, milestones.length - 1));
  if (/review|processing|evidence/i.test(status)) reached.push(find(/review/i));
  if (seen(/interview/i)) reached.push(find(/interview/i));
  if (caseFinished(status)) {
    reached.push(find(/decision/i));
    if (/\b(card|document|certificate)\b/i.test(status)) reached.push(find(/produced|mailed/i));
  }
  return Math.max(...reached);
}
