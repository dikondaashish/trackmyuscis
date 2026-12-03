/**
 * Key dates for F-1 post-completion OPT and the 24-month STEM OPT extension, from 8 CFR 214.2(f)
 * as it reads after the November 16, 2026 court order that vacated the July 17, 2026 "fixed time
 * period of admission" rule (USCIS's Form I-765 page says it is using the earlier rules):
 *
 * - Filing: Form I-765 up to 90 days before the program end date and no later than 60 days after
 *   it, and within 30 days of the DSO's recommendation in SEVIS. (f)(11)(i)(B)(2)
 * - Start date: no later than 60 days after the program end date. Work starts on that date or the
 *   approval date, whichever is later. (f)(11)(i)(D)
 * - Length: 12 months, all finished within 14 months of completing study. (f)(10), (f)(10)(ii)(A)(3)
 * - Unemployment: no more than 90 days in all on OPT; 150 in all with STEM OPT. (f)(10)(ii)(E)
 * - STEM OPT: 24 months from the day after OPT ends. File up to 90 days before OPT ends, before it
 *   ends, and within 60 days of the DSO's recommendation; a timely filing keeps work going for up to
 *   180 days while USCIS decides. (f)(10)(ii)(C), (f)(11)(i)(C), (f)(11)(iii)(A), 274a.12(b)(6)(iv)
 * - STEM reporting: a validation report every 6 months; a self-evaluation on Form I-983 within 12
 *   months of the start and at the end. (f)(12)(ii)(B), (f)(10)(ii)(C)(9)
 * - After OPT or STEM OPT ends: 60 days to leave, change status or start a new program. (f)(5)(iv)
 *
 * Dates are "YYYY-MM-DD" strings and arithmetic is in whole UTC days, so every device agrees.
 */

/** When these rules were last checked against the regulation and USCIS. */
export const OPT_CHECKED = "2026-12-03";

export const OPT_RULES = {
  /** Form I-765 can be filed this many days before the program end date… */
  fileBefore: 90,
  /** …and no later than this many days after it. */
  fileAfter: 60,
  /** It must also reach USCIS within this many days of the DSO's recommendation. */
  dsoDays: 30,
  /** The latest OPT start date, in days after the program end date. */
  startWithin: 60,
  months: 12,
  /** All post-completion OPT must be finished within this many months of completing study. */
  finishWithinMonths: 14,
  unemployment: 90,
  stemMonths: 24,
  stemFileBefore: 90,
  stemDsoDays: 60,
  /** A STEM OPT application filed on time keeps work going this many days past the OPT end date. */
  stemPendingDays: 180,
  /** Unemployment allowed across OPT and STEM OPT together. */
  stemUnemployment: 150,
  /** Days after OPT or STEM OPT ends to leave, change status or start a new program. */
  departDays: 60,
  /** STEM validation reports are due every this many months. */
  reportEveryMonths: 6,
} as const;

const DAY_MS = 86_400_000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export const isDate = (s: string) => ISO.test(s) && s >= "1900-01-01" && s <= "2199-12-31";

/** Whole days since 1970-01-01 (UTC). */
export function dayNumber(iso: string): number {
  const [, y, m, d] = ISO.exec(iso)!;
  return Date.UTC(Number(y), Number(m) - 1, Number(d)) / DAY_MS;
}

const fromDayNumber = (n: number) => new Date(n * DAY_MS).toISOString().slice(0, 10);

export const addDays = (iso: string, days: number) => fromDayNumber(dayNumber(iso) + days);

export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);

/** The same day `months` later; a day the month doesn't have becomes its last day (Jan 31 → Feb 28). */
export function addMonths(iso: string, months: number): string {
  const [, y, m, d] = ISO.exec(iso)!;
  const index = Number(y) * 12 + Number(m) - 1 + months;
  const year = Math.floor(index / 12);
  const month = index % 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return fromDayNumber(Date.UTC(year, month, Math.min(Number(d), last)) / DAY_MS);
}

/** The last day of a period of `months` that starts on `start` (June 1 + 12 months → May 31). */
export const periodEnd = (start: string, months: number) => addMonths(addDays(start, -1), months);

export type OptPlan = {
  programEnd: string;
  /** Form I-765 for OPT: the first and last days it can be filed. */
  fileOpens: string;
  fileCloses: string;
  /** The range of start dates you can ask for. */
  startEarliest: string;
  startLatest: string;
  /** The start date this plan uses: the one entered, or the earliest allowed. */
  start: string;
  /** The entered start date is outside the allowed range. */
  startOutside: boolean;
  /** OPT's last day: 12 months from the start, never past the 14-month limit. */
  optEnd: string;
  /** The last day post-completion OPT can run: 14 months after the program end date. */
  finishBy: string;
  /** The 90th day of unemployment if you have no job from the first day of OPT. */
  unemployedLast: string;
  /** The end of the 60 days after OPT, if you don't go on to STEM OPT or another status. */
  departBy: string;
  stem: StemPlan;
};

export type StemPlan = {
  fileOpens: string;
  /** File before OPT ends: the last day is OPT's last day. */
  fileBy: string;
  start: string;
  end: string;
  /** How long work can continue past the OPT end date while a timely STEM application is pending. */
  pendingUntil: string;
  /** Validation reports to the DSO, every 6 months from the STEM start. */
  reports: string[];
  /** Form I-983 self-evaluation due 12 months after the STEM start (the final one is at the end). */
  evaluation: string;
  departBy: string;
};

/** Every key OPT and STEM OPT date from the program end date and (optionally) the start date. */
export function optPlan(programEnd: string, requestedStart?: string): OptPlan {
  const r = OPT_RULES;
  const startEarliest = addDays(programEnd, 1);
  const startLatest = addDays(programEnd, r.startWithin);
  const entered = requestedStart && isDate(requestedStart) ? requestedStart : null;
  const start = entered ?? startEarliest;
  const finishBy = addMonths(programEnd, r.finishWithinMonths);
  const twelve = periodEnd(start, r.months);
  const optEnd = twelve < finishBy ? twelve : finishBy;

  const stemStart = addDays(optEnd, 1);
  const stemEnd = periodEnd(stemStart, r.stemMonths);
  const reports = [1, 2, 3].map((k) => addMonths(stemStart, r.reportEveryMonths * k));

  return {
    programEnd,
    fileOpens: addDays(programEnd, -r.fileBefore),
    fileCloses: addDays(programEnd, r.fileAfter),
    startEarliest,
    startLatest,
    start,
    startOutside: entered !== null && (entered < startEarliest || entered > startLatest),
    optEnd,
    finishBy,
    unemployedLast: addDays(start, r.unemployment - 1),
    departBy: addDays(optEnd, r.departDays),
    stem: {
      fileOpens: addDays(optEnd, -r.stemFileBefore),
      fileBy: optEnd,
      start: stemStart,
      end: stemEnd,
      pendingUntil: addDays(optEnd, r.stemPendingDays),
      reports,
      evaluation: addMonths(stemStart, 12),
      departBy: addDays(stemEnd, r.departDays),
    },
  };
}

/** Where `today` falls against a window: not open yet, open, or past. */
export function windowState(today: string, opens: string, closes: string) {
  if (today < opens) return { state: "before" as const, days: daysBetween(today, opens) };
  if (today <= closes) return { state: "open" as const, days: daysBetween(today, closes) };
  return { state: "after" as const, days: daysBetween(closes, today) };
}
