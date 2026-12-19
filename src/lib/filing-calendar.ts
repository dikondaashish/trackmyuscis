// Calendar dates are UTC midnights. Do not add local hours across a DST change.
export const DAY_MS = 86_400_000;

export function calendarDay(iso: string) {
  if (!/^20\d\d-\d\d-\d\d$/.test(iso)) return null;
  const time = Date.parse(iso + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === iso ? time : null;
}

// Nationwide observed holidays. Include next New Year's Day if observed Dec 31.
// https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/
const calendars = new Map<number, Set<number>>();
export function federalClosure(day: number) {
  const year = new Date(day).getUTCFullYear();
  let days = calendars.get(year);
  if (!days) {
    const fixed = (month: number, date: number, y = year) => {
      const t = Date.UTC(y, month - 1, date);
      const weekday = new Date(t).getUTCDay();
      return t + (weekday === 6 ? -1 : weekday === 0 ? 1 : 0) * DAY_MS;
    };
    const nth = (month: number, n: number, weekday = 1) => {
      const first = Date.UTC(year, month - 1, 1);
      return first + ((weekday + 7 - new Date(first).getUTCDay()) % 7 + 7 * (n - 1)) * DAY_MS;
    };
    days = new Set([
      fixed(1, 1), nth(1, 3), nth(2, 3), nth(6, 1) - 7 * DAY_MS, fixed(7, 4),
      nth(9, 1), nth(10, 2), fixed(11, 11), nth(11, 4, 4), fixed(12, 25), fixed(1, 1, year + 1),
    ]);
    if (year >= 2021) days.add(fixed(6, 19));
    // Special federal closures in addition to the recurring schedule.
    if (year === 2025) {
      days.add(Date.UTC(year, 0, 9));
      days.add(Date.UTC(year, 11, 24));
      days.add(Date.UTC(year, 11, 26));
    }
    if (year === 2026 || year === 2024) days.add(Date.UTC(year, 11, 24));
    calendars.set(year, days);
  }
  return days.has(Math.floor(day / DAY_MS) * DAY_MS);
}

export function excludedDay(day: number) {
  const weekday = new Date(day).getUTCDay();
  if (weekday === 0 || weekday === 6) return "Weekend";
  return federalClosure(day) ? "Federal closure" : null;
}

export function addBusinessDays(start: number, count: number) {
  let t = Math.floor(start / DAY_MS) * DAY_MS;
  while (count > 0) {
    t += DAY_MS;
    if (!excludedDay(t)) count--;
  }
  return t;
}

export function businessDaysBetween(start: number, end: number) {
  let n = 0;
  for (let t = Math.floor(start / DAY_MS) * DAY_MS + DAY_MS; t <= end; t += DAY_MS) if (!excludedDay(t)) n++;
  return n;
}

export function optWindow(kind: "stem" | "premium", iso: string, today: number) {
  const start = calendarDay(iso);
  if (start === null) return null;
  const end = kind === "stem" ? start + 180 * DAY_MS : addBusinessDays(start, 30);
  const remaining = kind === "stem" ? (end - today) / DAY_MS : businessDaysBetween(Math.max(start, today), end);
  return { start, end, remaining };
}
