/**
 * Decided cases like one case, counted day by day in the shape the case charts read, for the
 * kinds of case the case engine doesn't chart. Made from the decisions we hold in full: cases
 * tracked here and timelines people shared publicly.
 *
 * Every case in it is already decided. Nobody who is still waiting is counted, so the times lean
 * short and the odds lean high; the page says so wherever these numbers are shown.
 *
 * No imports from the app, so it can be tested on its own.
 */
import { dayOf, dayOfTime } from "./days.ts";

/** Only decisions from the last year: older ones describe a different USCIS. */
export const WINDOW_DAYS = 365;

type Decided = { source: "platform" | "reddit"; decidedOn: string; days: number; outcome: "approved" | "denied" };

export type DecidedCohort = {
  /** Decided cases counted. */
  size: number;
  approvals: number;
  /** One point per day a case was decided on: [day, not yet decided before it, not yet decided after it, approved that day, denied that day]. */
  points: number[][];
  /** How many came from shared timelines, and how many from cases tracked here. */
  shared: number;
  tracked: number;
  windowDays: number;
};

/** `today` is a day number (days since 1970-01-01). Decisions dated after it, or more than `windowDays` before it, are left out. */
export function decidedCohort(rows: Decided[], today = dayOfTime(Date.now()), windowDays = WINDOW_DAYS): DecidedCohort {
  const kept = rows.filter((r) => {
    const decided = dayOf(r.decidedOn);
    return decided !== null && decided <= today && decided > today - windowDays && Number.isInteger(r.days) && r.days > 0;
  });
  const byDay = new Map<number, [approved: number, denied: number]>();
  for (const r of kept) {
    const counts = byDay.get(r.days) ?? [0, 0];
    counts[r.outcome === "approved" ? 0 : 1]++;
    byDay.set(r.days, counts);
  }
  let left = kept.length;
  // Day 0 holds everyone, so a case that has waited less than the fastest one still has a row to start from.
  const points: number[][] = [[0, left, left, 0, 0]];
  for (const [day, [approved, denied]] of [...byDay.entries()].sort((a, b) => a[0] - b[0])) {
    points.push([day, left, left - approved - denied, approved, denied]);
    left -= approved + denied;
  }
  const shared = kept.filter((r) => r.source === "reddit").length;
  return {
    size: kept.length,
    approvals: kept.filter((r) => r.outcome === "approved").length,
    points,
    shared,
    tracked: kept.length - shared,
    windowDays,
  };
}
