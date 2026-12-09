/**
 * The lower Case Pass price for a work permit (Form I-765) case on premium processing: what it
 * costs and what is said about it. Which cases get it (src/lib/billing/premium-price.ts) reads
 * the case through modules the test runner can't load, so that rule is not tested here.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { PASS_MONTHS, PLANS, PREMIUM_CASE, PREMIUM_CASE_NOTE, premiumCasePrice } from "../../src/lib/billing/plans.ts";

test("the lower price is below every other way to cover one case, and covers a shorter time", () => {
  assert.equal(premiumCasePrice, "$4.99");
  assert.ok(PREMIUM_CASE.cents < PLANS.monthly.cents && PREMIUM_CASE.cents < PLANS.pass.cents);
  assert.ok(PREMIUM_CASE.months < PASS_MONTHS);
  // Stripe refuses a charge under 50 cents.
  assert.ok(PREMIUM_CASE.cents >= 50);
});

test("the sentence used in the Terms and on the pricing page names the form, the price and the cover", () => {
  assert.match(PREMIUM_CASE_NOTE, /Form I-765/);
  assert.match(PREMIUM_CASE_NOTE, /premium processing/);
  assert.match(PREMIUM_CASE_NOTE, /\$4\.99/);
  assert.match(PREMIUM_CASE_NOTE, /up to 3 months/);
});
