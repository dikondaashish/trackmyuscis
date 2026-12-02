import type { EngineCohort, EngineMonth } from "@/lib/case-engine/client";

/** Fewer approved cases than this and the shapes below are noise. */
export const MIN_APPROVED = 30;

export type Band = { label: string; from: number; to: number | null };

/** Bands from their upper edges: under the first, between each pair, and everything from the last on. */
function bandsFrom(edges: number[]): Band[] {
  const bands: Band[] = edges.map((to, i) => ({ from: i ? edges[i - 1] : 0, to, label: i ? `${edges[i - 1]}–${to - 1} days` : `Under ${to} days` }));
  bands.push({ from: edges.at(-1)!, to: null, label: `${edges.at(-1)}+ days` });
  return bands;
}

/** Speed bands in days, the same for the ring and the month grid. Premium days count from the premium start. */
export function bandsFor(premium: boolean): Band[] {
  return bandsFrom(premium ? [14, 28, 42] : [120, 150, 180, 210]);
}

/**
 * How a cohort's time charts are cut: the speed bands, how many days one bar holds, and the day
 * from which one last bar holds everything slower (so a few very long cases don't flatten the rest).
 */
export type ChartShape = { bands: Band[]; binDays: number; tailFrom?: number };

/**
 * Bands and bars for a kind of case with no fixed ones (anything but the work permits above,
 * whose bands are set by hand): four round steps around the middle wait, and bars wide enough
 * that nine cases in ten fit in two dozen of them, with the slowest tenth in one last bar. Null
 * with no approvals.
 */
export function shapeFor(cohort: EngineCohort): ChartShape | null {
  const days = approvalDays(cohort);
  const approved = days.reduce((n, d) => n + d.approvals, 0);
  if (!approved) return null;
  const at = (share: number) => {
    let seen = 0;
    return days.find((d) => (seen += d.approvals) >= approved * share)!.day;
  };
  const middle = at(0.5);
  const unit = middle >= 240 ? 60 : middle >= 90 ? 30 : middle >= 40 ? 15 : 7;
  const centre = Math.max(unit * 2, Math.round(middle / unit) * unit);
  const most = at(0.9);
  const binDays = [3, 5, 7, 14, 30, 60].find((width) => (most - days[0].day) / width <= 24) ?? 90;
  const tailFrom = (Math.floor(most / binDays) + 1) * binDays;
  const bands = bandsFrom([centre - unit, centre, centre + unit, centre + unit * 2]);
  // One bar for "this long or longer" only when it stands in for more than one ordinary bar.
  return days.at(-1)!.day >= tailFrom + binDays ? { bands, binDays, tailFrom } : { bands, binDays };
}

/** Approvals on each day since the start, from the cohort's daily counts. */
export function approvalDays(cohort: EngineCohort): { day: number; approvals: number }[] {
  if (!Array.isArray(cohort.points)) return [];
  return cohort.points
    .filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[3]) && p[3] > 0)
    .map((p) => ({ day: p[0], approvals: p[3] }));
}

export type CaseCharts = {
  approved: number;
  /** Of the approved cases, how many fell in each band. */
  ring: { band: Band; cases: number }[];
  /** Day by which half, and the middle half, of approved cases were approved. */
  median: number;
  middle: [number, number];
  /** Approvals per bin of `binDays`, from the first bin with any to the last. */
  bins: { from: number; cases: number }[];
  binDays: number;
  /** The last bar starts here and holds every case that took this long or longer. Null when every bar is `binDays` wide. */
  tailFrom: number | null;
  /** Share of approved cases approved by `waited` days. Null without a day. */
  byYourDay: number | null;
  waited: number | null;
};

/** `shape` replaces the fixed bands and bar width, for cohorts that bring their own (see shapeFor). */
export function caseCharts(cohort: EngineCohort, premium: boolean, start: number | null, now = Date.now(), shape?: ChartShape | null): CaseCharts | null {
  const waited = start === null ? null : Math.max(0, Math.round((now - start) / 86_400_000));
  const days = approvalDays(cohort);
  const approved = days.reduce((n, d) => n + d.approvals, 0);
  if (approved < MIN_APPROVED) return null;

  const at = (q: number) => {
    const target = q * approved;
    let seen = 0;
    for (const d of days) {
      seen += d.approvals;
      if (seen >= target) return d.day;
    }
    return days.at(-1)!.day;
  };

  const bands = shape?.bands ?? bandsFor(premium);
  const ring = bands.map((band) => ({
    band,
    cases: days.filter((d) => d.day >= band.from && (band.to === null || d.day < band.to)).reduce((n, d) => n + d.approvals, 0),
  }));

  const binDays = shape?.binDays ?? (premium ? 3 : 7);
  const tail = shape?.tailFrom ?? null;
  const binOf = (day: number) => (tail !== null && day >= tail ? tail : Math.floor(day / binDays) * binDays);
  const counts = new Map<number, number>();
  for (const d of days) counts.set(binOf(d.day), (counts.get(binOf(d.day)) ?? 0) + d.approvals);
  const first = Math.min(...counts.keys());
  const last = Math.max(...counts.keys(), waited === null ? 0 : binOf(waited));
  const bins: CaseCharts["bins"] = [];
  for (let from = first; from <= last; from += binDays) bins.push({ from, cases: counts.get(from) ?? 0 });

  return {
    approved,
    ring,
    median: at(0.5),
    middle: [at(0.25), at(0.75)],
    bins,
    binDays,
    tailFrom: tail !== null && last >= tail ? tail : null,
    byYourDay: waited === null ? null : days.filter((d) => d.day <= waited).reduce((n, d) => n + d.approvals, 0) / approved,
    waited,
  };
}

/** Each month's approvals, grouped into the same bands, plus the cases that switched to premium or are still waiting. */
export function monthGrid(months: EngineMonth[], premium: boolean) {
  const bands = bandsFor(premium);
  const rows = months
    .filter((m) => Array.isArray(m.bands) && Number.isFinite(m.bandDays) && (m.bandDays ?? 0) > 0)
    .map((m) => ({
      month: m.month,
      cases: m.cases,
      approved: m.approved,
      switched: m.switched,
      waiting: Math.max(0, m.cases - m.approved - m.switched),
      cells: bands.map((band) =>
        m.bands!.reduce((n, count, i) => {
          const start = i * (m.bandDays ?? 30);
          return start >= band.from && (band.to === null || start < band.to) && Number.isFinite(count) ? n + count : n;
        }, 0),
      ),
    }));
  // A grid needs at least two months to compare, and at least one approval to spread.
  return rows.length >= 2 && rows.some((r) => r.approved > 0) ? { bands, rows } : null;
}

/** Where every tracked case of this kind is now. Ended another way is mostly cases that switched to premium. */
export function outcomes(cohort: EngineCohort) {
  if (!Array.isArray(cohort.points) || !(cohort.size > 0)) return null;
  const approved = cohort.points.reduce((n, p) => n + (Number.isFinite(p[3]) ? p[3] : 0), 0);
  const ended = cohort.points.reduce((n, p) => n + (Number.isFinite(p[4]) ? p[4] : 0), 0);
  return { total: cohort.size, approved, ended, waiting: Math.max(0, cohort.size - approved - ended) };
}

/** Fewer cases than this still waiting at a day, and the odds past it are noise. */
const MIN_WAITING = 15;

export type DecisionOdds = {
  /** Days this case has waited, on the cohort's clock. */
  waited: number;
  /** Cases that had waited as long as this one, still waiting then. */
  cases: number;
  /** For each horizon: the share of those cases approved within that many more days, and the share that left another way. */
  horizons: { days: number; approved: number; other: number }[];
  /** Share approved by each day after today, up to the last horizon (or as far as enough cases go). */
  line: { day: number; approved: number }[];
};

/**
 * For a case that has waited `waited` days: of the real cases that had also waited that long,
 * how many were approved within the next 30 and 90 days (7 and 30 on premium). Read off the
 * same daily counts as the approval curve, so a case leaving another way is not counted as approved.
 */
export function decisionOdds(cohort: EngineCohort, start: number, premium: boolean, now = Date.now()): DecisionOdds | null {
  const waited = Math.max(0, Math.round((now - start) / 86_400_000));
  const points = Array.isArray(cohort.points) ? cohort.points.filter((p) => Array.isArray(p) && p.length >= 5 && p.every(Number.isFinite)) : [];
  const from = points.filter((p) => p[0] <= waited).at(-1);
  if (!from || from[2] < MIN_WAITING) return null;
  const marks = premium ? [7, 30] : [30, 90];
  const last = marks.at(-1)!;
  let waiting = 1;
  let approved = 0;
  let reach = 0;
  const line: DecisionOdds["line"] = [{ day: 0, approved: 0 }];
  for (const [day, atRisk, riskAfter, approvals, competing] of points) {
    if (day <= waited) continue;
    if (day - waited > last || atRisk < MIN_WAITING) break;
    approved += (waiting * approvals) / atRisk;
    waiting *= 1 - (approvals + competing) / atRisk;
    reach = day - waited;
    if (approvals > 0) line.push({ day: reach, approved });
    if (riskAfter < MIN_WAITING) break;
  }
  // Enough cases kept waiting past the last day with an event when the cohort goes on beyond it.
  const further = points.some((p) => p[0] - waited > last && p[1] >= MIN_WAITING);
  if (further) reach = last;
  const horizons = marks
    .filter((days) => days <= reach)
    .map((days) => {
      const upto = points.filter((p) => p[0] > waited && p[0] - waited <= days);
      let w = 1;
      let a = 0;
      let o = 0;
      for (const [, atRisk, , approvals, competing] of upto) {
        a += (w * approvals) / atRisk;
        o += (w * competing) / atRisk;
        w *= 1 - (approvals + competing) / atRisk;
      }
      return { days, approved: a, other: o };
    });
  if (!horizons.length) return null;
  if (line.at(-1)!.day < reach) line.push({ day: reach, approved: horizons.at(-1)!.days === reach ? horizons.at(-1)!.approved : approved });
  return { waited, cases: from[2], horizons, line };
}
