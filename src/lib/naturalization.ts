/**
 * When a permanent resident can first file Form N-400, from USCIS's own rules (Policy Manual,
 * Volume 12, Part D, Chapters 3, 4 and 6, and Part G, Chapter 3):
 *
 * - Continuous residence: 5 years as a permanent resident, or 3 years for someone married to and
 *   living with a U.S. citizen. Form N-400 can go in up to 90 days before that anniversary.
 * - Physical presence: at least 913 days (5-year path) or 548 days (3-year path) in the U.S. during
 *   that period. The days you leave and come back count as days in the U.S.
 * - Trips: an absence of more than 180 days in the period is presumed to break continuous
 *   residence (you can try to show you kept your home here); 365 days or more breaks it.
 * - 3-year path: the 3 years of marriage, with the spouse a citizen the whole time, must be
 *   complete on the filing day itself; early filing does not shorten them.
 *
 * Dates are "YYYY-MM-DD" strings and all arithmetic is in whole UTC days, so the answer is the same
 * on every device and in every time zone.
 */

/** When these rules were last checked against the USCIS Policy Manual. */
export const NATURALIZATION_CHECKED = "2026-12-02";

export type PathId = "5" | "3";
export type Trip = { left: string; back: string };

export const PATHS: Record<PathId, { years: number; days: number; label: string }> = {
  "5": { years: 5, days: 913, label: "5 years as a permanent resident" },
  "3": { years: 3, days: 548, label: "3 years, married to a U.S. citizen" },
};

/** How early Form N-400 can be filed before the 3- or 5-year anniversary. */
export const EARLY_DAYS = 90;
/** An absence longer than this many days raises a presumption that continuous residence broke. */
export const LONG_TRIP_DAYS = 180;
/** An absence of this many days or more breaks continuous residence. */
export const BREAK_TRIP_DAYS = 365;

const DAY_MS = 86_400_000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export const isDate = (s: string) => ISO.test(s) && s >= "1900-01-01" && s <= "2199-12-31";

/** Whole days since 1970-01-01 (UTC). */
export function dayNumber(iso: string): number {
  const [, y, m, d] = ISO.exec(iso)!;
  return Date.UTC(Number(y), Number(m) - 1, Number(d)) / DAY_MS;
}

export const fromDayNumber = (n: number) => new Date(n * DAY_MS).toISOString().slice(0, 10);

export const addDays = (iso: string, days: number) => fromDayNumber(dayNumber(iso) + days);

/** Same month and day `years` later. February 29 rolls to March 1 in a year without one. */
export function addYears(iso: string, years: number): string {
  const [, y, m, d] = ISO.exec(iso)!;
  return fromDayNumber(Date.UTC(Number(y) + years, Number(m) - 1, Number(d)) / DAY_MS);
}

/** Days spent outside the U.S. on one trip: the days you leave and come back don't count. */
export const daysAbroad = (t: Trip) => Math.max(0, dayNumber(t.back) - dayNumber(t.left) - 1);

/** A trip with both dates, coming back after leaving. */
export const isTrip = (t: Trip) => isDate(t.left) && isDate(t.back) && t.back > t.left;

/** Each trip's days abroad as [first, last] day numbers, merged where trips overlap. */
function absences(trips: Trip[]): [number, number][] {
  const spans = trips
    .filter(isTrip)
    .map((t) => [dayNumber(t.left) + 1, dayNumber(t.back) - 1] as [number, number])
    .filter(([a, b]) => b >= a)
    .sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const s of spans) {
    const last = merged.at(-1);
    if (last && s[0] <= last[1] + 1) last[1] = Math.max(last[1], s[1]);
    else merged.push([...s]);
  }
  return merged;
}

export type Snapshot = {
  /** The filing day this describes. */
  file: string;
  /** First day of the 3- or 5-year period that ends on the filing day. */
  from: string;
  /** Days in the U.S. as a permanent resident during that period. */
  present: number;
  /** The longest single absence inside that period, in days. */
  longest: number;
};

/** Days present and the longest absence for a filing on `file`. */
export function snapshot(path: PathId, greenCard: string, trips: Trip[], file: string): Snapshot {
  return measure(path, dayNumber(greenCard), absences(trips), dayNumber(file));
}

function measure(path: PathId, lpr: number, abs: [number, number][], file: number): Snapshot {
  const start = Math.max(lpr, dayNumber(addYears(fromDayNumber(file), -PATHS[path].years)));
  let away = 0;
  let longest = 0;
  for (const [a, b] of abs) {
    const lo = Math.max(a, start);
    const hi = Math.min(b, file - 1);
    if (hi < lo) continue;
    away += hi - lo + 1;
    longest = Math.max(longest, hi - lo + 1);
  }
  return { file: fromDayNumber(file), from: fromDayNumber(start), present: Math.max(0, file - start - away), longest };
}

export type Reason = "anniversary" | "today" | "marriage" | "presence" | "trip";

export type Answer = {
  path: PathId;
  /** The 3- or 5-year green card anniversary. */
  anniversary: string;
  /** 90 days before it: the first day USCIS accepts Form N-400. */
  earlyOpen: string;
  /** 3-year path only: the day the 3 years of marriage to a citizen are complete. */
  marriageReady?: string;
  /**
   * The first day from today you can file. If a trip of more than 180 days is in the period, this
   * is the day you can file if you can show you kept your home in the U.S. Null if none in 15 years.
   */
  earliest: Snapshot | null;
  /** What sets `earliest`: the anniversary window, today, the marriage, days in the U.S. or a long trip. */
  reason: Reason | null;
  /** The first day with no absence over 180 days in the period, when that is later than `earliest`. */
  clear: Snapshot | null;
  /** Days in the U.S. needed. */
  need: number;
};

export type Input = {
  path: PathId;
  /** "Resident since" on the green card. */
  greenCard: string;
  trips: Trip[];
  /** 3-year path: the wedding day. */
  married?: string;
  /** 3-year path: the day the spouse became a citizen, when that was after the wedding. */
  spouseCitizen?: string;
  /** Today's date, passed in so the answer can be tested. */
  today: string;
};

const SEARCH_DAYS = 15 * 366;

export function earliestFiling(input: Input): Answer {
  const { path, greenCard, trips, today } = input;
  const rule = PATHS[path];
  const anniversary = addYears(greenCard, rule.years);
  const earlyOpen = addDays(anniversary, -EARLY_DAYS);
  let marriageReady: string | undefined;
  if (path === "3" && input.married) {
    const together = input.spouseCitizen && input.spouseCitizen > input.married ? input.spouseCitizen : input.married;
    marriageReady = addYears(together, 3);
  }

  const lpr = dayNumber(greenCard);
  const abs = absences(trips);
  const start = Math.max(dayNumber(earlyOpen), dayNumber(today), marriageReady ? dayNumber(marriageReady) : -Infinity);

  let earliest: Snapshot | null = null;
  let clear: Snapshot | null = null;
  for (let f = start; f < start + SEARCH_DAYS && !clear; f++) {
    const s = measure(path, lpr, abs, f);
    if (s.present < rule.days || s.longest >= BREAK_TRIP_DAYS) continue;
    earliest ??= s;
    if (s.longest <= LONG_TRIP_DAYS) clear = s;
  }

  let reason: Reason | null = null;
  if (earliest) {
    const first = measure(path, lpr, abs, start);
    if (earliest.file !== fromDayNumber(start)) reason = first.longest >= BREAK_TRIP_DAYS ? "trip" : "presence";
    else if (marriageReady && dayNumber(marriageReady) === start) reason = "marriage";
    else if (dayNumber(earlyOpen) === start) reason = "anniversary";
    else reason = "today";
  }

  return {
    path,
    anniversary,
    earlyOpen,
    marriageReady,
    earliest,
    reason,
    clear: clear && earliest && clear.file !== earliest.file ? clear : null,
    need: rule.days,
  };
}
