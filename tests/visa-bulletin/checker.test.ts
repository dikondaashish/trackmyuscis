import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkDate,
  cutoffAt,
  isCurrent,
  lineHistory,
  lineHref,
  moveText,
  sameAsRest,
  spanText,
  VB_FIRST,
  VB_LATEST,
  VB_LINES,
  VB_MONTHS,
} from "../../src/lib/visa-bulletin.ts";

test("the data starts in January 2023 with one entry per month", () => {
  assert.equal(VB_FIRST, "2023-01");
  assert.ok(VB_LATEST >= "2026-12");
  VB_MONTHS.forEach((m, i) => {
    if (i === 0) return;
    const [y, mo] = VB_MONTHS[i - 1].split("-").map(Number);
    assert.equal(m, `${y + Math.floor(mo / 12)}-${String((mo % 12) + 1).padStart(2, "0")}`);
  });
});

test("December 2026 matches the bulletin as checked by hand for the blog post", () => {
  assert.equal(cutoffAt("final", "EB2", "india", "2026-12"), "2013-11-01");
  assert.equal(cutoffAt("filing", "EB2", "india", "2026-12"), "2015-01-15");
  assert.equal(cutoffAt("final", "EB2", "row", "2026-12"), "2025-04-01");
  assert.equal(cutoffAt("final", "EB1", "row", "2026-12"), "C");
  assert.equal(cutoffAt("filing", "F2A", "mexico", "2026-12"), "C");
  assert.equal(cutoffAt("final", "F4", "philippines", "2026-12"), "2009-05-15");
  assert.equal(cutoffAt("filing", "EB3", "philippines", "2026-12"), "2024-01-01");
});

test("a month outside the data has no cut-off", () => {
  assert.equal(cutoffAt("final", "EB2", "india", "2022-12"), null);
});

test("current means C, or a date strictly earlier than the cut-off", () => {
  assert.equal(isCurrent("C", "2026-01-01"), true);
  assert.equal(isCurrent("U", "2000-01-01"), false);
  assert.equal(isCurrent("2013-11-01", "2013-10-31"), true);
  assert.equal(isCurrent("2013-11-01", "2013-11-01"), false);
  assert.equal(isCurrent(null, "2013-01-01"), false);
});

test("checkDate says how far a date is from the cut-off and when it was first current", () => {
  const later = checkDate("final", "EB2", "india", "2015-02-01", "2026-12");
  assert.equal(later.current, false);
  assert.equal(later.gap, "1 year and 3 months");
  assert.equal(later.firstCurrent, null);

  const early = checkDate("final", "EB2", "india", "2012-06-01", "2026-12");
  assert.equal(early.current, true);
  assert.equal(early.gap, null);
  assert.ok(early.firstCurrent !== null && early.currentMonths > 0);

  // On the cut-off itself: not current, and no gap to report.
  assert.equal(checkDate("final", "EB2", "india", "2013-11-01", "2026-12").gap, null);
});

test("EB-2 India was unavailable in mid-2026 and that counts as not current", () => {
  assert.equal(cutoffAt("final", "EB2", "india", "2026-07"), "U");
  assert.equal(isCurrent(cutoffAt("final", "EB2", "india", "2026-07"), "2005-01-01"), false);
});

test("history is newest first and says how far each chart moved", () => {
  const rows = lineHistory("EB2", "india");
  assert.equal(rows[0].month, VB_LATEST);
  assert.equal(rows.at(-1)!.month, "2023-01");
  assert.equal(rows.at(-1)!.finalMove, null);
  // October 2026: from U back to a date is not a move we can measure.
  assert.equal(rows.find((r) => r.month === "2026-10")!.finalMove, null);
  assert.equal(moveText("2013-04-01", "2013-05-15"), "Forward 1 month");
  assert.equal(moveText("2014-07-15", "2013-09-01"), "Back 10 months");
  assert.equal(moveText("2020-01-01", "2020-01-01"), null);
  assert.equal(spanText("2020-01-01", "2020-01-12"), "11 days");
});

test("countries that always match get no page of their own", () => {
  assert.equal(sameAsRest("EB2", "mexico"), true);
  assert.equal(sameAsRest("EB3", "philippines"), false);
  assert.ok(VB_LINES.some((l) => l.slug === "eb2-india"));
  assert.ok(VB_LINES.some((l) => l.slug === "eb3-philippines"));
  assert.ok(!VB_LINES.some((l) => l.slug === "eb2-mexico"));
  assert.equal(lineHref("EB2", "mexico"), "/visa-bulletin/eb2-rest-of-world");
  assert.equal(lineHref("SR", "india"), null);
  assert.equal(new Set(VB_LINES.map((l) => l.slug)).size, VB_LINES.length);
});
