/**
 * What past bulletins would give for one that isn't out yet, for the early Visa Bulletin post people
 * read while they wait. For one line it lists how far the cut-off moved into the same calendar month
 * in earlier years and how often it moved in the twelve bulletins before, then moves the newest date
 * by the smallest and by the largest of those same-month moves.
 *
 * Arithmetic on published dates only. It reads no demand or visa-use numbers, so pages show the
 * result as a range from history, never as a forecast, and never as a reason to file or to wait.
 *
 * Everything is worked out from the bulletin before `target`, so a post that names its target keeps
 * the same numbers after newer bulletins are added to the data.
 */
import { addYm } from "./green-card-wait.ts";
import {
  cutoffAt,
  cutoffText,
  daysBetween,
  getCategory,
  getCountry,
  isDate,
  lineHref,
  moveShort,
  shortDate,
  shortMonth,
  VB_LATEST,
  VB_MONTHS,
  type CategoryId,
  type Chart,
  type CountryId,
  type Cutoff,
} from "./visa-bulletin.ts";

const DAY = 86_400_000;

/**
 * A cut-off moved by a number of days, put on the nearest day the bulletin uses. All but three of
 * the 1,574 dates since January 2023 fall on the 1st, 8th, 15th or 22nd, so a plain sum such as
 * "December 31" would be a date no bulletin prints. A tie goes to the earlier day.
 */
export function moved(from: string, days: number): string {
  if (days === 0) return from;
  const t = Date.parse(`${from}T00:00:00Z`) + days * DAY;
  const d = new Date(t);
  const [y, m] = [d.getUTCFullYear(), d.getUTCMonth()];
  const candidates = [...[1, 8, 15, 22].map((day) => Date.UTC(y, m, day)), Date.UTC(y, m + 1, 1)];
  const nearest = candidates.reduce((best, c) => (Math.abs(c - t) < Math.abs(best - t) ? c : best));
  return new Date(nearest).toISOString().slice(0, 10);
}

export type PastMove = {
  /** The bulletin the move led into, "2026-01". */
  month: string;
  /** Days the cut-off moved from the bulletin before; null when either end was C or U. */
  days: number | null;
  /** "+2 mo", "None", or null when it can't be measured. */
  text: string | null;
};

export type Outlook = {
  /** The bulletin being waited for, "2027-01". */
  target: string;
  /** The bulletin before it, which every number starts from: "2026-12". */
  base: string;
  /** The cut-off in the base bulletin. */
  now: Cutoff | null;
  /** The move into the target's calendar month in each earlier year in the data, oldest first. */
  sameMonth: PastMove[];
  /** The twelve bulletins up to the base: how many moved the date forward, held it or moved it back, and how many had no date at one end (C or U). */
  year: { forward: number; held: number; back: number; noDate: number; net: string | null };
  /** The base date moved by the smallest and by the largest same-month move. Null when there is no date now or no past move to measure. */
  range: { low: string; high: string } | null;
};

/** The outlook for one line. `target` is the bulletin after the newest one unless given. */
export function outlook(chart: Chart, category: CategoryId, country: CountryId, target = addYm(VB_LATEST, 1)): Outlook {
  const at = (month: string) => cutoffAt(chart, category, country, month);
  const base = addYm(target, -1);
  const now = at(base);

  const sameMonth: PastMove[] = VB_MONTHS.flatMap((month, i) => {
    if (i === 0 || month >= target || month.slice(5) !== target.slice(5)) return [];
    const from = at(VB_MONTHS[i - 1]);
    const to = at(month);
    return [{ month, days: daysBetween(from, to), text: moveShort(from, to) }];
  });

  const last = VB_MONTHS.filter((m) => m <= base).slice(-13);
  const year = { forward: 0, held: 0, back: 0, noDate: 0, net: moveShort(at(last[0]), now) };
  last.slice(1).forEach((month, i) => {
    const days = daysBetween(at(last[i]), at(month));
    if (days === null) year.noDate += 1;
    else if (days > 0) year.forward += 1;
    else if (days < 0) year.back += 1;
    else year.held += 1;
  });

  const measured = sameMonth.flatMap((m) => (m.days === null ? [] : [m.days]));
  const range =
    isDate(now) && measured.length > 0 ? { low: moved(now, Math.min(...measured)), high: moved(now, Math.max(...measured)) } : null;

  return { target, base, now, sameMonth, year, range };
}

/**
 * The range in words: "Jan 1, 2014", "No move", "No move to Dec 15, 2023", "Apr 15 to Jul 22, 2025"
 * (the year once when both ends share it). A date on or after the first day of the target month
 * reads "Current", because the bulletin prints C for those.
 */
export function rangeText(o: Outlook): string {
  if (!o.range || !isDate(o.now)) return o.now === "C" ? "Current now" : o.now === "U" ? "Unavailable now" : "–";
  const now = o.now;
  const { low, high } = o.range;
  const word = (date: string) => (date >= `${o.target}-01` ? "Current" : date === now ? "No move" : shortDate(date));
  const [from, to] = [word(low), word(high)];
  if (from === to) return from;
  const bothDates = from === shortDate(low) && to === shortDate(high);
  return bothDates && low.slice(0, 4) === high.slice(0, 4) ? `${from.replace(/, \d{4}$/, "")} to ${to}` : `${from} to ${to}`;
}

/** Column headings for the same-month moves, oldest first: ["Jan 2024", "Jan 2025", "Jan 2026"]. */
export const pastMoveHead = (target: string): string[] =>
  VB_MONTHS.filter((month, i) => i > 0 && month < target && month.slice(5) === target.slice(5)).map(shortMonth);

/** A line as a post names it ("EB-2 most countries"), with the bulletin row and column it stands for. */
export type OutlookLine = { label: string; category: CategoryId; country: CountryId };

/** The label, linked to the line's own page when it has one. */
const cell = (l: OutlookLine) => {
  const href = getCategory(l.category) && getCountry(l.country) ? lineHref(l.category, l.country) : null;
  return href ? `[${l.label}](${href})` : l.label;
};

/** Table rows: line, the base bulletin's date, and the range a repeat of the same-month moves gives. */
export const outlookRows = (lines: OutlookLine[], target: string, chart: Chart = "final"): string[][] =>
  lines.map((l) => {
    const o = outlook(chart, l.category, l.country, target);
    return [cell(l), cutoffText(o.now), rangeText(o)];
  });

/** Table rows: line, then its move in each same-month bulletin, one column per year as in `pastMoveHead`. */
export const pastMoveRows = (lines: OutlookLine[], target: string, chart: Chart = "final"): string[][] =>
  lines.map((l) => [l.label, ...outlook(chart, l.category, l.country, target).sameMonth.map((m) => m.text ?? "No date")]);

/** Table rows: line, then how many of the twelve bulletins up to the base moved it forward, held it, moved it back or had no date, and the net move. */
export const recordRows = (lines: OutlookLine[], target: string, chart: Chart = "final"): string[][] =>
  lines.map((l) => {
    const { year } = outlook(chart, l.category, l.country, target);
    return [l.label, String(year.forward), String(year.held), String(year.back), String(year.noDate), year.net ?? "No date"];
  });

/** The labels of the lines that didn't move in any measured same-month bulletin, for a sentence. */
export const heldEveryTime = (lines: OutlookLine[], target: string, chart: Chart = "final"): string[] =>
  lines
    .filter((l) => {
      const o = outlook(chart, l.category, l.country, target);
      return isDate(o.now) && o.sameMonth.length > 0 && o.sameMonth.every((m) => m.days === 0);
    })
    .map((l) => l.label);
