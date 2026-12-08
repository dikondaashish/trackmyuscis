import assert from "node:assert/strict";
import { test } from "node:test";
import { heldEveryTime, moved, outlook, outlookRows, pastMoveHead, pastMoveRows, rangeText, recordRows } from "../../src/lib/visa-bulletin-outlook.ts";

// Every case names its target, so the answers are worked out from the December 2026 bulletin and
// stay the same when newer bulletins are added to the data.

test("same-month moves are the three earlier Januaries, each measured from its December", () => {
  const o = outlook("final", "EB2", "india", "2027-01");
  assert.deepEqual(
    o.sameMonth.map((m) => m.month),
    ["2024-01", "2025-01", "2026-01"],
  );
  // The January 2026 bulletin moved EB-2 India from May 15 to July 15, 2013.
  assert.equal(o.sameMonth[2].days, 61);
  assert.equal(o.sameMonth[2].text, "+2 mo");
  assert.deepEqual(pastMoveHead("2027-01"), ["Jan 2024", "Jan 2025", "Jan 2026"]);
  assert.equal(o.base, "2026-12");
});

test("a moved date lands on a day the bulletin uses", () => {
  assert.equal(moved("2013-11-01", 60), "2014-01-01"); // December 31 → January 1
  assert.equal(moved("2013-11-01", 61), "2014-01-01");
  assert.equal(moved("2023-08-01", 10), "2023-08-08"); // the 11th is nearer the 8th than the 15th
  assert.equal(moved("2025-04-01", 17), "2025-04-15"); // the 18th: three days from the 15th, four from the 22nd
  assert.equal(moved("2024-06-15", 7), "2024-06-22");
  assert.equal(moved("2024-06-15", 0), "2024-06-15");
  assert.equal(moved("2014-03-01", -3), "2014-03-01"); // February 26 is nearer March 1 than February 22
});

test("three equal Januaries give one date", () => {
  // EB-2 India moved two months in each of the last three Januaries (60, 61 and 61 days).
  const o = outlook("final", "EB2", "india", "2027-01");
  assert.equal(o.now, "2013-11-01");
  assert.deepEqual(o.sameMonth.map((m) => m.days), [60, 61, 61]);
  assert.deepEqual(o.range, { low: "2014-01-01", high: "2014-01-01" });
  assert.equal(rangeText(o), "Jan 1, 2014");
});

test("a January that held shows as no move at the low end", () => {
  const o = outlook("final", "EB1", "china", "2027-01");
  assert.deepEqual(o.sameMonth.map((m) => m.text), ["+4 mo", "None", "+10 days"]);
  assert.equal(rangeText(o), "No move to Dec 15, 2023");
});

test("a range inside one year names the year once", () => {
  assert.equal(rangeText(outlook("final", "EB2", "row", "2027-01")), "Apr 15 to Jul 22, 2025");
  assert.equal(rangeText(outlook("final", "EB2", "china", "2027-01")), "Nov 1, 2021 to Jan 1, 2022");
});

test("a line that never moved in January reads no move", () => {
  assert.equal(rangeText(outlook("final", "F4", "mexico", "2027-01")), "No move");
});

test("a date past the start of the target month reads Current", () => {
  // F2A is within weeks of today, so last January's eight-month move would pass January 1, 2027.
  assert.equal(rangeText(outlook("final", "F2A", "row", "2027-01")), "No move to Current");
});

test("a line with no date now has no range", () => {
  const o = outlook("final", "EB1", "row", "2027-01");
  assert.equal(o.now, "C");
  assert.equal(o.range, null);
  assert.equal(rangeText(o), "Current now");
});

test("the twelve-bulletin record adds up to twelve and counts months without a date", () => {
  for (const [category, country] of [["EB2", "india"], ["EB3", "row"], ["F4", "row"], ["EB2", "row"]] as const) {
    const { year } = outlook("final", category, country, "2027-01");
    assert.equal(year.forward + year.held + year.back + year.noDate, 12);
  }
  // EB-2 India: one move back in June 2026, then unavailable from July to September. Going
  // unavailable, staying so twice and getting a date again are four bulletins without a measure.
  const { year } = outlook("final", "EB2", "india", "2027-01");
  assert.equal(year.back, 1);
  assert.equal(year.noDate, 4);
  assert.equal(year.net, "+5 mo");
});

test("table rows link a line to its page and keep the label for lines without one", () => {
  const lines = [
    { label: "EB-2 India", category: "EB2", country: "india" },
    { label: "F4 Mexico", category: "F4", country: "mexico" },
  ] as const;
  assert.deepEqual(outlookRows([...lines], "2027-01"), [
    ["[EB-2 India](/visa-bulletin/eb2-india)", "Nov 1, 2013", "Jan 1, 2014"],
    ["[F4 Mexico](/visa-bulletin/f4-mexico)", "Apr 22, 2001", "No move"],
  ]);
  assert.deepEqual(pastMoveRows([...lines], "2027-01"), [
    ["EB-2 India", "+2 mo", "+2 mo", "+2 mo"],
    ["F4 Mexico", "None", "None", "None"],
  ]);
  assert.deepEqual(recordRows([...lines], "2027-01"), [
    ["EB-2 India", "3", "4", "1", "4", "+5 mo"],
    ["F4 Mexico", "1", "11", "0", "0", "+14 days"],
  ]);
  assert.deepEqual(heldEveryTime([...lines], "2027-01"), ["F4 Mexico"]);
});
