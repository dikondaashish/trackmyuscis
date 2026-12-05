import assert from "node:assert/strict";
import { test } from "node:test";
import { cspa, eadRenewFrom, fileByForDecision, i751Window, i90From, l1End, unemployment, yearsBetween } from "../../src/lib/more-tools.ts";
import { aboutMonths, addYm, greenCardWait } from "../../src/lib/green-card-wait.ts";
import { checkCip, normalizeCip, searchCips, STEM_CIPS } from "../../src/lib/stem-cip.ts";

test("unemployment: every day with no job counts, weekends too, from the OPT start", () => {
  // No job at all: 10 days used on the 10th day.
  assert.deepEqual(unemployment("2026-06-01", "2026-06-10", [], false), {
    used: 10,
    limit: 90,
    left: 80,
    working: false,
    limitDay: "2026-08-29",
  });
  // Job from June 21 still going: 20 days used, paused.
  const u = unemployment("2026-06-01", "2026-09-01", [{ start: "2026-06-21", end: null }], false);
  assert.equal(u.used, 20);
  assert.equal(u.working, true);
  assert.equal(u.limitDay, null);
  // Two jobs with a 10-day gap, overlapping jobs not counted twice.
  const two = unemployment(
    "2026-06-01",
    "2026-07-31",
    [
      { start: "2026-06-01", end: "2026-06-30" },
      { start: "2026-06-15", end: "2026-06-20" },
      { start: "2026-07-11", end: null },
    ],
    true,
  );
  assert.equal(two.used, 10);
  assert.equal(two.limit, 150);
  // A job that began before OPT counts only from the OPT start.
  assert.equal(unemployment("2026-06-01", "2026-06-30", [{ start: "2026-01-01", end: "2026-06-10" }], false).used, 20);
  // Before OPT starts: nothing used yet.
  assert.equal(unemployment("2026-06-01", "2026-05-01", [], false).used, 0);
  // Limit reached.
  assert.equal(unemployment("2026-01-01", "2026-12-31", [], false).left, 0);
});

test("renewal windows", () => {
  assert.equal(eadRenewFrom("2027-06-30"), "2027-01-01");
  assert.equal(fileByForDecision("2027-12-15", 16), "2026-08-15");
  assert.deepEqual(i751Window("2027-03-01"), {
    opens: "2026-12-01",
    closes: "2027-03-01",
  });
  assert.equal(i90From("2027-08-31"), "2027-02-28");
});

test("L-1 limits, less H time", () => {
  assert.equal(l1End("2020-01-15", "a").maxOut, "2027-01-14");
  assert.equal(l1End("2020-01-15", "b").maxOut, "2025-01-14");
  assert.equal(l1End("2020-01-15", "b", 14).maxOut, "2024-12-31");
});

test("CSPA age: age at visa availability minus pending time", () => {
  assert.equal(yearsBetween("2005-03-10", "2026-03-09"), 20);
  assert.equal(yearsBetween("2005-03-10", "2026-03-10"), 21);
  // Born 2005-03-10; petition pending 400 days; visa available 2026-04-01 (already 21).
  const r = cspa(
    {
      birth: "2005-03-10",
      filed: "2022-01-01",
      approved: "2023-02-05",
      current: "2026-04-01",
    },
    "2026-12-05",
  );
  assert.equal(r.pendingDays, 400);
  assert.equal(r.available, "2026-04-01");
  assert.equal(r.cspaAge, 19);
  assert.equal(r.under21, true);
  assert.equal(r.seekBy, "2027-04-01");
  assert.equal(r.ageOutDay, "2027-04-14");
  // Available later than the age-out day: 21 or older.
  const late = cspa(
    {
      birth: "2005-03-10",
      filed: "2022-01-01",
      approved: "2023-02-05",
      current: "2027-05-01",
    },
    "2026-12-05",
  );
  assert.equal(late.under21, false);
  // Approval later than the current date: available on approval.
  assert.equal(
    cspa(
      {
        birth: "2010-01-01",
        filed: "2025-01-01",
        approved: "2026-06-01",
        current: "2026-01-01",
      },
      "2026-12-05",
    ).available,
    "2026-06-01",
  );
  // Not available yet: no age, but the age-out day uses pending time so far.
  const pending = cspa({ birth: "2010-01-01", filed: "2025-12-05", approved: null, current: null }, "2026-12-05");
  assert.equal(pending.cspaAge, null);
  assert.equal(pending.pendingDays, 365);
  assert.equal(pending.ageOutDay, "2032-01-01");
});

test("green card wait: current, estimate range, month math", () => {
  assert.equal(addYm("2026-12", 1), "2027-01");
  assert.equal(addYm("2026-12", 25), "2029-01");
  assert.equal(aboutMonths(8), "about 8 months");
  assert.equal(aboutMonths(42), "about 3½ years");
  assert.equal(greenCardWait("EB2", "india", "2000-01-01").kind, "current");
  const w = greenCardWait("EB2", "india", "2024-01-01");
  assert.ok(w.kind === "estimate" || w.kind === "stalled");
  if (w.kind === "estimate") {
    assert.ok(w.soonest > 0 && w.soonest <= w.latestEstimate);
    assert.ok(w.soonestMonth <= w.latestMonth);
  }
});

test("STEM CIP list lookup", () => {
  assert.equal(STEM_CIPS.length, 540);
  assert.equal(normalizeCip("110701"), "11.0701");
  assert.deepEqual(checkCip("11.0701"), {
    kind: "listed",
    code: "11.0701",
    title: "Computer Science",
  });
  assert.equal(checkCip("14.0001")?.kind, "series");
  assert.equal(checkCip("52.0201")?.kind, "not-listed");
  assert.equal(checkCip("11.07"), null);
  assert.ok(searchCips("data science").some((c) => c.code === "30.7001"));
});

test("wait range in plain words", async () => {
  const { rangeText } = await import("../../src/lib/green-card-wait.ts");
  assert.equal(rangeText(162, 192), "About 13½ to 16 years");
  assert.equal(rangeText(8, 8), "About 8 months");
  assert.equal(rangeText(8, 12), "About 8 to 12 months");
  assert.equal(rangeText(10, 30), "About 10 months to 2½ years");
});
