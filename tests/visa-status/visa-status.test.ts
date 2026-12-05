import assert from "node:assert/strict";
import { test } from "node:test";
import { effectiveStatus, statusFromCase, statusFromCases, type StatusCase } from "../../src/lib/visa-status.ts";

const c = (form: string, category: string | null, status: string | null, created: string, changed: string | null = null): StatusCase => ({
  form_type: form,
  filing_category: category,
  current_status: status,
  status_changed_at: changed,
  created_at: created,
});

test("each form and category points to a status", () => {
  assert.equal(statusFromCase("I-765", "c3b"), "f1-opt");
  assert.equal(statusFromCase("I-765", "c3c"), "f1-stem-opt");
  assert.equal(statusFromCase("I-765", "c9"), "gc-pending");
  assert.equal(statusFromCase("I-765", null), null);
  assert.equal(statusFromCase("I-129", "i129-h1b-transfer"), "h1b");
  assert.equal(statusFromCase("I-129", null), "h1b");
  assert.equal(statusFromCase("I-129", "i129-l1"), "l1");
  assert.equal(statusFromCase("I-129", "i129-tn"), null);
  assert.equal(statusFromCase("I-130", null), "gc-pending");
  assert.equal(statusFromCase("I-485", "i485-employment"), "gc-pending");
  assert.equal(statusFromCase("N-400", null), "gc-holder");
  assert.equal(statusFromCase(null, null), null);
});

test("the newest open case wins, however many older open cases there are", () => {
  const cases = [
    ...[1, 2, 3, 4, 5].map((d) => c("I-129", "i129-h1b-new", "Case Was Received", `2026-11-0${d}T10:00:00Z`)),
    c("I-765", "c3c", "Case Was Received", "2026-11-20T10:00:00Z"),
  ];
  assert.deepEqual(statusFromCases(cases), { status: "f1-stem-opt", form: "I-765" });
});

test("decided cases never count", () => {
  const cases = [
    c("I-765", "c3c", "Case Was Received", "2026-10-01T10:00:00Z"),
    c("I-129", "i129-h1b-new", "Case Was Approved", "2026-11-20T10:00:00Z"),
    c("I-485", "i485-employment", "New Card Is Being Produced", "2026-11-25T10:00:00Z"),
  ];
  assert.deepEqual(statusFromCases(cases), { status: "f1-stem-opt", form: "I-765" });
  // Once that one is decided too, nothing open is left.
  cases[0].current_status = "Case Was Approved";
  assert.equal(statusFromCases(cases), null);
});

test("a newer case that doesn't say enough is skipped for the next one", () => {
  const cases = [c("I-129", null, "Case Was Received", "2026-10-01T10:00:00Z"), c("I-765", null, "Case Was Received", "2026-11-01T10:00:00Z")];
  assert.deepEqual(statusFromCases(cases), { status: "h1b", form: "I-129" });
});

test("a pick holds until a case is added or changes after it", () => {
  const cases = [c("I-765", "c3b", "Case Was Received", "2026-11-01T10:00:00Z", "2026-11-02T10:00:00Z")];
  // Picked after the last change: the pick stays.
  assert.deepEqual(effectiveStatus("h1b", "2026-11-03T10:00:00.000Z", cases), { status: "h1b", fromForm: null });
  // A new case added after the pick: the cases decide again.
  cases.push(c("I-129", "i129-h1b-new", "Case Was Received", "2026-11-10T10:00:00Z"));
  assert.deepEqual(effectiveStatus("f1", "2026-11-03T10:00:00.000Z", cases), { status: "h1b", fromForm: "I-129" });
  // An old pick with no time (from before this rule) gives way to the cases.
  assert.deepEqual(effectiveStatus("o1", null, cases), { status: "h1b", fromForm: "I-129" });
  // No case says enough: the pick (or nothing) stays.
  assert.deepEqual(effectiveStatus("o1", null, []), { status: "o1", fromForm: null });
  assert.deepEqual(effectiveStatus(null, null, []), { status: null, fromForm: null });
});
