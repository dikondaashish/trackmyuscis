import { test } from "node:test";
import assert from "node:assert/strict";
import { dailySignups } from "../../src/lib/acquisition.ts";
import { shareUrl } from "../../src/lib/share-url.ts";
import { readVisitSource } from "../../src/lib/visit-source.ts";

test("private shares use fixed tags, no sender data, no need for a referrer", () => {
  const root = "https://trackmyuscis.com";
  const url = shareUrl(root + "/blog/opt-biometrics?token=hidden#private", "whatsapp");
  assert.equal(url, root + "/blog/opt-biometrics?utm_source=whatsapp&utm_medium=share&utm_campaign=site_share");
  assert.equal(shareUrl(root + "/dashboard/cases/private", "native"), root + "/");
  const source = readVisitSource(url, "")!;
  assert.equal(source.utm_source, "whatsapp");
  assert.equal(source.landing_path, "/blog/opt-biometrics");
});

test("reports signup dates in Eastern time with allowlisted source and page labels", () => {
  const row = { user_id:"private", created_at:"2026-12-07T03:59:00Z", signup_referrer:"direct", signup_utm_medium:"share", signup_utm_source:"copy", signup_landing_path:"/" };
  const report = dailySignups([row,{ ...row,user_id:"another" },{ ...row, signup_utm_source:"private", signup_landing_path:"/private" }]);
  assert.deepEqual(report[0],{date:"2026-12-06",channel:"Share · Copied link",page:"Home",count:2});
  assert.ok(!JSON.stringify(report).includes("private"));
  assert.equal(dailySignups([{...row,signup_utm_medium:null,signup_utm_source:null}])[0].channel,"No referrer");
});
