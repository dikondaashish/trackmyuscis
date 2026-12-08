/**
 * Where a sign-up's visit came from: what readVisitSource keeps, what it drops, and when it gives
 * up rather than guess.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { readVisitSource } from "../../src/lib/visit-source.ts";

const SITE = "https://www.trackmyuscis.com";

test("a search visit keeps the site name without www", () => {
  assert.deepEqual(readVisitSource(`${SITE}/blog/opt-processing-time-2026`, "https://www.google.com/"), {
    referrer: "google.com",
    landing_path: "/blog/opt-processing-time-2026",
  });
});

test("no referrer is a direct visit", () => {
  assert.deepEqual(readVisitSource(`${SITE}/`, ""), { referrer: "direct", landing_path: "/" });
});

test("campaign tags are kept, other query values are dropped", () => {
  const source = readVisitSource(`${SITE}/?utm_source=whatsapp&utm_medium=group&utm_campaign=opt&token=secret`, "");
  assert.deepEqual(source, {
    referrer: "direct",
    landing_path: "/",
    utm_source: "whatsapp",
    utm_medium: "group",
    utm_campaign: "opt",
  });
});

test("IDs in the landing page are replaced", () => {
  const source = readVisitSource(`${SITE}/dashboard/cases/2e740136-b753-4d3f-9481-cb3d781c3af7`, "android-app://com.google.android.gm/");
  assert.equal(source?.landing_path, "/dashboard/cases/id");
  assert.equal(source?.referrer, "com.google.android.gm");
  assert.equal(readVisitSource(`${SITE}/2c803240231562b0/view`, "")?.landing_path, "/id/view");
});

test("a visit that started on our own site, sign-in or checkout is not a source", () => {
  assert.equal(readVisitSource(`${SITE}/sign-up`, `${SITE}/pricing`), null);
  assert.equal(readVisitSource(`${SITE}/sign-up`, "https://trackmyuscis.com/"), null);
  assert.equal(readVisitSource("http://localhost:3000/sign-up", "http://localhost:3000/"), null);
  assert.equal(readVisitSource(`${SITE}/dashboard`, "https://accounts.google.com/"), null);
  assert.equal(readVisitSource(`${SITE}/dashboard`, "https://checkout.stripe.com/"), null);
});

test("admin, auth and API pages are never recorded", () => {
  assert.equal(readVisitSource(`${SITE}/admin`, ""), null);
  assert.equal(readVisitSource(`${SITE}/auth/callback?code=abc`, ""), null);
  assert.equal(readVisitSource(`${SITE}/api/x`, ""), null);
});

test("long values are cut to what the database accepts", () => {
  const source = readVisitSource(`${SITE}/?utm_campaign=${"x".repeat(500)}`, "");
  assert.equal(source?.utm_campaign?.length, 100);
});
