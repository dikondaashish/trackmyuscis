/**
 * A rough green card wait from how fast a Visa Bulletin line has moved before. Only past movement is
 * used (Final Action Dates, the chart that decides when a green card can be approved); the State
 * Department doesn't promise any pace, and lines can stand still or move back. Always shown as an
 * estimate range, never a date.
 */
import { cutoffAt, isDate, VB_FIRST, VB_LATEST, VB_MONTHS, type CategoryId, type CountryId } from "./visa-bulletin.ts";

const DAY = 86_400_000;
const days = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

/** Months between two "YYYY-MM" values. */
const monthsBetween = (from: string, to: string) => {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
};

/** "2026-12" plus 5 months → "2027-05". */
export function addYm(ym: string, months: number): string {
  const [y, m] = ym.split("-").map(Number);
  const i = y * 12 + (m - 1) + Math.round(months);
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
}

/** How far the cut-off moved per month over a window ending at the newest bulletin; null if not dates. */
export function pace(category: CategoryId, country: CountryId, fromMonth: string): { daysPerMonth: number; months: number } | null {
  const a = cutoffAt("final", category, country, fromMonth);
  const b = cutoffAt("final", category, country, VB_LATEST);
  const months = monthsBetween(fromMonth, VB_LATEST);
  if (!isDate(a) || !isDate(b) || months <= 0) return null;
  return { daysPerMonth: days(a, b) / months, months };
}

export type Wait =
  | { kind: "current"; latest: string }
  | { kind: "unavailable"; latest: string }
  | { kind: "stalled"; latest: string; cutoff: string }
  | {
      kind: "estimate";
      latest: string;
      cutoff: string;
      /** Days the priority date is behind the newest cut-off. */
      behindDays: number;
      /** Estimated months from the newest bulletin, fastest and slowest pace. */
      soonest: number;
      latestEstimate: number;
      /** The bulletin months those land on. */
      soonestMonth: string;
      latestMonth: string;
      /** Movement used: since January 2023 and over the last 2 years, in days per month. */
      paces: { label: string; daysPerMonth: number }[];
    };

export function greenCardWait(category: CategoryId, country: CountryId, priorityDate: string): Wait {
  const cutoff = cutoffAt("final", category, country, VB_LATEST);
  if (cutoff === "C" || (isDate(cutoff) && priorityDate < cutoff)) return { kind: "current", latest: VB_LATEST };
  if (!isDate(cutoff)) return { kind: "unavailable", latest: VB_LATEST };
  const twoYearsAgo = VB_MONTHS[Math.max(0, VB_MONTHS.length - 25)];
  const paces = [
    {
      label: `Since ${VB_FIRST.slice(0, 4)}`,
      p: pace(category, country, VB_FIRST),
    },
    { label: "Last 2 years", p: pace(category, country, twoYearsAgo) },
  ]
    .filter((x): x is { label: string; p: { daysPerMonth: number; months: number } } => !!x.p && x.p.daysPerMonth > 0)
    .map((x) => ({ label: x.label, daysPerMonth: x.p.daysPerMonth }));
  if (!paces.length) return { kind: "stalled", latest: VB_LATEST, cutoff };
  const behindDays = days(cutoff, priorityDate) + 1;
  const months = paces.map((p) => behindDays / p.daysPerMonth);
  const soonest = Math.ceil(Math.min(...months));
  const latestEstimate = Math.ceil(Math.max(...months));
  return {
    kind: "estimate",
    latest: VB_LATEST,
    cutoff,
    behindDays,
    soonest,
    latestEstimate,
    soonestMonth: addYm(VB_LATEST, soonest),
    latestMonth: addYm(VB_LATEST, latestEstimate),
    paces,
  };
}

/** "About 8 months", "About 3 to 5 years": a range of months in plain words. */
export function rangeText(from: number, to: number): string {
  const a = aboutMonths(from).replace("about ", "");
  const b = aboutMonths(to).replace("about ", "");
  if (a === b) return `About ${a}`;
  const unit = (s: string) => s.replace(/^[\d½]+ /, "");
  // Same unit on both ends: say it once ("13½ to 16 years").
  return unit(a) === unit(b) || (unit(a) === "month" && unit(b) === "months") ? `About ${a.split(" ")[0]} to ${b}` : `About ${a} to ${b}`;
}

/** "about 8 months", "about 3 years", "about 3½ years" for a number of months. */
export function aboutMonths(m: number): string {
  if (m < 18) return `about ${m} ${m === 1 ? "month" : "months"}`;
  const half = Math.round(m / 6) / 2;
  const whole = Math.floor(half);
  return `about ${whole}${half % 1 ? "½" : ""} years`;
}
