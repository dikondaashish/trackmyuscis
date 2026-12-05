/**
 * Date rules for the dashboard's status tools. Worked out in the browser only.
 *
 * Sources (read for the blog posts named, and checked again 2026-12-05):
 * - OPT unemployment: 8 CFR 214.2(f)(10)(ii)(E) and the SEVIS unemployment counter article: 90 days in
 *   total on post-completion OPT, 150 in total with the STEM extension; counted from the OPT start
 *   date, every day with no employer reported. Post: opt-unemployment-90-days.
 * - EAD renewal: uscis.gov/i-765 (reviewed 12/01/2026): "up to 180 days before your current EAD
 *   expires". Advance parole: uscis.gov/i-131 (reviewed 12/01/2026) sets no earliest renewal date for
 *   someone with a pending I-485. Processing times come from the saved USCIS snapshot.
 * - I-751: uscis.gov/i-751 (reviewed 06/16/2026): file "during the 90-day period immediately before
 *   your conditional residence expires". Neither USCIS page states how long the receipt extends the
 *   card, so we don't. Post: i-751-status-check.
 * - I-90: file when the card has expired or will expire within six months; the receipt notice with
 *   the card extends proof of status 36 months (USCIS alert, Sept. 10, 2024). Post: green-card-renewal-i-90.
 * - L-1: 8 CFR 214.2(l)(12)(i), (l)(15)(ii) (LII copy): 7 years managerial or executive (L-1A), 5
 *   years specialized knowledge (L-1B), counting time under L and/or H.
 * - CSPA: USCIS CSPA page (reviewed 11/14/2025) and Policy Manual Vol. 7, Part A, Ch. 7: CSPA age =
 *   age when a visa becomes available minus the days the petition was pending (filing to approval);
 *   a visa is available on the later of approval and the first day of the month the Final Action
 *   Date is current (for applications filed on or after August 15, 2025); seek the green card within
 *   1 year; immediate relatives' age is frozen when the I-130 is filed; stay unmarried.
 */
import { addDays, addMonths, daysBetween } from "./opt-dates.ts";

/* ------------------------------------------------------------------ OPT unemployment */

export const UNEMPLOYMENT_LIMIT = { opt: 90, stem: 150 } as const;

/** A job as typed: start and (if it ended) end, both YYYY-MM-DD. */
export type Job = { start: string; end: string | null };

export type Unemployment = {
  /** Days with no job from the OPT start date to `asOf`, both counted. */
  used: number;
  limit: number;
  left: number;
  /** Working on `asOf`: the count is paused. */
  working: boolean;
  /** If they stay without a job from `asOf`, the day the count reaches the limit; null while working. */
  limitDay: string | null;
};

/**
 * Days without a job since the OPT start date, as SEVIS counts them: every day (weekends too) that
 * no job covers, from `optStart` through `asOf`. Jobs that started before OPT only count from its start.
 */
export function unemployment(optStart: string, asOf: string, jobs: Job[], stem: boolean): Unemployment {
  const limit = stem ? UNEMPLOYMENT_LIMIT.stem : UNEMPLOYMENT_LIMIT.opt;
  if (asOf < optStart)
    return {
      used: 0,
      limit,
      left: limit,
      working: false,
      limitDay: addDays(optStart, limit - 1),
    };
  // Merge the job ranges that touch [optStart, asOf] and count the days they cover.
  const ranges = jobs
    .filter((j) => j.start && j.start <= asOf && (!j.end || j.end >= optStart) && (!j.end || j.end >= j.start))
    .map((j) => [j.start < optStart ? optStart : j.start, !j.end || j.end > asOf ? asOf : j.end] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
  let covered = 0;
  let cursor: string | null = null; // the last day already counted as covered
  for (const [s, e] of ranges) {
    const from = cursor && s <= cursor ? addDays(cursor, 1) : s;
    if (from <= e) covered += daysBetween(from, e) + 1;
    if (!cursor || e > cursor) cursor = e;
  }
  const total = daysBetween(optStart, asOf) + 1;
  const used = Math.max(0, total - covered);
  const left = Math.max(0, limit - used);
  const working = jobs.some((j) => j.start && j.start <= asOf && (!j.end || j.end >= asOf));
  return {
    used,
    limit,
    left,
    working,
    limitDay: working || left === 0 ? null : addDays(asOf, left),
  };
}

/* ------------------------------------------------------------------ EAD and advance parole */

/** The first day an EAD renewal can be filed: 180 days before the card expires. */
export const eadRenewFrom = (expires: string) => addDays(expires, -180);

/** The day to file so a decision taking `months` lands before `expires` (no earlier limit applies). */
export const fileByForDecision = (expires: string, months: number) => addMonths(expires, -Math.ceil(months));

/** When a decision would come if filed on `filed` and it takes `months`. */
export const decisionAround = (filed: string, months: number) => addDays(filed, Math.round(months * 30.44));

/* ------------------------------------------------------------------ I-751 and I-90 */

/** I-751: the 90 days immediately before a 2-year green card expires. */
export const i751Window = (expires: string) => ({
  opens: addDays(expires, -90),
  closes: expires,
});

/** I-90: renew once the card is within 6 months of expiring (or has expired). */
export const i90From = (expires: string) => addMonths(expires, -6);

/** Proof of status an I-90 receipt notice gives with the expired card: 36 months from the card's expiry. */
export const I90_RECEIPT_MONTHS = 36;

/* ------------------------------------------------------------------ L-1 */

export const L1_YEARS = { a: 7, b: 5 } as const;

/** The last day of L-1 time: 7 years (L-1A) or 5 (L-1B) from the start, less days already used in H status. */
export function l1End(start: string, kind: "a" | "b", hDays = 0) {
  const plain = addDays(addMonths(start, L1_YEARS[kind] * 12), -1);
  return { plain, maxOut: addDays(plain, -Math.max(0, hDays)) };
}

/* ------------------------------------------------------------------ CSPA */

export type CspaInput = {
  birth: string;
  /** The petition's filing (receipt) date, not the priority date. */
  filed: string;
  /** Approval date; empty while pending. */
  approved: string | null;
  /** First day of the month the Final Action Date became current; empty if not yet. */
  current: string | null;
};

export type Cspa = {
  /** Days the petition was pending (filing to approval, or to `today` while pending). */
  pendingDays: number;
  /** The visa became available on this day (later of approval and current), or null if not yet. */
  available: string | null;
  /** The 21st birthday. */
  turns21: string;
  /** The child stays under 21 (CSPA age) if a visa becomes available before this day. */
  ageOutDay: string;
  /** CSPA age in whole years when available, or null. */
  cspaAge: number | null;
  under21: boolean | null;
  /** Seek the green card (file I-485 or DS-260 / pay fees) by this day. */
  seekBy: string | null;
};

/** Whole years between two dates (age on `on` for someone born on `birth`). */
export function yearsBetween(birth: string, on: string): number {
  const [by, bm, bd] = birth.split("-").map(Number);
  const [y, m, d] = on.split("-").map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

export function cspa(input: CspaInput, today: string): Cspa {
  const end = input.approved ?? today;
  const pendingDays = Math.max(0, daysBetween(input.filed, end));
  const turns21 = addMonths(input.birth, 21 * 12);
  // CSPA age is under 21 when (available − pending days) is before the 21st birthday.
  const ageOutDay = addDays(turns21, pendingDays);
  const available = input.approved && input.current ? (input.approved > input.current ? input.approved : input.current) : null;
  if (!available)
    return {
      pendingDays,
      available: null,
      turns21,
      ageOutDay,
      cspaAge: null,
      under21: null,
      seekBy: null,
    };
  const cspaAge = yearsBetween(input.birth, addDays(available, -pendingDays));
  return {
    pendingDays,
    available,
    turns21,
    ageOutDay,
    cspaAge,
    under21: cspaAge < 21,
    seekBy: addMonths(available, 12),
  };
}
