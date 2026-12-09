import assert from "node:assert/strict";
import { test } from "node:test";
import { dayOf } from "../../src/lib/community-timelines/days.ts";
import { parsePost, type RawPost } from "../../src/lib/community-timelines/parse.ts";

const at = (iso: string) => Date.parse(`${iso}T15:00:00Z`) / 1000;
const post = (title: string, text: string, posted = "2026-11-20", more: Partial<RawPost> = {}): RawPost => ({
  id: "t1",
  subreddit: "USCIS",
  created: at(posted),
  title,
  text,
  ...more,
});
const rows = (p: RawPost) => parsePost(p).timelines.map((t) => `${t.form} ${t.receivedOn} ${t.decidedOn} ${t.outcome}`);

test("one post, two forms, each with its own decision date", () => {
  const p = post(
    "Marriage green card approved",
    "I-130 and I-485 filed: March 2, 2026\nBiometrics: April 1, 2026\nI-130 approved: October 30, 2026\nI-485 approved: November 12, 2026",
  );
  assert.deepEqual(rows(p).sort(), ["I-130 2026-03-02 2026-10-30 approved", "I-485 2026-03-02 2026-11-12 approved"]);
});

test("a denial is a decision, with its outcome", () => {
  const p = post("NIW denied", "I-140 filed: April 16, 2025\nRFE: January 14, 2026\nI-140 denied: May 28, 2026", "2026-05-29");
  assert.deepEqual(rows(p), ["I-140 2025-04-16 2026-05-28 denied"]);
});

test("milestones are never read as a decision or as a received date", () => {
  const p = post(
    "I-765 still pending",
    "I-765 received by USCIS: February 3, 2026\nBiometrics: March 1, 2026\nRFE received: April 2, 2026\nExpedite request denied: May 5, 2026\nInterview scheduled: June 1, 2026\nCase transferred: June 20, 2026\nCard was mailed: July 4, 2026",
    "2026-07-10",
  );
  const r = parsePost(p);
  assert.deepEqual(r.timelines, []);
  assert.equal(r.pending, true, "a received date with no decision yet is worth reading again later");
});

test("the first decision counts when a denial is later reopened and approved", () => {
  const p = post(
    "STEM OPT",
    "I-765 filed: March 9, 2026\nI-765 denied: September 10, 2026\nMotion filed: October 5, 2026\nI-765 approved: October 14, 2026",
    "2026-10-20",
  );
  assert.deepEqual(rows(p), ["I-765 2026-03-09 2026-09-10 denied"]);
});

test("the post date is never used as a date", () => {
  const p = post("N-400 approved today!", "N-400 filed: January 5, 2026\nInterview: November 19, 2026\nApproved today, so happy.");
  assert.deepEqual(parsePost(p).timelines, []);
});

test("a decision is not taken from another form's approval", () => {
  const p = post("I-485 pending", "I-140 approved: May 12, 2026\nI-485 filed: June 8, 2026\nBiometrics: July 17, 2026", "2026-08-01");
  assert.deepEqual(parsePost(p).timelines, []);
});

test("days are counted between calendar dates, with no clock or rounding", () => {
  // Across the U.S. clock change in March, and posted late in the evening.
  const p = post("OPT approved", "I-765 received: March 7, 2026\nI-765 approved: March 30, 2026", "2026-03-30");
  p.created = Date.parse("2026-03-30T23:59:00Z") / 1000;
  const [t] = parsePost(p).timelines;
  assert.equal(t.days, 23);
  assert.equal(dayOf(t.decidedOn)! - dayOf(t.receivedOn)!, 23);
});

test("premium processing stays unknown unless the post says", () => {
  const unknown = parsePost(post("H-1B extension approved", "I-129 receipt date: June 2, 2026\nI-129 approved: October 9, 2026")).timelines[0];
  assert.equal(unknown.premium, null);
  const premium = parsePost(post("H-1B extension approved", "I-129 receipt date: September 14, 2026 (premium processing)\nI-129 approved: September 29, 2026"))
    .timelines[0];
  assert.equal(premium.premium, true);
  const regular = parsePost(
    post("H-1B extension approved", "Regular processing, no premium.\nI-129 receipt date: June 2, 2026\nI-129 approved: October 9, 2026"),
  ).timelines[0];
  assert.equal(regular.premium, false);
  const notOffered = parsePost(post("I-485 approved", "I-485 received: June 2, 2026\nI-485 approved: October 9, 2026")).timelines[0];
  assert.equal(notOffered.premium, false, "a form with no premium processing is regular by definition");
});

test("a premium upgrade long after filing leaves premium unknown", () => {
  const read = (body: string) => parsePost(post("H-1B extension approved", body)).timelines[0];
  const late = read("I-129 receipt date: March 9, 2026\nUpgraded to premium processing: July 22, 2026\nI-129 approved: July 31, 2026");
  assert.equal(late?.premium, null, "months of regular processing came first");
  const lateBefore = read("I-129 receipt date: 01/23/2026\n09/02/2026: Converted to PP\nI-129 approved: 09/17/2026");
  assert.equal(lateBefore?.premium, null, "the upgrade date can come before the words");
  const sameLine = read("Filing date: 7/31/2025 - PP upgrade: 6/25/2026\nI-129 approved: 8/27/2026");
  assert.equal(sameLine?.premium, null, "the filing date on the same line is not the upgrade date");
  const soon = read("I-129 receipt date: June 15, 2026\nPremium processing requested: June 24, 2026\nI-129 approved: August 27, 2026");
  assert.equal(soon?.premium, true, "an upgrade within two weeks of filing is premium");
  const atFiling = read("I-129 receipt date: April 29, 2026\nPremium processing: upgraded at time of filing\nI-129 approved: July 1, 2026");
  assert.equal(atFiling?.premium, true);
  const noDate = read("I-129 receipt date: March 9, 2026\nWe upgraded to premium later on.\nI-129 approved: July 31, 2026");
  assert.equal(noDate?.premium, null, "an upgrade with no date can't be placed");
});

test('"Premium processing: No" means regular, and a date after "PP:" does not', () => {
  const read = (body: string) => parsePost(post("H-1B extension approved", body)).timelines[0];
  assert.equal(read("Premium processing: No\nI-129 receipt date: June 24, 2026\nI-129 approved: October 29, 2026")?.premium, false);
  assert.equal(read("PP - N/A\nI-129 receipt date: June 24, 2026\nI-129 approved: October 29, 2026")?.premium, false);
  assert.equal(read("I-129 receipt date: November 5, 2026\nPP: Nov 5, 2026\nI-129 approved: November 16, 2026")?.premium, true);
  assert.equal(read("I-129 receipt date: June 24, 2026 (PP - no RFE)\nI-129 approved: July 9, 2026")?.premium, true, '"no RFE" is not "no premium"');
});

test("the kind of case stays unknown unless exactly one fits", () => {
  const [t] = parsePost(post("I-765 approved", "I-765 received: June 2, 2026\nI-765 approved: October 9, 2026")).timelines;
  assert.equal(t.category, null);
  const [stem] = parsePost(post("STEM OPT approved", "I-765 received: June 2, 2026\nI-765 approved: October 9, 2026")).timelines;
  assert.equal(stem.category, "c3c");
});

test("a fast regular decision is kept for review, not dropped", () => {
  const [t] = parsePost(post("Combo card approved", "I-131 filed: March 20, 2026\nI-131 approved: April 2, 2026", "2026-04-05")).timelines;
  assert.equal(t.days, 13);
  assert.deepEqual(t.review, ["short_timeline"]);
});

test("03/04 with nothing to show the order goes to review", () => {
  const [t] = parsePost(post("I-130 approved", "I-130 filed: 03/04/2026\nI-130 approved: 08/09/2026")).timelines;
  assert.equal(t.receivedOn, "2026-03-04");
  assert.ok(t.review.includes("ambiguous_date"));
  const [clear] = parsePost(post("I-130 approved", "I-130 filed: 03/14/2026\nI-130 approved: 08/09/2026")).timelines;
  assert.deepEqual(clear.review, []);
  const [dayFirst] = parsePost(post("I-130 approved", "I-130 filed: 14/03/2026\nI-130 approved: 09/08/2026")).timelines;
  assert.equal(`${dayFirst.receivedOn} ${dayFirst.decidedOn}`, "2026-03-14 2026-08-09");
});

test("a stated length that disagrees with the dates goes to review", () => {
  const [t] = parsePost(
    post("H1B renewal approved after 260 days", "I-129 receipt date: May 13, 2026\nI-129 approved: August 5, 2026", "2026-08-06"),
  ).timelines;
  assert.ok(t.review.includes("duration_mismatch"));
});

test("an edit after posting can add the decision", () => {
  const text = "I-129 filed: June 24, 2026\nUPDATE: I-129 approved on October 21, 2026";
  assert.deepEqual(parsePost(post("H1B change of status", text, "2026-10-01")).timelines, [], "a date after the post was written can't be right");
  assert.deepEqual(rows(post("H1B change of status", text, "2026-10-01", { editedAt: at("2026-10-21") })), ["I-129 2026-06-24 2026-10-21 approved"]);
});

test("two cases of the same form in one post are kept apart", () => {
  const p = post(
    "I-485 approved after a refile",
    "July 6, 2023 - I-485 submitted.\nMay 14, 2024 - I-485 denied.\nApril 19, 2026 - I-485 submitted again.\nNovember 4, 2026 - I-485 approved.",
  );
  const got = parsePost(p).timelines.map((t) => `${t.caseIndex} ${t.receivedOn} ${t.decidedOn} ${t.outcome}`);
  assert.deepEqual(got, ["0 2023-07-06 2024-05-14 denied", "1 2026-04-19 2026-11-04 approved"]);
});

test("posts that state no timeline give none", () => {
  for (const text of [
    "My STEM OPT has been pending since April 21, 2026. Should I upgrade to premium?",
    "Laid off on 1/28. H4 change of status filed 4/15 with premium. Am I in status?",
    "Visa approved at the embassy on May 29, 2026 after our interview.",
    "PERM filed April 12, 2023 and approved May 16, 2024. Waiting to file the next step.",
  ])
    assert.deepEqual(parsePost(post("Question", text, "2026-11-01")).timelines, [], text);
});
