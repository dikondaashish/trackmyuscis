import assert from "node:assert/strict";
import { test } from "node:test";
import { capGap, eadRenewFrom, fiscalYear, gracePeriod, h4EadEligible, sixYearEnd } from "../../src/lib/h1b-dates.ts";

test("grace period: 60 days from the day after the job ends, cut short by the I-94", () => {
  assert.deepEqual(gracePeriod("2026-11-30"), { starts: "2026-12-01", lastDay: "2027-01-29", cutByI94: false, length: 60 });
  assert.deepEqual(gracePeriod("2026-11-30", "2026-12-20"), { starts: "2026-12-01", lastDay: "2026-12-20", cutByI94: true, length: 20 });
  // An I-94 later than the 60 days changes nothing.
  assert.equal(gracePeriod("2026-11-30", "2029-01-01").lastDay, "2027-01-29");
});

test("six years: last day, days outside added back, L-1 time taken off", () => {
  assert.equal(sixYearEnd("2021-10-01").plain, "2027-09-30");
  assert.equal(sixYearEnd("2021-10-01").maxOut, "2027-09-30");
  assert.equal(sixYearEnd("2021-10-01", 45).maxOut, "2027-11-14");
  assert.equal(sixYearEnd("2021-10-01", 0, 30).maxOut, "2027-08-31");
  // PERM or I-140 filed at least 365 days before the extension (Oct 1, 2027) takes effect.
  assert.equal(sixYearEnd("2021-10-01").ac21FileBy, "2026-10-01");
});

test("fiscal year starts October 1", () => {
  assert.equal(fiscalYear("2027-10-01"), 2028);
  assert.equal(fiscalYear("2027-09-30"), 2027);
});

test("cap-gap: no gap, deadlines, work, status only, too late", () => {
  assert.deepEqual(capGap("2027-12-31", "2027-10-01"), { kind: "no-gap" });
  assert.deepEqual(capGap("2027-06-15", "2027-10-01"), {
    kind: "deadlines",
    workIfFiledBy: "2027-06-15",
    statusIfFiledBy: "2027-08-14",
    until: "2027-10-01",
  });
  assert.deepEqual(capGap("2027-06-15", "2027-10-01", "2027-04-01"), { kind: "work", until: "2027-10-01" });
  assert.deepEqual(capGap("2027-06-15", "2027-10-01", "2027-07-01"), { kind: "status-only", stopWork: "2027-06-16", until: "2027-10-01" });
  assert.deepEqual(capGap("2027-06-15", "2027-10-01", "2027-09-01"), { kind: "too-late", graceEnded: "2027-08-14" });
  // A start date after April 1 of its fiscal year: the cap-gap stops at April 1.
  assert.deepEqual(capGap("2027-06-15", "2028-05-01", "2027-05-01"), { kind: "work", until: "2028-04-01" });
});

test("H-4 EAD eligibility", () => {
  assert.equal(h4EadEligible({ spouse: true, i140Approved: true, ac21Extended: null }), "yes");
  assert.equal(h4EadEligible({ spouse: true, i140Approved: false, ac21Extended: true }), "yes");
  assert.equal(h4EadEligible({ spouse: true, i140Approved: false, ac21Extended: false }), "no");
  assert.equal(h4EadEligible({ spouse: false, i140Approved: true, ac21Extended: true }), "no");
  assert.equal(h4EadEligible({ spouse: true, i140Approved: false, ac21Extended: null }), "unknown");
  assert.equal(h4EadEligible({ spouse: null, i140Approved: true, ac21Extended: null }), "unknown");
  assert.equal(eadRenewFrom("2027-06-30"), "2027-01-01");
});
