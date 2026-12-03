/**
 * The Visa Bulletin's cut-off dates since January 2023, and whether a priority date is current
 * under each chart. History only: nothing here guesses where a date will move next.
 * The data is src/lib/visa-bulletin-data.json, kept by scripts/visa-bulletin-history.py
 * (see docs/visa-bulletin-refresh.md). Used by /visa-bulletin and its line pages, in the
 * browser as well, so keep it free of server-only imports.
 */
// Relative, with the attribute, so the Node tests (tests/visa-bulletin) can load it too.
import data from "./visa-bulletin-data.json" with { type: "json" };

export type Chart = "final" | "filing";
/** "C" (current), "U" (unavailable) or a cut-off date as "YYYY-MM-DD". */
export type Cutoff = string;

export const VB_CATEGORIES = [
  { id: "F1", code: "F1", name: "Unmarried sons and daughters (21 or older) of U.S. citizens", family: true, slug: "f1" },
  { id: "F2A", code: "F2A", name: "Spouses and children under 21 of green card holders", family: true, slug: "f2a" },
  { id: "F2B", code: "F2B", name: "Unmarried sons and daughters (21 or older) of green card holders", family: true, slug: "f2b" },
  { id: "F3", code: "F3", name: "Married sons and daughters of U.S. citizens", family: true, slug: "f3" },
  { id: "F4", code: "F4", name: "Brothers and sisters of U.S. citizens", family: true, slug: "f4" },
  { id: "EB1", code: "EB-1", name: "Extraordinary ability, outstanding professors and researchers, multinational managers", family: false, slug: "eb1" },
  { id: "EB2", code: "EB-2", name: "Advanced degree or exceptional ability, including NIW", family: false, slug: "eb2" },
  { id: "EB3", code: "EB-3", name: "Skilled workers and professionals", family: false, slug: "eb3" },
  { id: "EW3", code: "EB-3 other workers", name: "Jobs that need less than two years of training or experience", family: false, slug: null },
  { id: "EB4", code: "EB-4", name: "Special immigrants", family: false, slug: null },
  { id: "SR", code: "EB-4 religious workers", name: "Certain religious workers", family: false, slug: null },
  { id: "EB5U", code: "EB-5 unreserved", name: "Investors, not in a set-aside", family: false, slug: "eb5" },
  { id: "EB5R", code: "EB-5 rural", name: "Investors in a rural area (set-aside)", family: false, slug: null },
  { id: "EB5H", code: "EB-5 high unemployment", name: "Investors in a high-unemployment area (set-aside)", family: false, slug: null },
  { id: "EB5I", code: "EB-5 infrastructure", name: "Investors in an infrastructure project (set-aside)", family: false, slug: null },
] as const;

export type VbCategory = (typeof VB_CATEGORIES)[number];
export type CategoryId = VbCategory["id"];

/** The bulletin's columns. Same values as cases.chargeability. */
export const VB_COUNTRIES = [
  { id: "row", label: "All other countries", slug: "rest-of-world", in: "for all other countries" },
  { id: "india", label: "India", slug: "india", in: "for India" },
  { id: "china", label: "China (mainland-born)", slug: "china", in: "for mainland China" },
  { id: "mexico", label: "Mexico", slug: "mexico", in: "for Mexico" },
  { id: "philippines", label: "Philippines", slug: "philippines", in: "for the Philippines" },
] as const;

export type VbCountry = (typeof VB_COUNTRIES)[number];
export type CountryId = VbCountry["id"];

type Runs = [string, Cutoff][];
const SERIES = data as unknown as { checked: string; months: string[] } & Record<Chart, Record<CategoryId, Record<CountryId, Runs>>>;

/** Every bulletin month in the data, oldest first ("2023-01"). */
export const VB_MONTHS: string[] = SERIES.months;
export const VB_LATEST = VB_MONTHS[VB_MONTHS.length - 1];
export const VB_FIRST = VB_MONTHS[0];
/** The day the newest bulletin was read from the State Department. */
export const VB_CHECKED = SERIES.checked;

/**
 * Which chart USCIS accepts for adjustment of status (Form I-485) filed in a month. USCIS posts
 * this on its filing-charts page, usually within a week of the bulletin. Update it by hand each month.
 */
export const USCIS_CHART = { month: "2026-12", family: "filing" as Chart, employment: "filing" as Chart, checked: "2026-11-27" };

export const getCategory = (id: string) => VB_CATEGORIES.find((c) => c.id === id);
export const getCountry = (id: string) => VB_COUNTRIES.find((c) => c.id === id);

/** The cut-off for one line in one month, or null for a month outside the data. */
export function cutoffAt(chart: Chart, category: CategoryId, country: CountryId, month = VB_LATEST): Cutoff | null {
  let value: Cutoff | null = null;
  for (const [from, v] of SERIES[chart][category][country]) {
    if (from > month) break;
    value = v;
  }
  return value;
}

/** A priority date is current when the chart says C, or the date is earlier than the cut-off. */
export const isCurrent = (cutoff: Cutoff | null, priorityDate: string) =>
  cutoff === "C" ? true : cutoff === null || cutoff === "U" ? false : priorityDate < cutoff;

const DAY = 86_400_000;
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const isDate = (v: Cutoff | null): v is string => v !== null && v !== "C" && v !== "U";

/** "2026-12" → "December 2026". */
export const monthName = (ym: string) => utc(`${ym}-01`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
/** "2026-12" → "Dec 2026". */
export const shortMonth = (ym: string) => utc(`${ym}-01`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
/** "2013-11-01" → "Nov 1, 2013". */
export const shortDate = (iso: string) => utc(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** How a cut-off reads on the page. */
export const cutoffText = (v: Cutoff | null) => (v === null ? "–" : v === "C" ? "Current" : v === "U" ? "Unavailable" : shortDate(v));

/** Whole days from one cut-off date to another; null unless both are dates. */
export const daysBetween = (from: Cutoff | null, to: Cutoff | null) =>
  isDate(from) && isDate(to) ? Math.round((utc(to).getTime() - utc(from).getTime()) / DAY) : null;

/** A span in calendar words: "2 years and 3 months", "5 months", "12 days". */
export function spanText(from: string, to: string) {
  const a = utc(from);
  const b = utc(to);
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (b.getUTCDate() < a.getUTCDate()) months -= 1;
  if (months <= 0) {
    const days = Math.round((b.getTime() - a.getTime()) / DAY);
    return `${days} day${days === 1 ? "" : "s"}`;
  }
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [...(years ? [`${years} year${years === 1 ? "" : "s"}`] : []), ...(rest ? [`${rest} month${rest === 1 ? "" : "s"}`] : [])];
  return parts.join(" and ");
}

/** How far a cut-off moved between two bulletins, in words, or null when it didn't move or isn't a date both times. */
export function moveText(from: Cutoff | null, to: Cutoff | null) {
  const days = daysBetween(from, to);
  if (days === null || days === 0) return null;
  const span = days > 0 ? spanText(from!, to!) : spanText(to!, from!);
  return days > 0 ? `Forward ${span}` : `Back ${span}`;
}

/** A move for a small tile: "+1 yr 3 mo", "−10 mo", "+12 days", "None"; null when it can't be measured (C or U at either end). */
export function moveShort(from: Cutoff | null, to: Cutoff | null) {
  if (from !== null && from === to) return "None";
  const days = daysBetween(from, to);
  if (days === null) return null;
  if (days === 0) return "None";
  const [a, b] = days > 0 ? [from!, to!] : [to!, from!];
  const sign = days > 0 ? "+" : "−";
  const x = utc(a);
  const y = utc(b);
  let months = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth();
  if (y.getUTCDate() < x.getUTCDate()) months -= 1;
  if (months <= 0) return `${sign}${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return sign + [...(years ? [`${years} yr`] : []), ...(rest ? [`${rest} mo`] : [])].join(" ");
}

export type HistoryRow = { month: string; final: Cutoff | null; filing: Cutoff | null; finalMove: string | null; filingMove: string | null };

/** Every bulletin for one line, newest first, with how far each chart moved from the month before. */
export function lineHistory(category: CategoryId, country: CountryId): HistoryRow[] {
  return VB_MONTHS.map((month, i) => {
    const before = VB_MONTHS[i - 1];
    const final = cutoffAt("final", category, country, month);
    const filing = cutoffAt("filing", category, country, month);
    return {
      month,
      final,
      filing,
      finalMove: before ? moveText(cutoffAt("final", category, country, before), final) : null,
      filingMove: before ? moveText(cutoffAt("filing", category, country, before), filing) : null,
    };
  }).reverse();
}

/** The same line twelve bulletins earlier, for "moved in the last year". */
export const yearAgo = () => VB_MONTHS[Math.max(0, VB_MONTHS.length - 13)];

const sameSeries = (a: Runs, b: Runs) => JSON.stringify(a) === JSON.stringify(b);

/** True when a country's dates for a category have matched "all other countries" in every bulletin since January 2023. */
export const sameAsRest = (category: CategoryId, country: CountryId) =>
  country !== "row" && (["final", "filing"] as Chart[]).every((chart) => sameSeries(SERIES[chart][category][country], SERIES[chart][category].row));

export type VbLine = { category: VbCategory; country: VbCountry; slug: string };

/**
 * The lines that get their own page: each main category for all other countries, and each country
 * whose dates have differed from that at least once. A country that has always matched would be
 * the same page twice, so it points to the "all other countries" page instead.
 */
export const VB_LINES: VbLine[] = VB_CATEGORIES.flatMap((category) =>
  category.slug === null
    ? []
    : VB_COUNTRIES.filter((country) => !sameAsRest(category.id, country.id)).map((country) => ({
        category,
        country,
        slug: `${category.slug}-${country.slug}`,
      })),
);

export const getLine = (slug: string) => VB_LINES.find((l) => l.slug === slug);

/** The page for a category and country: its own, or the "all other countries" page it always matches. Null when the category has no pages. */
export function lineHref(category: CategoryId, country: CountryId) {
  const own = VB_LINES.find((l) => l.category.id === category && l.country.id === country);
  const rest = VB_LINES.find((l) => l.category.id === category && l.country.id === "row");
  const line = own ?? rest;
  return line ? `/visa-bulletin/${line.slug}` : null;
}

/** "EB-2 India", "F2A Mexico", "EB-3 rest of world" (the bulletin's "all chargeability areas except those listed"). */
export const lineName = (category: VbCategory, country: VbCountry) =>
  `${category.code} ${country.id === "row" ? "rest of world" : country.id === "china" ? "China" : country.label}`;

/** The countries that have always shared the "all other countries" dates for a category, by name. */
export const sharedWithRest = (category: CategoryId) =>
  VB_COUNTRIES.filter((c) => sameAsRest(category, c.id)).map((c) => (c.id === "china" ? "China" : c.label));

export type Check = {
  chart: Chart;
  cutoff: Cutoff | null;
  current: boolean;
  /** Months since January 2023 when the date was current under this chart. */
  currentMonths: number;
  /** The first bulletin since January 2023 in which the date was current, if any. */
  firstCurrent: string | null;
  /** From the priority date back to the cut-off, when the date isn't current yet. */
  gap: string | null;
};

/** Whether a priority date is current under one chart in a bulletin (the newest by default), and how it fared in the bulletins up to it. */
export function checkDate(chart: Chart, category: CategoryId, country: CountryId, priorityDate: string, month = VB_LATEST): Check {
  const cutoff = cutoffAt(chart, category, country, month);
  const current = isCurrent(cutoff, priorityDate);
  const months = VB_MONTHS.filter((m) => m <= month && isCurrent(cutoffAt(chart, category, country, m), priorityDate));
  return {
    chart,
    cutoff,
    current,
    currentMonths: months.length,
    firstCurrent: months[0] ?? null,
    gap: !current && isDate(cutoff) && cutoff < priorityDate ? spanText(cutoff, priorityDate) : null,
  };
}
