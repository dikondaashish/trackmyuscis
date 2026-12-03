import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonths, optPlan, periodEnd, windowState } from "../../src/lib/opt-dates.ts";

test("months land on the same day, or the month's last day", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(addMonths("2026-11-15", 14), "2028-01-15");
  assert.equal(addMonths("2026-12-31", -10), "2026-02-28");
  // A work permit for 12 months that starts June 1 ends May 31.
  assert.equal(periodEnd("2026-06-01", 12), "2027-05-31");
  assert.equal(periodEnd("2028-03-01", 12), "2029-02-28");
  assert.equal(periodEnd("2028-02-29", 12), "2029-02-28");
});

test("OPT dates from a May 15 program end", () => {
  const p = optPlan("2026-05-15", "2026-06-01");
  // File from 90 days before to 60 days after the program end date.
  assert.equal(p.fileOpens, "2026-02-14");
  assert.equal(p.fileCloses, "2026-07-14");
  // Start any day from the day after the program ends to 60 days after.
  assert.equal(p.startEarliest, "2026-05-16");
  assert.equal(p.startLatest, "2026-07-14");
  assert.equal(p.startOutside, false);
  assert.equal(p.optEnd, "2027-05-31");
  assert.equal(p.finishBy, "2027-07-15");
  // The 90th unemployment day, counting the start date as day 1.
  assert.equal(p.unemployedLast, "2026-08-29");
  assert.equal(p.departBy, "2027-07-30");
});

test("STEM OPT follows the day after OPT ends, for 24 months", () => {
  const s = optPlan("2026-05-15", "2026-06-01").stem;
  assert.equal(s.fileOpens, "2027-03-02");
  assert.equal(s.fileBy, "2027-05-31");
  assert.equal(s.start, "2027-06-01");
  assert.equal(s.end, "2029-05-31");
  assert.equal(s.pendingUntil, "2027-11-27");
  assert.deepEqual(s.reports, ["2027-12-01", "2028-06-01", "2028-12-01"]);
  assert.equal(s.evaluation, "2028-06-01");
  assert.equal(s.departBy, "2029-07-30");
});

test("no start date uses the earliest, and a late one is flagged", () => {
  const p = optPlan("2026-12-18");
  assert.equal(p.start, "2026-12-19");
  assert.equal(p.optEnd, "2027-12-18");
  assert.equal(optPlan("2026-12-18", "2027-02-17").startOutside, true);
  assert.equal(optPlan("2026-12-18", "2027-02-16").startOutside, false);
  assert.equal(optPlan("2026-12-18", "2026-12-18").startOutside, true);
});

test("OPT never runs past 14 months after the program ends", () => {
  // A start well past the 60-day limit would otherwise run 12 months from that date.
  const p = optPlan("2026-05-15", "2026-09-01");
  assert.equal(p.startOutside, true);
  assert.equal(p.finishBy, "2027-07-15");
  assert.equal(p.optEnd, "2027-07-15");
});

test("the filing window says when it opens, how long is left, or how long ago it closed", () => {
  assert.deepEqual(windowState("2026-01-01", "2026-02-14", "2026-07-14"), { state: "before", days: 44 });
  assert.deepEqual(windowState("2026-07-14", "2026-02-14", "2026-07-14"), { state: "open", days: 0 });
  assert.deepEqual(windowState("2026-07-20", "2026-02-14", "2026-07-14"), { state: "after", days: 6 });
});
