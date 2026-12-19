import assert from "node:assert/strict";
import { test } from "node:test";
import { acquisition, DAY, type Signup } from "../../src/lib/acquisition.ts";
import { BILLING_PATH, PLANS, billingPath, displayedQuote, isPlanId } from "../../src/lib/billing/plans.ts";
import { isPilotOffice, officePageUpdated } from "../../src/lib/office-pilot.ts";

test("each pricing selection survives the sign-in and registration return URL", () => {
  for (const plan of Object.keys(PLANS)) {
    assert.ok(isPlanId(plan));
    const signIn = new URLSearchParams({ next: billingPath(plan) });
    const signUp = new URLSearchParams({ next: new URLSearchParams(signIn.toString()).get("next")! });
    assert.equal(signUp.get("next"), BILLING_PATH + "?plan=" + plan);
  }
  for (const invalid of ["constructor", "toString", "__proto__", "family_upgrade", ["pass"], null]) {
    assert.equal(isPlanId(invalid), false);
  }
});

test("return from checkout carries only a case id and a plan", () => {
  const id = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
  assert.equal(billingPath("pass", id), BILLING_PATH + "?plan=pass&case=" + id);
  assert.equal(billingPath("monthly", "not an id"), BILLING_PATH + "?plan=monthly");
  assert.equal(billingPath("family", null), BILLING_PATH + "?plan=family");
});

test("premium pricing takes precedence over the welcome offer only on a single pass", () => {
  const until = "2026-12-25T00:00:00Z";
  assert.equal(displayedQuote("pass", true, until), "premium");
  assert.equal(displayedQuote("pass", false, until), "welcome");
  assert.equal(displayedQuote("pass", false, null), "standard");
  assert.equal(displayedQuote("monthly", true, until), "standard");
  assert.equal(displayedQuote("family", true, until), "standard");
});

test("only pilot pages get the new content date, until a later official check", () => {
  assert.ok(isPilotOffice("i-485", "tampa-fl"));
  assert.equal(officePageUpdated("n-400", "columbus-oh", "2026-12-08"), "2026-12-18");
  assert.equal(officePageUpdated("i-485", "columbus-oh", "2026-12-08"), "2026-12-08");
  assert.equal(officePageUpdated("n-400", "columbus-oh", "2027-01-14"), "2027-01-14");
});

const start = Date.UTC(2026, 10, 25);
const event = (user_id: string, day: number) => ({ user_id, created_at: new Date(start + day * DAY).toISOString() });
const signup = (id: string, day = 0): Signup => ({
  ...event(id, day), signup_referrer: "google.com", signup_utm_medium: null,
  signup_landing_path: "/processing-times/n-400/columbus-oh",
});

test("one buyer per account, no duplicate family slots or incomplete signup windows", () => {
  const result = acquisition([signup("a"), signup("b"), signup("c", 10)],
    [event("a", 1), event("a", 0), event("b", 1)],
    [event("a", 4), event("a", 4), event("b", 14), event("c", 10)], start + 14 * DAY);
  assert.deepEqual(result, { pending: 1, rows: [
    { channel: "Google referral", landing: "Field offices", accounts: 2, saved: 2, buyers: 1, converted: 1 },
  ] });
});

test("a tagged campaign and a purchase before case selection stay separate", () => {
  const result = acquisition([{ ...signup("a"), signup_utm_medium: "cpc" },
    { ...signup("b"), signup_referrer: null, signup_landing_path: null }],
    [event("a", 3)], [event("a", 1)], start + 20 * DAY);
  assert.equal(result.rows[0].channel, "Tagged campaign");
  assert.equal(result.rows[0].buyers, 1);
  assert.equal(result.rows[0].converted, 0);
  assert.equal(result.rows[1].channel, "Unknown");
});

test("weekly report restricts landing pages to public labels and separates signup weeks", () => {
  const report = acquisition([signup("a"),signup("b",7),{...signup("c"),signup_landing_path:"/blog/private-identifier"}],
    [event("a",1)],[event("a",4)],start+24*DAY,true);
  assert.deepEqual(report.rows.map(r=>[r.landing,r.buyers]), [
    ["2026-11-23 · N-400 Columbus",1],["2026-11-30 · N-400 Columbus",0],
  ]);
  assert.ok(!JSON.stringify(report).includes("private-identifier"));
});
