import assert from "node:assert/strict";
import { test } from "node:test";
import { decidedCohort } from "../../src/lib/community-timelines/cohort.ts";
import { dayOf, isoDay } from "../../src/lib/community-timelines/days.ts";
import { decisionsFor, type Candidate, type Criteria, type DecisionRow } from "../../src/lib/community-timelines/recent.ts";
import { MIN_APPROVED, caseCharts, decisionOdds, shapeFor } from "../../src/lib/case-charts.ts";

const TODAY = dayOf("2026-12-01")!;
const DAY_MS = 86_400_000;

/** A decided case that took `days`, decided `ago` days before TODAY. */
const decided = (days: number, ago = 10, more: Partial<DecisionRow> = {}): DecisionRow => ({
  source: "reddit",
  receivedOn: isoDay(TODAY - ago - days),
  decidedOn: isoDay(TODAY - ago),
  days,
  outcome: "approved",
  office: null,
  ...more,
});

test("only decisions from the last 12 months are counted, by where they came from", () => {
  const cohort = decidedCohort(
    [
      decided(100),
      decided(120, 364),
      decided(140, 365), // a year and a day back: out
      decided(160, 900), // long ago: out
      decided(90, -3), // dated after today: out
      decided(150, 30, { source: "platform" }),
      decided(200, 30, { outcome: "denied" }),
    ],
    TODAY,
  );
  assert.equal(cohort.size, 4);
  assert.equal(cohort.approvals, 3);
  assert.equal(cohort.shared, 3);
  assert.equal(cohort.tracked, 1);
});

test("each point counts who was still undecided before and after that day", () => {
  const cohort = decidedCohort([decided(50), decided(50), decided(80, 20, { outcome: "denied" }), decided(120)], TODAY);
  assert.deepEqual(cohort.points, [
    [0, 4, 4, 0, 0],
    [50, 4, 2, 2, 0],
    [80, 2, 1, 0, 1],
    [120, 1, 0, 1, 0],
  ]);
});

test("the odds are the plain share of decided cases that took longer, approved within the next days", () => {
  // 60 cases, one decided on each of days 101 to 160; every fifth one denied.
  const rows = Array.from({ length: 60 }, (_, i) => decided(101 + i, 5 + (i % 50), { outcome: i % 5 === 4 ? "denied" : "approved" }));
  const cohort = decidedCohort(rows, TODAY);
  const start = (TODAY - 110) * DAY_MS;
  const odds = decisionOdds(cohort, start, false, TODAY * DAY_MS);
  assert.ok(odds);
  assert.equal(odds.waited, 110);
  // Days 111 to 160 are still to come for this case: 50 cases.
  assert.equal(odds.cases, 50);
  // Within 30 days: days 111 to 140, 30 cases, 6 of them denied.
  const within30 = odds.horizons.find((h) => h.days === 30)!;
  assert.ok(Math.abs(within30.approved - 24 / 50) < 1e-9);
  assert.ok(Math.abs(within30.other - 6 / 50) < 1e-9);
  // Past day 146 fewer than 15 cases are left, so nothing is said about 90 days.
  assert.equal(odds.horizons.find((h) => h.days === 90), undefined);
});

test("a case that has waited less than the fastest decided case still gets odds", () => {
  const rows = Array.from({ length: 40 }, (_, i) => decided(60 + i));
  const odds = decisionOdds(decidedCohort(rows, TODAY), (TODAY - 20) * DAY_MS, false, TODAY * DAY_MS);
  assert.ok(odds);
  assert.equal(odds.cases, 40);
  assert.equal(odds.horizons[0].approved, 0);
});

test("too few decided cases past this one's day: no odds at all", () => {
  const rows = Array.from({ length: 40 }, (_, i) => decided(60 + i));
  assert.equal(decisionOdds(decidedCohort(rows, TODAY), (TODAY - 90) * DAY_MS, false, TODAY * DAY_MS), null);
});

test("bands are round steps around the middle wait, and the bars fit the spread", () => {
  // Middle wait 159 days, spread 60 to 725 days.
  const waits = [60, 90, 120, 140, 159, 159, 170, 200, 300, 725];
  const shape = shapeFor(decidedCohort(waits.map((d) => decided(d)), TODAY));
  assert.ok(shape);
  assert.deepEqual(
    shape.bands.map((b) => b.label),
    ["Under 120 days", "120–149 days", "150–179 days", "180–209 days", "210+ days"],
  );
  // Nine in ten are done by day 300: 14-day bars, and one last bar from day 308 for the 725-day case.
  assert.equal(shape.binDays, 14);
  assert.equal(shape.tailFrom, 308);

  // A fast kind of case: middle wait 12 days.
  const fast = shapeFor(decidedCohort([5, 8, 11, 12, 13, 15, 20, 40].map((d) => decided(d)), TODAY));
  assert.deepEqual(fast?.bands.map((b) => b.label), ["Under 7 days", "7–13 days", "14–20 days", "21–27 days", "28+ days"]);
  assert.equal(fast?.binDays, 3);
  assert.equal(fast?.tailFrom, undefined);
});

test("very long cases share one last bar, and a case past it is marked there", () => {
  const waits = [...Array.from({ length: 36 }, (_, i) => 100 + i * 2), 400, 500, 600, 700];
  const cohort = decidedCohort(waits.map((d) => decided(d)), TODAY);
  const shape = shapeFor(cohort)!;
  assert.equal(shape.binDays, 3);
  assert.equal(shape.tailFrom, 171);
  const charts = caseCharts(cohort, false, (TODAY - 450) * DAY_MS, TODAY * DAY_MS, shape)!;
  assert.equal(charts.tailFrom, 171);
  assert.deepEqual(charts.bins.at(-1), { from: 171, cases: 4 });
  assert.equal(charts.bins.reduce((n, b) => n + b.cases, 0), 40);
  // The bars never run past the last one, however long this case has waited.
  assert.equal(charts.bins.at(-1)!.from, 171);
});

test("the charts need the same 30 approved cases as the tracked ones, and mark this case's day", () => {
  const few = decidedCohort(Array.from({ length: MIN_APPROVED - 1 }, (_, i) => decided(100 + i)), TODAY);
  assert.equal(caseCharts(few, false, (TODAY - 110) * DAY_MS, TODAY * DAY_MS, shapeFor(few)), null);

  const enough = decidedCohort(Array.from({ length: 40 }, (_, i) => decided(100 + i)), TODAY);
  const charts = caseCharts(enough, false, (TODAY - 110) * DAY_MS, TODAY * DAY_MS, shapeFor(enough));
  assert.ok(charts);
  assert.equal(charts.approved, 40);
  assert.equal(charts.waited, 110);
  // Days 100 to 110: 11 of 40.
  assert.equal(charts.byYourDay, 11 / 40);
  assert.equal(charts.ring.reduce((n, slice) => n + slice.cases, 0), 40);
});

test("the pool for the charts is every match we hold in full, without the engine's newest few", async () => {
  const criteria: Criteria = { form: "I-485", category: "i485-family", asksCategory: true, premiumOffered: false, premium: false, office: null };
  const candidate = (source: Candidate["source"], i: number, more: Partial<Candidate> = {}): Candidate => ({
    source,
    category: "i485-family",
    premium: false,
    office: null,
    receivedOn: isoDay(TODAY - 200 - i),
    decidedOn: isoDay(TODAY - 20 - i),
    outcome: "approved",
    ...more,
  });
  const { recent, pool } = await decisionsFor(criteria, {
    platform: async () => [candidate("platform", 1), candidate("platform", 2)],
    shared: async () => [...Array.from({ length: 15 }, (_, i) => candidate("reddit", 3 + i)), candidate("reddit", 40, { category: "i485-employment" })],
    engine: async () => ({ candidates: [candidate("platform", 0, { receivedOn: isoDay(TODAY - 300) })], more: 500 }),
  });
  assert.equal(recent.state, "ok");
  if (recent.state !== "ok") return;
  assert.equal(recent.rows.length, 10);
  assert.equal(recent.matches, 18 + 500);
  assert.equal(pool.length, 17);
  assert.equal(pool.filter((r) => r.source === "reddit").length, 15);

  const failed = await decisionsFor(criteria, { platform: async () => [], shared: async () => Promise.reject(new Error("down")) });
  assert.deepEqual(failed, { recent: { state: "error" }, pool: [], wide: [] });
});

test("a wider group feeds the charts only: the list and the exact pool still match the exact kind", async () => {
  const criteria: Criteria = { form: "I-129", category: "i129-h1b-cos", asksCategory: true, premiumOffered: true, premium: true, office: null };
  const candidate = (category: string, i: number, more: Partial<Candidate> = {}): Candidate => ({
    source: "reddit",
    category,
    premium: true,
    office: null,
    receivedOn: isoDay(TODAY - 40 - i),
    decidedOn: isoDay(TODAY - 20 - i),
    outcome: "approved",
    ...more,
  });
  const shared = [
    ...Array.from({ length: 4 }, (_, i) => candidate("i129-h1b-cos", i)),
    ...Array.from({ length: 6 }, (_, i) => candidate("i129-h1b-extension", 10 + i)),
    candidate("i129-o1", 20, { premium: false }),
    candidate("i129-o1", 21, { premium: null }),
    candidate("i129-tn", 22),
  ];
  const { recent, pool, wide } = await decisionsFor(criteria, { platform: async () => [], shared: async () => shared }, ["i129-h1b-cos", "i129-h1b-extension", "i129-o1"]);
  assert.equal(recent.state, "ok");
  if (recent.state !== "ok") return;
  assert.equal(recent.matches, 4);
  assert.equal(pool.length, 4);
  // Same processing only, and only the kinds named: regular, unknown and TN cases stay out.
  assert.equal(wide.length, 10);

  const none = await decisionsFor(criteria, { platform: async () => [], shared: async () => shared });
  assert.deepEqual(none.wide, []);
});
