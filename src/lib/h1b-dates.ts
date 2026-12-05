/**
 * Date rules for H-1B and H-4 tools in the dashboard. Worked out in the browser only.
 *
 * Sources, read for the blog posts that cover each topic (see their notes) and checked again:
 * - 60-day grace period: 8 CFR 214.1(l)(2): up to 60 consecutive days or until the end of the
 *   validity period (I-94), whichever is shorter, once per validity period; no work. USCIS (archived
 *   guidance) counts from the day after employment ends, usually the last paid day.
 *   Post: h1b-layoff-60-day-grace-period.
 * - 6-year limit: 8 CFR 214.2(h)(13)(iii)(A)–(E), read 2026-12-05 (LII copy): six years under H
 *   and/or L combined; time outside the U.S. exceeding 24 hours can be recaptured (the employer asks
 *   for it, with proof); one year abroad before a new six years; past six years in 1-year steps when
 *   a labor certification or I-140 was filed at least 365 days before the extension takes effect, or
 *   in up-to-3-year steps with an approved EB-1/2/3 petition and no visa available.
 *   Post: h1b-extension-6-year-limit.
 * - Cap-gap: USCIS cap-gap page (updated 01/17/2025): until April 1 of the fiscal year or the
 *   approved start date, whichever is earlier; filed while OPT is valid = keep working; filed in
 *   the 60-day grace period = status only. Post: h1b-cap-gap-opt.
 * - H-4 EAD: 8 CFR 214.2(h)(9)(iv): H-4 spouse of an H-1B worker with an approved I-140, or
 *   extended past six years under AC21 106(a)/(b); renewals up to 180 days before expiry, no
 *   automatic extension for renewals filed on or after October 30, 2025. Post: h4-ead-2026.
 */
import { addDays, addMonths, daysBetween } from "./opt-dates.ts";

export const H1B_CHECKED = "2026-12-05";

export const H1B_RULES = {
  graceDays: 60,
  /** Six years, in months, under H and L together. */
  maxMonths: 72,
  /** A labor certification or I-140 filed at least this many days before the extension starts. */
  ac21Days: 365,
  /** Up to this many days of work with the same employer while a timely extension is pending. */
  pendingWorkDays: 240,
  /** H-4 EAD (and other EAD) renewals can be filed this many days before the card expires. */
  eadRenewDays: 180,
  /** OPT's 60 days after it ends (the window to file a cap-gap petition and keep status). */
  optGraceDays: 60,
} as const;

/* ------------------------------------------------------------------ 60-day grace period */

export type Grace = {
  /** Day 1 of the grace period: the day after the job ended. */
  starts: string;
  /** The last day: 60 days after the job ended, or the I-94 date if that's earlier. */
  lastDay: string;
  /** The I-94 date cut the 60 days short. */
  cutByI94: boolean;
  /** How many days the grace period lasts. */
  length: number;
};

export function gracePeriod(jobEnded: string, i94End?: string): Grace {
  const sixty = addDays(jobEnded, H1B_RULES.graceDays);
  const cutByI94 = !!i94End && i94End < sixty;
  const lastDay = cutByI94 ? i94End! : sixty;
  return { starts: addDays(jobEnded, 1), lastDay, cutByI94, length: Math.max(0, daysBetween(jobEnded, lastDay)) };
}

/* ------------------------------------------------------------------ 6-year limit */

export type SixYears = {
  /** The last day of six years from the first day in H-1B status, before any changes. */
  plain: string;
  /** The last day after adding back days outside the U.S. and taking off L-1 time. */
  maxOut: string;
  /** For 1-year extensions past six years: file PERM or the I-140 on or before this day. */
  ac21FileBy: string;
};

/**
 * The end of six years in H-1B status. `daysOutside` are days outside the U.S. on trips of more than
 * 24 hours while in H-1B (they can be added back); `lDays` are days already used in L status.
 */
export function sixYearEnd(start: string, daysOutside = 0, lDays = 0): SixYears {
  const plain = addDays(addMonths(start, H1B_RULES.maxMonths), -1);
  const maxOut = addDays(plain, Math.max(0, daysOutside) - Math.max(0, lDays));
  // An extension past six years takes effect the day after the six years end.
  return { plain, maxOut, ac21FileBy: addDays(maxOut, 1 - H1B_RULES.ac21Days) };
}

/* ------------------------------------------------------------------ cap-gap */

/** The first day of the fiscal year a start date falls in is October 1; FY 2028 = Oct 2027 to Sep 2028. */
export function fiscalYear(iso: string): number {
  const [y, m] = iso.split("-").map(Number);
  return m >= 10 ? y + 1 : y;
}

export type CapGap =
  /** OPT runs until the H-1B starts: no gap to fill. */
  | { kind: "no-gap" }
  /** Not filed yet: the two deadlines that decide what the cap-gap gives. */
  | { kind: "deadlines"; workIfFiledBy: string; statusIfFiledBy: string; until: string }
  /** Filed while OPT was valid: work and status continue until `until`. */
  | { kind: "work"; until: string }
  /** Filed in the 60 days after OPT: status continues, but no work from `stopWork`. */
  | { kind: "status-only"; stopWork: string; until: string }
  /** Filed after the 60 days after OPT: the cap-gap doesn't apply. */
  | { kind: "too-late"; graceEnded: string };

/**
 * What the H-1B cap-gap gives an F-1 student on OPT or STEM OPT. `optEnd` is the last day on the
 * work permit, `h1bStart` the start date asked for (usually October 1), `filed` the day the petition
 * was filed, if it has been. The cap-gap runs until the start date or April 1 of that fiscal year,
 * whichever is earlier. It assumes a cap-subject change-of-status petition from a selected registration.
 */
export function capGap(optEnd: string, h1bStart: string, filed?: string): CapGap {
  if (h1bStart <= addDays(optEnd, 1)) return { kind: "no-gap" };
  const april = `${fiscalYear(h1bStart)}-04-01`;
  const until = h1bStart < april ? h1bStart : april;
  const graceEnd = addDays(optEnd, H1B_RULES.optGraceDays);
  if (!filed) return { kind: "deadlines", workIfFiledBy: optEnd, statusIfFiledBy: graceEnd, until };
  if (filed <= optEnd) return { kind: "work", until };
  if (filed <= graceEnd) return { kind: "status-only", stopWork: addDays(optEnd, 1), until };
  return { kind: "too-late", graceEnded: graceEnd };
}

/* ------------------------------------------------------------------ H-4 EAD */

export type H4Answers = {
  /** In H-4 status as the spouse (not the child) of an H-1B worker. */
  spouse: boolean | null;
  /** The H-1B spouse has an approved I-140. */
  i140Approved: boolean | null;
  /** The H-1B spouse was extended past six years under AC21 106(a)/(b) (PERM or I-140 filed 365+ days before). */
  ac21Extended: boolean | null;
};

/** "yes" / "no" once enough is answered, "unknown" while a needed answer is missing. */
export function h4EadEligible(a: H4Answers): "yes" | "no" | "unknown" {
  if (a.spouse === false) return "no";
  if (a.spouse === null) return "unknown";
  if (a.i140Approved || a.ac21Extended) return "yes";
  if (a.i140Approved === false && a.ac21Extended === false) return "no";
  return "unknown";
}

/** The first day an EAD renewal can be filed: 180 days before the card expires. */
export const eadRenewFrom = (expires: string) => addDays(expires, -H1B_RULES.eadRenewDays);
