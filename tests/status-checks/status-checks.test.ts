import assert from "node:assert/strict";
import { test } from "node:test";
import { cptTotals, familyCategory, jobChange, travelCheck } from "../../src/lib/status-checks.ts";

test("job change: 180 days after the I-485 filing, with an approved I-140", () => {
  assert.deepEqual(jobChange("2026-01-01", "2026-12-05", "approved", true), { kind: "ready", since: "2026-06-30" });
  assert.deepEqual(jobChange("2026-10-01", "2026-12-05", "approved", true), { kind: "wait", from: "2027-03-30", daysLeft: 115 });
  assert.deepEqual(jobChange("2026-01-01", "2026-12-05", "pending", true), { kind: "pending-i140", from: "2026-06-30" });
  assert.deepEqual(jobChange("2026-01-01", "2026-12-05", "revoked", true), { kind: "no", reason: "revoked" });
  assert.deepEqual(jobChange("2026-01-01", "2026-12-05", "approved", false), { kind: "no", reason: "different-job" });
});

test("travel: days abroad and the 6-month and 1-year lines", () => {
  const t = travelCheck("2026-01-01", "2026-03-01");
  assert.equal(t.days, 58);
  assert.equal(t.risk, "short");
  assert.equal(t.sixMonthsOn, "2026-07-01");
  assert.equal(t.yearOn, "2027-01-01");
  assert.equal(travelCheck("2026-01-01", "2026-07-01").risk, "short"); // 180 days abroad
  assert.equal(travelCheck("2026-01-01", "2026-07-02").risk, "long"); // 181
  assert.equal(travelCheck("2026-01-01", "2027-01-02").risk, "year"); // 365
});

test("CPT: only full-time days count toward the year, overlaps once", () => {
  const r = cptTotals([
    { start: "2026-01-01", end: "2026-06-30", fullTime: true },
    { start: "2026-06-01", end: "2026-08-31", fullTime: true },
    { start: "2026-09-01", end: "2026-12-31", fullTime: false },
  ]);
  assert.equal(r.fullTime, 243);
  assert.equal(r.partTime, 122);
  assert.equal(r.left, 122);
  assert.equal(r.optOk, true);
  assert.equal(cptTotals([{ start: "2026-01-01", end: "2026-12-31", fullTime: true }]).optOk, false);
});

test("family categories", () => {
  assert.deepEqual(familyCategory("citizen", "spouse", {}), { kind: "immediate" });
  assert.deepEqual(familyCategory("resident", "spouse", {}), { kind: "preference", category: "F2A" });
  assert.deepEqual(familyCategory("citizen", "child", { relativeUnder21: true }), { kind: "immediate" });
  assert.deepEqual(familyCategory("citizen", "child", { relativeUnder21: false }), { kind: "preference", category: "F1" });
  assert.deepEqual(familyCategory("citizen", "child", { relativeMarried: true }), { kind: "preference", category: "F3" });
  assert.deepEqual(familyCategory("resident", "child", { relativeUnder21: true }), { kind: "preference", category: "F2A" });
  assert.deepEqual(familyCategory("resident", "child", {}), { kind: "preference", category: "F2B" });
  assert.equal(familyCategory("resident", "child", { relativeMarried: true }).kind, "none");
  assert.deepEqual(familyCategory("citizen", "parent", {}), { kind: "immediate" });
  assert.equal(familyCategory("citizen", "parent", { petitionerAdult: false }).kind, "not-yet");
  assert.deepEqual(familyCategory("citizen", "sibling", {}), { kind: "preference", category: "F4" });
  assert.equal(familyCategory("resident", "sibling", {}).kind, "none");
});
