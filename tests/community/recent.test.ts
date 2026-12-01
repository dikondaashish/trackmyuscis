import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MARGIN_DAYS,
  pickRecent,
  predictDecision,
  engineCandidates,
  recentDecisions,
  withoutTwins,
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

const STEM: Criteria = { form: "I-765", category: "c3c", asksCategory: true, premiumOffered: true, premium: false, office: null };
const engineSends = {
  regular: {
    total: 78,
    cases: [
      { received: "2026-06-10", decided: "2026-11-28", outcome: "approved" },
      { received: "2026-06-01", decided: "2026-11-25", outcome: "approved" },
      { received: "2026-05-20", decided: "2026-11-20", outcome: "denied" },
    ],
  },
  premium: { total: 1, cases: [{ received: "2026-10-01", decided: "2026-10-20", outcome: "approved" }] },
};

test("the engine's decided cases become platform-tracked candidates, with the count of those it didn't send", () => {
  const t = engineCandidates(engineSends, "c3c", false);
  assert.equal(t.candidates.length, 4);
  assert.ok(t.candidates.every((c) => c.source === "platform" && c.category === "c3c" && c.office === null));
  assert.deepEqual(
    t.candidates.map((c) => c.premium),
    [false, false, false, true],
  );
  assert.equal(t.more, 75);
  // For a premium case, the count that goes with it is the premium one.
  assert.equal(engineCandidates(engineSends, "c3c", true).more, 0);
});

test("anything the engine sends that isn't two dates and an outcome is left out", () => {
  const odd = {
    regular: {
      total: 5,
      cases: [
        { received: "2026-06-10", decided: "2026-11-28", outcome: "approved" },
        { received: "2026-06-10", decided: "2026-11-28", outcome: "withdrawn" },
        { received: "2026-02-30", decided: "2026-11-28", outcome: "approved" },
        { received: "2026-06-10", outcome: "approved" },
        null,
      ],
    },
    premium: "nothing",
  };
  const t = engineCandidates(odd, "c3b", false);
  assert.equal(t.candidates.length, 1);
  assert.equal(t.more, 4);
  for (const nothing of [undefined, null, "x", {}, { regular: {} }]) assert.deepEqual(engineCandidates(nothing, "c3b", false), { candidates: [], more: 0 });
});

test("engine, tracked and shared decisions are listed together and the count includes those not sent", async () => {
  const r = await recentDecisions(STEM, {
    platform: async () => [row("platform", "2026-06-05", "2026-11-26", { category: "c3c" })],
    shared: async () => [
      row("reddit", "2026-04-01", "2026-10-27", { category: "c3c" }),
      row("reddit", "2026-05-01", "2026-11-22", { category: "c3c", premium: null }),
    ],
    engine: async () => engineCandidates(engineSends, "c3c", false),
  });
  assert.equal(r.state, "ok");
  if (r.state !== "ok") return;
  assert.deepEqual(
    r.rows.map((x) => `${x.decidedOn} ${x.source} ${x.days}`),
    ["2026-11-28 platform 171", "2026-11-26 platform 174", "2026-11-25 platform 177", "2026-11-20 platform 184", "2026-10-27 reddit 209"],
  );
  // 5 listed + 75 the engine holds beyond the ones it sent; the premium case and the unknown one are set aside.
  assert.equal(r.matches, 80);
  assert.equal(r.median, 177);
  assert.deepEqual(r.setAside, { premiumUnknown: 1, otherProcessing: 1, otherOffice: 0 });
  // The prediction then rests on those five: 177 days + 3.
  const p = predictDecision(r.rows, "2026-09-01", 91);
  assert.equal(p?.on, "2027-02-28");
  assert.equal(p?.cases, 5);
});

test("a case tracked here and by the engine counts once", async () => {
  const ours = [row("platform", "2026-06-01", "2026-11-25", { category: "c3c" })];
  const theirs = engineCandidates(engineSends, "c3c", false).candidates;
  assert.equal(withoutTwins(theirs, ours).length, 3);
  // One of ours removes one of theirs, not every case with those dates.
  const twice = [...theirs, { ...theirs[1] }];
  assert.equal(withoutTwins(twice, ours).length, 4);
  // A different outcome or kind is a different case.
  assert.equal(withoutTwins(theirs, [row("platform", "2026-06-01", "2026-11-25", { category: "c3c", outcome: "denied" })]).length, 4);
  assert.equal(withoutTwins(theirs, [row("platform", "2026-06-01", "2026-11-25", { category: "c3b" })]).length, 4);

  const r = await recentDecisions(STEM, { platform: async () => ours, shared: async () => [], engine: async () => ({ candidates: theirs, more: 75 }) });
  assert.equal(r.state === "ok" && r.rows.length, 3);
  assert.equal(r.state === "ok" && r.matches, 78);
});

test("an engine that can't be read is an error, not a list made from the few cases left", async () => {
  const r = await recentDecisions(STEM, {
    platform: async () => [row("platform", "2026-06-05", "2026-11-26", { category: "c3c" })],
    shared: async () => [],
    engine: async () => {
      throw new Error("no answer");
    },
  });
  assert.deepEqual(r, { state: "error" });
});
