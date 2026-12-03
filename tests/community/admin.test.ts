import assert from "node:assert/strict";
import { test } from "node:test";
import { nextRun, REASONS, reasonLabel, took } from "../../src/lib/community-timelines/admin.ts";

test("the next run is the next 08:00 UTC", () => {
  assert.equal(nextRun(Date.parse("2026-12-03T07:59:00Z")).toISOString(), "2026-12-03T08:00:00.000Z");
  assert.equal(nextRun(Date.parse("2026-12-03T08:00:00Z")).toISOString(), "2026-12-04T08:00:00.000Z");
  assert.equal(nextRun(Date.parse("2026-12-31T20:00:00Z")).toISOString(), "2027-01-01T08:00:00.000Z");
});

test("run length reads as minutes and seconds", () => {
  assert.equal(took("2026-12-03T08:00:01Z", "2026-12-03T08:04:35Z"), "4 min 34 s");
  assert.equal(took("2026-12-03T08:00:00Z", "2026-12-03T08:00:52Z"), "52 s");
  assert.equal(took("2026-12-03T08:00:00Z", null), "Still running");
});

test("every reason the reader gives has a plain label", () => {
  for (const r of ["ambiguous_date", "short_timeline", "duration_mismatch", "multiple_cases", "suspected_duplicate", "readers_disagree", "legacy_unverified"]) {
    assert.ok(REASONS[r], r);
  }
  assert.equal(reasonLabel("something_new"), "something new");
});
