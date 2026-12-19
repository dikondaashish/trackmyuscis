import assert from "node:assert/strict";
import { test } from "node:test";
import { renewalFields, nextRenewal } from "../../src/lib/billing/renewal.ts";

const monthly = { cancel_at_period_end: false, cancel_at: null, items: { data: [{ current_period_end: 1800000000 }] } };

test("portal timestamp, automatic stop and resumed renewals", () => {
  const ending = { cancel_at_period_end: true, current_period_end: new Date(1800000000000).toISOString() };
  assert.deepEqual(renewalFields({ ...monthly, cancel_at: 1800000000 }), ending);
  assert.deepEqual(renewalFields({ ...monthly, cancel_at_period_end: true }), ending);
  assert.deepEqual(renewalFields(monthly), { ...ending, cancel_at_period_end: false });
  assert.equal(renewalFields({ ...monthly, cancel_at: 1800000100 }).cancel_at_period_end, false);
  assert.equal(renewalFields({ ...monthly, cancel_at: 1799999900 }).current_period_end, new Date(1799999900000).toISOString());
});

test("next payment is the earliest renewing plan", () => {
  assert.equal(nextRenewal([null, "2027-02-01","2027-01-16"]), "2027-01-16");
  assert.equal(nextRenewal([null]), null);
});
