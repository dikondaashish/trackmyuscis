import assert from "node:assert/strict";
import { test } from "node:test";
import { byTopic, draw, failAt, outcome, poolFor, QUESTIONS, READING_WORDS, rulesFor, WRITING_WORDS } from "../../src/lib/civics.ts";

test("both official lists are complete and numbered in order", () => {
  assert.deepEqual(QUESTIONS["2025"].map((q) => q.n), Array.from({ length: 128 }, (_, i) => i + 1));
  assert.deepEqual(QUESTIONS["2008"].map((q) => q.n), Array.from({ length: 100 }, (_, i) => i + 1));
  for (const t of ["2025", "2008"] as const) {
    for (const q of QUESTIONS[t]) {
      assert.ok(q.a.length > 0, `${t} #${q.n} has answers`);
      assert.ok(!q.a.some((a) => /testupdates|65 years|\*$/.test(a)), `${t} #${q.n} has no stray text`);
    }
  }
});

test("each test marks exactly 20 questions for 65/20", () => {
  assert.equal(poolFor("2025", true).length, 20);
  assert.equal(poolFor("2008", true).length, 20);
  assert.deepEqual(
    poolFor("2025", true).map((q) => q.n),
    [2, 7, 12, 20, 30, 36, 38, 39, 44, 52, 61, 66, 74, 78, 86, 94, 113, 115, 121, 126],
  );
});

test("questions match USCIS word for word", () => {
  assert.equal(QUESTIONS["2025"][0].q, "What is the form of government of the United States?");
  assert.deepEqual(QUESTIONS["2025"][0].a, ["Republic", "Constitution-based federal republic", "Representative democracy"]);
  assert.equal(QUESTIONS["2025"][127].q, "What is Veterans Day?");
  assert.equal(QUESTIONS["2008"][0].q, "What is the supreme law of the land?");
  assert.deepEqual(QUESTIONS["2008"][6].a, ["twenty-seven (27)"]);
});

test("answers that change with elections come from the updates page", () => {
  assert.deepEqual(QUESTIONS["2025"][37].a, ["Donald J. Trump", "Donald Trump", "Trump"]);
  assert.equal(QUESTIONS["2025"][37].now, true);
  assert.deepEqual(QUESTIONS["2008"][45].a, ["Republican (Party)"]);
  assert.equal(QUESTIONS["2025"].filter((q) => q.now).length, 4);
  assert.deepEqual(QUESTIONS["2025"].filter((q) => q.varies).map((q) => q.n), [23, 29, 61, 62]);
});

test("the officer stops once you pass or can no longer pass", () => {
  const r = rulesFor("2025");
  assert.deepEqual(r, { pool: 128, asked: 20, pass: 12 });
  assert.equal(failAt(r), 9);
  assert.equal(outcome(12, 0, r), "passed");
  assert.equal(outcome(11, 8, r), null);
  assert.equal(outcome(11, 9, r), "failed");
  assert.equal(failAt(rulesFor("2008")), 5);
  assert.deepEqual(rulesFor("2008", true), { pool: 20, asked: 10, pass: 6 });
});

test("topics keep USCIS's order", () => {
  const topics = byTopic("2025");
  assert.equal(topics[0].topic, "Principles of American Government");
  assert.equal(topics.reduce((n, t) => n + t.questions.length, 0), 128);
  assert.equal(topics.at(-1)!.topic, "Holidays");
});

test("a draw has no repeats and can be fixed", () => {
  let seed = 1;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const picked = draw(QUESTIONS["2025"], 20, random);
  assert.equal(picked.length, 20);
  assert.equal(new Set(picked.map((q) => q.n)).size, 20);
});

test("reading and writing word lists are there", () => {
  assert.equal(READING_WORDS[0].group, "People");
  assert.ok(READING_WORDS.some((g) => g.words.includes("Abraham Lincoln")));
  assert.ok(WRITING_WORDS.some((g) => g.words.includes("Washington, D.C.")));
});
