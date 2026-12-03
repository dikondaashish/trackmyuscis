import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, addYears, daysAbroad, earliestFiling, snapshot } from "../../src/lib/naturalization.ts";

test("early filing opens 90 days before the anniversary (USCIS's own example)", () => {
  // Policy Manual 12 D.6: first meets 5 years on June 10, 2010 → earliest filing March 12, 2010.
  const a = earliestFiling({ path: "5", greenCard: "2005-06-10", trips: [], today: "2000-01-01" });
  assert.equal(a.anniversary, "2010-06-10");
  assert.equal(a.earlyOpen, "2010-03-12");
  assert.equal(a.earliest?.file, "2010-03-12");
  assert.equal(a.reason, "anniversary");
  assert.equal(a.clear, null);
});

test("travel days count as days in the U.S.", () => {
  assert.equal(daysAbroad({ left: "2010-01-01", back: "2011-01-02" }), 365);
  assert.equal(daysAbroad({ left: "2024-03-01", back: "2024-03-02" }), 0);
  assert.equal(daysAbroad({ left: "2024-03-01", back: "2024-03-10" }), 8);
});

test("a trip of a year or more: 4 years and 1 day, or 4 years and 6 months (USCIS's own example)", () => {
  // Policy Manual 12 D.3: left January 1, 2010, back January 2, 2011 → January 3, 2015 if the
  // presumption can be overcome, July 6, 2015 with no presumption at all.
  const a = earliestFiling({
    path: "5",
    greenCard: "2005-01-01",
    trips: [{ left: "2010-01-01", back: "2011-01-02" }],
    today: "2013-01-01",
  });
  assert.equal(a.earliest?.file, "2015-01-03");
  assert.equal(a.earliest?.longest, 364);
  assert.equal(a.reason, "trip");
  assert.equal(a.clear?.file, "2015-07-06");
  assert.equal(a.clear?.longest, 180);
});

test("a trip of more than 180 days asks a question but doesn't block filing", () => {
  const a = earliestFiling({
    path: "5",
    greenCard: "2015-01-01",
    trips: [{ left: "2017-12-01", back: "2018-08-01" }],
    today: "2015-01-01",
  });
  assert.equal(a.earliest?.file, "2019-10-03");
  assert.equal(a.earliest?.longest, 242);
  assert.equal(a.reason, "anniversary");
  // Clear once fewer than 181 of those days fall inside the 5 years before filing.
  assert.equal(a.clear?.file, "2023-02-02");
});

test("too few days in the U.S. pushes the date back to the first day with enough", () => {
  const trips = Array.from({ length: 6 }, (_, i) => {
    const left = addDays("2020-01-10", i * 180);
    return { left, back: addDays(left, 171) };
  });
  const a = earliestFiling({ path: "5", greenCard: "2020-01-01", trips, today: "2020-01-01" });
  assert.equal(a.reason, "presence");
  const f = a.earliest!.file;
  assert.ok(f > a.earlyOpen);
  assert.ok(a.earliest!.present >= 913);
  assert.ok(snapshot("5", "2020-01-01", trips, addDays(f, -1)).present < 913);
});

test("3-year path waits for 3 years of marriage to a citizen", () => {
  const married = earliestFiling({ path: "3", greenCard: "2022-01-01", trips: [], married: "2023-06-15", today: "2024-01-01" });
  assert.equal(married.earlyOpen, "2024-10-03");
  assert.equal(married.marriageReady, "2026-06-15");
  assert.equal(married.earliest?.file, "2026-06-15");
  assert.equal(married.reason, "marriage");

  const later = earliestFiling({
    path: "3",
    greenCard: "2022-01-01",
    trips: [],
    married: "2021-01-01",
    spouseCitizen: "2022-05-01",
    today: "2024-01-01",
  });
  assert.equal(later.marriageReady, "2025-05-01");
  assert.equal(later.earliest?.file, "2025-05-01");
  assert.equal(later.earliest?.present >= 548, true);
});

test("never earlier than today", () => {
  const a = earliestFiling({ path: "5", greenCard: "2015-01-01", trips: [], today: "2026-12-02" });
  assert.equal(a.earliest?.file, "2026-12-02");
  assert.equal(a.reason, "today");
});

test("February 29 anniversaries roll to March 1", () => {
  assert.equal(addYears("2020-02-29", 5), "2025-03-01");
  assert.equal(addYears("2020-02-29", 4), "2024-02-29");
});
