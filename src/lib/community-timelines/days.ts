/**
 * Calendar days without clocks or time zones: a day is a whole number (days since 1970-01-01),
 * so the days between two dates never depend on the hour or on rounding.
 */
const DAY_MS = 86_400_000;

/** Day number of a calendar date (month 0 to 11), or null when the date doesn't exist (Feb 30). */
export function dayNumber(year: number, month: number, day: number): number | null {
  const t = Date.UTC(year, month, day);
  const d = new Date(t);
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month || d.getUTCDate() !== day) return null;
  return t / DAY_MS;
}

/** Day number of "2026-05-18" (anything after the date, such as a time, is ignored). */
export function dayOf(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? dayNumber(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

/** "2026-05-18" for a day number. */
export const isoDay = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** The UTC calendar day a moment (milliseconds) falls on. */
export const dayOfTime = (ms: number) => Math.floor(ms / DAY_MS);

/** Milliseconds at the start (UTC) of a day number, for date formatters. */
export const timeOfDay = (day: number) => day * DAY_MS;

/** The middle value of a list of numbers (the mean of the two middle ones for an even count). */
export function median(values: number[]): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
