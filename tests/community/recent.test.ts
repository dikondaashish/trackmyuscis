import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MARGIN_DAYS,
  pickRecent,
  predictDecision,
  recentDecisions,
  type Candidate,
  type Criteria,
  type DecisionRow,
} from "../../src/lib/community-timelines/recent.ts";

const I485: Criteria = { form: "I-485", category: "i485-family", asksCategory: true, premiumOffered: false, premium: false, office: null };
const row = (source: Candidate["source"], receivedOn: string, decidedOn: string, more: Partial<Candidate> = {}): Candidate => ({
  source,
  category: "i485-family",
  premium: false,
  office: null,
  receivedOn,
  decidedOn,
  outcome: "approved",
  ...more,
});

test("3 tracked and 7 shared decisions are put together and listed by decision date", () => {
  const platform = [
    row("platform", "2026-03-01", "2026-11-18"),
    row("platform", "2026-02-10", "2026-10-02"),
    row("platform", "2025-12-01", "2026-08-15", { outcome: "denied" }),
  ];
  const reddit = [
    row("reddit", "2026-04-01", "2026-11-20"),
    row("reddit", "2026-03-15", "2026-11-05"),
    row("reddit", "2026-01-20", "2026-10-20"),
    row("reddit", "2026-02-01", "2026-09-30"),
    row("reddit", "2026-01-05", "2026-09-01"),
    row("reddit", "2025-11-11", "2026-07-30"),
    row("reddit", "2025-10-01", "2026-07-01"),
  ];
  // Older ones that must not push a newer one out, whatever the source.
  const older = [row("platform", "2025-01-01", "2025-12-01"), row("reddit", "2025-02-01", "2026-01-15")];
  const r = pickRecent(I485, [...older, ...reddit, ...platform]);
  assert.equal(r.state, "ok");
  if (r.state !== "ok") return;
  assert.deepEqual(
    r.rows.map((x) => `${x.decidedOn} ${x.source}`),
    [
      "2026-11-20 reddit",
      "2026-11-18 platform",
      "2026-11-05 reddit",
      "2026-10-20 reddit",
      "2026-10-02 platform",
      "2026-09-30 reddit",
      "2026-09-01 reddit",
      "2026-08-15 platform",
      "2026-07-30 reddit",
      "2026-07-01 reddit",
    ],
  );
  assert.equal(r.rows.filter((x) => x.source === "platform").length, 3);
  assert.equal(r.rows.filter((x) => x.source === "reddit").length, 7);
  assert.equal(r.matches, 12);
  // Waits, in days: 233 262 235 273 234 241 239 257 261 273 -> sorted middle two are 241 and 257.
  assert.deepEqual(
    r.rows.map((x) => x.days),
    [233, 262, 235, 273, 234, 241, 239, 257, 261, 273],
  );
  assert.equal(r.median, 249);
  assert.equal(r.rows[7].outcome, "denied");
  assert.equal(`${r.from} ${r.to}`, "2026-07-01 2026-11-20");
});

test("two matches: both shown, no median", () => {
  const r = pickRecent(I485, [row("reddit", "2026-04-01", "2026-11-20"), row("platform", "2026-03-01", "2026-11-18")]);
  assert.equal(r.state === "ok" && r.rows.length, 2);
  assert.equal(r.state === "ok" && r.median, null);
});

test("five matches is the first count that gets a median", () => {
  const five = [100, 110, 120, 130, 140].map((d, i) => row("reddit", "2026-01-01", new Date(Date.UTC(2026, 0, 1 + d + i)).toISOString().slice(0, 10)));
  const r = pickRecent(I485, five);
  assert.equal(r.state === "ok" && r.median, 122);
  assert.equal(pickRecent(I485, five.slice(0, 4)).state === "ok" && (pickRecent(I485, five.slice(0, 4)) as { median: number | null }).median, null);
});

test("zero matches is an empty list, not an error", () => {
  const r = pickRecent(I485, [row("reddit", "2026-04-01", "2026-11-20", { category: "i485-employment" })]);
  assert.deepEqual(r.state === "ok" && [r.rows.length, r.matches, r.median, r.from], [0, 0, null, null]);
});

test("a database failure is an error, never 'zero matching cases'", async () => {
  const ok = async () => [row("platform", "2026-03-01", "2026-11-18")];
  const broken = async (): Promise<Candidate[]> => {
    throw new Error("connection refused");
  };
  assert.deepEqual(await recentDecisions(I485, { platform: ok, shared: broken }), { state: "error" });
  assert.deepEqual(await recentDecisions(I485, { platform: broken, shared: ok }), { state: "error" });
  const fine = await recentDecisions(I485, { platform: ok, shared: async () => [] });
  assert.equal(fine.state === "ok" && fine.rows.length, 1);
});

test("another kind of case never fills the list, and an unknown kind is not a match", () => {
  const r = pickRecent(I485, [
    row("reddit", "2026-04-01", "2026-11-20", { category: "i485-employment" }),
    row("reddit", "2026-04-01", "2026-11-19", { category: null }),
    row("reddit", "2026-04-01", "2026-11-18"),
  ]);
  assert.deepEqual(r.state === "ok" && r.rows.map((x) => x.decidedOn), ["2026-11-18"]);
  assert.deepEqual(pickRecent({ ...I485, category: null }, [row("reddit", "2026-04-01", "2026-11-18")]), { state: "needs_category" });
});

test("unknown premium is never read as regular", () => {
  const h1b: Criteria = { form: "I-129", category: "i129-h1b-extension", asksCategory: true, premiumOffered: true, premium: false, office: null };
  const c = (premium: boolean | null, decidedOn: string) => row("reddit", "2026-03-01", decidedOn, { category: "i129-h1b-extension", premium });
  const regular = pickRecent(h1b, [c(false, "2026-10-01"), c(null, "2026-10-02"), c(true, "2026-03-12"), c(null, "2026-10-03")]);
  assert.deepEqual(regular.state === "ok" && regular.rows.map((x) => x.decidedOn), ["2026-10-01"]);
  assert.deepEqual(regular.state === "ok" && regular.setAside, { premiumUnknown: 2, otherProcessing: 1, otherOffice: 0 });
  const premium = pickRecent({ ...h1b, premium: true }, [c(false, "2026-10-01"), c(null, "2026-10-02"), c(true, "2026-03-12")]);
  assert.deepEqual(premium.state === "ok" && premium.rows.map((x) => x.decidedOn), ["2026-03-12"]);
});

test("the office is compared only when both sides give one", () => {
  const mine = { ...I485, office: "SNJ" };
  const r = pickRecent(mine, [
    row("reddit", "2026-04-01", "2026-11-20", { office: "SNJ" }),
    row("reddit", "2026-04-01", "2026-11-19", { office: null }),
    row("reddit", "2026-04-01", "2026-11-18", { office: "DAL" }),
  ]);
  assert.deepEqual(r.state === "ok" && r.rows.map((x) => `${x.decidedOn} ${x.office}`), ["2026-11-20 SNJ", "2026-11-19 null"]);
  assert.equal(r.state === "ok" && r.setAside.otherOffice, 1);
  const noOffice = pickRecent(I485, [row("reddit", "2026-04-01", "2026-11-18", { office: "DAL" })]);
  assert.equal(noOffice.state === "ok" && noOffice.rows.length, 1);
});

test("days are whole calendar days", () => {
  const r = pickRecent(I485, [row("platform", "2026-03-07", "2026-03-09"), row("reddit", "2025-12-31", "2026-01-01")]);
  assert.deepEqual(r.state === "ok" && r.rows.map((x) => x.days), [2, 1]);
});

const waits = (...days: number[]): DecisionRow[] =>
  days.map((d) => ({ source: "reddit", receivedOn: "2026-01-01", decidedOn: "2026-06-01", days: d, outcome: "approved", office: null }));

test("the prediction is the received date plus the median wait plus 3 extra days", () => {
  assert.equal(MARGIN_DAYS, 3);
  // Two matches of 164 and 209 days: median 186.5, rounded to 187, plus 3 is 190 days after May 27.
  const p = predictDecision(waits(209, 164), "2026-05-27", 188);
  assert.deepEqual(p, { kind: "date", on: "2026-12-03", typical: 187, margin: 3, total: 190, cases: 2, shortest: 164, longest: 209 });
});

test("ten matches: the median of the ten, plus 3", () => {
  const p = predictDecision(waits(233, 262, 235, 273, 234, 241, 239, 257, 261, 273), "2026-03-01", 100);
  assert.equal(p?.typical, 249);
  assert.equal(p?.total, 252);
  assert.equal(p?.on, "2026-11-08");
});

test("one match is enough, and says so in the count", () => {
  const p = predictDecision(waits(120), "2026-01-01", 10);
  assert.deepEqual([p?.cases, p?.typical, p?.on, p?.kind], [1, 120, "2026-05-04", "date"]);
});

test("once the predicted day has passed it is 'any day now', and past every match 'taking longer'", () => {
  assert.equal(predictDecision(waits(209, 164), "2026-05-27", 190)?.kind, "date", "the predicted day itself is still a date");
  assert.equal(predictDecision(waits(209, 164), "2026-05-27", 191)?.kind, "soon");
  assert.equal(predictDecision(waits(209, 164), "2026-05-27", 212)?.kind, "soon");
  assert.equal(predictDecision(waits(209, 164), "2026-05-27", 213)?.kind, "late");
});

test("no matches or no received date: no prediction", () => {
  assert.equal(predictDecision([], "2026-05-27", 10), null);
  assert.equal(predictDecision(waits(100), "not a date", 10), null);
});
