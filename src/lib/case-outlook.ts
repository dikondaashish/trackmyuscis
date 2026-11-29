/**
 * What a saved case can expect, worked out from its own USCIS history and the processing
 * times USCIS posts: when most cases like it are decided, whether it is past the date USCIS
 * takes questions about, the premium-processing deadline, and where it is in the usual steps.
 * Nothing here is a promise; every number is USCIS's own, applied to this case's dates.
 */
import type { CaseRow } from "@/lib/cases";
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

/** The day the premium-processing clock started (its latest start), or null when the case isn't premium. */
function premiumStart(c: Dated): number | null {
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
  for (let left = days; left > 0; ) {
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
};

/** Null when there is nothing to work out: no status yet, not found, or USCIS has finished with the case. */
export function caseOutlook(
  c: Dated & Pick<CaseRow, "form_type" | "filing_category" | "uscis_not_found">,
  asksPurpose: boolean,
  now = Date.now(),
): CaseOutlook | null {
  if (!c.current_status || c.uscis_not_found || caseFinished(c.current_status)) return null;
  const today = Math.floor(now / DAY) * DAY;
  const received = receivedOn(c);

  const code = (c.filing_category && PT_CATEGORY[c.filing_category]) || (c.form_type ? PT_WHOLE_FORM[c.form_type] : undefined);
  const category = code ? PT_LATEST.forms[c.form_type ?? ""]?.find((k) => k.code === code) : undefined;
  // A time that covers only part of a category (adoption cases, EB-4 and EB-5) isn't this case's time.
  const rows: PtOffice[] = (category?.offices ?? []).filter((o) => !isPartial(o));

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

  return {
    receivedOn: received,
    daysWaiting: received === null ? null : Math.max(0, Math.round((today - received) / DAY)),
    category: category?.name ?? null,
    offices,
    missing,
    late,
    premium:
      started !== null && days && due !== null
        ? { startedOn: started, days, due, daysLeft: due >= today ? businessDaysBetween(today, due) : -1 }
        : null,
  };
}

/**
 * Which of the form's usual steps the case has reached, as an index into its milestones, read
 * from the status and history wording. -1 when it can't be told.
 */
export function currentStep(milestones: string[], c: Dated): number {
  const find = (re: RegExp) => milestones.findIndex((m) => re.test(m));
  const status = c.current_status ?? "";
  if (!status) return -1;
  const texts = [status, ...history(c).map((h) => h.completedText)];
  const seen = (re: RegExp) => texts.some((t) => re.test(t));

  const reached = [0];
  if (seen(/biometric|fingerprint/i)) reached.push(find(/biometric/i));
  if (/review|processing|evidence/i.test(status)) reached.push(find(/review/i));
  if (seen(/interview/i)) reached.push(find(/interview/i));
  if (caseFinished(status)) {
    reached.push(find(/decision/i));
    if (/\b(card|document|certificate)\b/i.test(status)) reached.push(find(/produced|mailed/i));
  }
  return Math.max(...reached);
}
