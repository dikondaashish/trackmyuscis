/**
 * The search backfill against a real Postgres with this repo's migrations: each search's cursor,
 * resuming after a run that ran out of time or of requests, a search that fails, and the same
 * post found by several searches and by the daily feed. Skipped when the test database isn't up
 * (see tests/community/README.md).
 */
import assert from "node:assert/strict";
import { before, beforeEach, describe, test } from "node:test";
import { runBackfill, searches, searchFeed, type BackfillOptions, type Search } from "../../src/lib/community-timelines/backfill.ts";
import { extractor } from "../../src/lib/community-timelines/extract.ts";
import { runSync } from "../../src/lib/community-timelines/sync.ts";
import { databaseReady, fakeReddit, NOW, pgStore, reset, sql, thing, type Thing } from "./helpers.ts";

const ready = databaseReady();
const extract = extractor({ offices: [] });
const count = (where = "true") => Number(sql(`select count(*) from public.community_timelines where ${where}`));
const one = (query: string) => sql(query);
const cursors = () => one("select coalesce(string_agg(feed, ' | ' order by feed), '') from public.community_sync_state");

const N400 = (filed: string, approved: string, note = "") => `N-400 filed: ${filed}\nInterview done.\nN-400 approved: ${approved}${note && `\n${note}`}`;
const A: Search = { subreddit: "USCIS", query: "N400 timeline" };
const B: Search = { subreddit: "USCIS", query: "N400 approved" };
const C: Search = { subreddit: "Citizenship", query: "timeline" };
const key = (s: Search) => `${s.subreddit}:${s.query}`;

/** A reader that counts how many posts it was asked to read. */
function counting() {
  const read = { posts: 0 };
  const reader: typeof extract = async (p) => {
    read.posts++;
    return extract(p);
  };
  return { read, reader };
}
const backfill = (reddit: BackfillOptions["reddit"], list: Search[], more: Partial<BackfillOptions> = {}) =>
  runBackfill({ store: pgStore, reddit, extract, searches: list, now: () => NOW, ...more });

describe("search backfill", { skip: !ready && "test database is not running" }, () => {
  before(() => reset());
  beforeEach(() => reset());

  test("a search is paged newest first to its end, and then has a cursor", async () => {
    const posts = Array.from({ length: 7 }, (_, i) => thing(`p${i}`, "USCIS", "N-400 approved", N400("January 5, 2026", `August ${3 + i}, 2026`, `Note ${i}`)));
    const reddit = fakeReddit({}, { searches: { [key(A)]: posts }, pageSize: 3 });
    const r = await backfill(reddit, [A]);
    assert.equal(r.ran && r.status, "ok");
    assert.deepEqual(reddit.calls, ["search:USCIS:N400 timeline", "search:USCIS:N400 timeline:t3_p4", "search:USCIS:N400 timeline:t3_p1"]);
    assert.equal(count("form_type = 'N-400' and status in ('published', 'review')"), 7);
    assert.equal(r.ran && r.remaining, 0);
    assert.deepEqual(r.ran && [r.counts.requests, r.counts.fetched, r.counts.new, r.counts.searches], [3, 7, 7, 1]);
    assert.equal(cursors(), searchFeed(A));
    assert.equal(one("select kind || ' ' || status from public.community_sync_runs"), "backfill ok");
  });

  test("a finished search is never requested again", async () => {
    const p = thing("p1", "USCIS", "N-400 approved", N400("January 5, 2026", "August 3, 2026"));
    await backfill(fakeReddit({}, { searches: { [key(A)]: [p] } }), [A]);
    const { read, reader } = counting();
    const later = thing("p2", "USCIS", "N-400 approved", N400("February 2, 2026", "September 9, 2026"));
    const reddit = fakeReddit({}, { searches: { [key(A)]: [p, later] } });
    const r = await backfill(reddit, [A], { extract: reader });
    assert.deepEqual(reddit.calls, [], "no request: the search has its cursor");
    assert.equal(read.posts, 0);
    assert.deepEqual(r.ran && [r.counts.finished_before, r.counts.searches, r.remaining], [1, 0, 0]);
    assert.equal(count(), 1, "what is posted after a search finished is the daily feed's to find");
  });

  test("a run that runs out of requests resumes at the first search without a cursor, and reads no post twice", async () => {
    const a = thing("a1", "USCIS", "N-400 approved", N400("January 5, 2026", "August 3, 2026"));
    const b = thing("b1", "USCIS", "Citizenship!", N400("February 2, 2026", "September 9, 2026"));
    const c = thing("c1", "Citizenship", "My timeline", N400("March 2, 2026", "October 1, 2026"));
    const found = { [key(A)]: [a], [key(B)]: [a, b], [key(C)]: [c] };
    const { read, reader } = counting();
    const first = fakeReddit({}, { searches: found });
    const r1 = await backfill(first, [A, B, C], { extract: reader, maxRequests: 2 });
    assert.equal(r1.ran && r1.status, "ok");
    assert.deepEqual(first.calls, ["search:USCIS:N400 timeline", "search:USCIS:N400 approved"]);
    assert.equal(r1.ran && r1.remaining, 1);
    assert.equal(cursors(), [searchFeed(B), searchFeed(A)].sort().join(" | "));
    assert.equal(read.posts, 2, "the post both searches found was read once");

    const second = fakeReddit({}, { searches: found });
    const r2 = await backfill(second, [A, B, C], { extract: reader });
    assert.deepEqual(second.calls, ["search:Citizenship:timeline"], "only the search that was left");
    assert.deepEqual(r2.ran && [r2.counts.finished_before, r2.counts.searches, r2.remaining], [2, 1, 0]);
    assert.equal(read.posts, 3);
    assert.equal(count(), 3);
    assert.equal(one("select count(*) from public.community_posts"), "3");
  });

  test("a search cut off by the clock keeps what it saved and has no cursor until it is finished", async () => {
    const posts = Array.from({ length: 90 }, (_, i) =>
      thing(`t${i}`, "USCIS", "N-400 approved", N400("January 5, 2026", `August ${1 + (i % 19)}, 2026`, `Note ${i}`)),
    );
    const found = { [key(A)]: posts };
    const { read, reader } = counting();
    let clock = NOW;
    const r1 = await backfill(fakeReddit({}, { searches: found }), [A], { extract: reader, now: () => (clock += 1000), budgetMs: 2500 });
    assert.equal(r1.ran && r1.status, "ok");
    assert.equal(r1.ran && r1.remaining, 1);
    const kept = Number(one("select count(*) from public.community_posts"));
    assert.ok(kept > 0 && kept < 90, `part of the search is saved (${kept})`);
    assert.equal(cursors(), "", "no cursor for a search that did not reach its end");

    const r2 = await backfill(fakeReddit({}, { searches: found }), [A], { extract: reader, now: () => NOW + 3600_000 });
    assert.equal(r2.ran && r2.remaining, 0);
    assert.equal(r2.ran && r2.counts.same_version, kept, "posts saved by the first run are recognised, not read again");
    assert.equal(read.posts, 90, "every post was read exactly once across the two runs");
    assert.equal(one("select count(*) from public.community_posts"), "90");
    assert.equal(count(), 90);
    assert.equal(cursors(), searchFeed(A));
  });

  test("a search that fails gets no cursor and is tried again; the others are not held up", async () => {
    const a = thing("a1", "USCIS", "N-400 approved", N400("January 5, 2026", "August 3, 2026"));
    const c = thing("c1", "Citizenship", "My timeline", N400("March 2, 2026", "October 1, 2026"));
    const found = { [key(A)]: [a], [key(C)]: [c] };
    const r1 = await backfill(fakeReddit({}, { searches: found, fail: [key(A)] }), [A, C]);
    assert.equal(r1.ran && r1.status, "failed");
    assert.deepEqual(r1.ran && r1.failedFeeds, [searchFeed(A)]);
    assert.equal(r1.ran && r1.remaining, 1);
    assert.equal(cursors(), searchFeed(C));
    assert.equal(count(), 1);
    const again = fakeReddit({}, { searches: found });
    const r2 = await backfill(again, [A, C]);
    assert.equal(r2.ran && r2.status, "ok");
    assert.deepEqual(again.calls, ["search:USCIS:N400 timeline"]);
    assert.equal(count(), 2);
  });

  test("a post the daily feed already holds is one row, and is not read again by a search", async () => {
    const p = thing("d1", "USCIS", "N-400 approved", N400("January 5, 2026", "August 3, 2026"));
    const { read, reader } = counting();
    await runSync({ store: pgStore, reddit: fakeReddit({ USCIS: [p] }), extract: reader, subreddits: ["USCIS"], now: () => NOW });
    assert.equal(read.posts, 1);
    const r = await backfill(fakeReddit({}, { searches: { [key(A)]: [p], [key(B)]: [p] } }), [A, B], { extract: reader });
    assert.equal(read.posts, 1, "same version, already stored");
    assert.deepEqual(r.ran && [r.counts.new, r.counts.same_version, r.counts.searches], [0, 1, 2]);
    assert.equal(count(), 1);
    assert.equal(one("select count(*) from public.community_posts"), "1");
    // And the other way round: found by a search first, then seen in the daily feed.
    const q = thing("d2", "USCIS", "N-400 approved", N400("February 2, 2026", "September 9, 2026"));
    await backfill(fakeReddit({}, { searches: { [key(C)]: [q] } }), [C], { extract: reader });
    await runSync({ store: pgStore, reddit: fakeReddit({ USCIS: [p, q] }), extract: reader, subreddits: ["USCIS"], now: () => NOW });
    assert.equal(read.posts, 2);
    assert.equal(count(), 2);
  });

  test("a crosspost and a repost found by different searches follow the same rules as in the daily sync", async () => {
    const text = N400("January 5, 2026", "August 3, 2026");
    const original = thing("o1", "USCIS", "N-400 approved", text);
    const cross: Thing = thing("x1", "Citizenship", "N-400 approved", "", { is_self: false, crosspost_parent_list: [original] });
    const repost = thing("r1", "Citizenship", "N-400 approved", text);
    await backfill(fakeReddit({}, { searches: { [key(A)]: [original], [key(C)]: [cross, repost] } }), [A, C]);
    assert.equal(one("select string_agg(source_id, ',' order by source_id) from public.community_posts"), "o1,r1");
    assert.equal(one("select status from public.community_timelines where source_id = 'o1'"), "published");
    assert.equal(one("select status from public.community_timelines where source_id = 'r1'"), "duplicate");
    assert.equal(count("status = 'published'"), 1);
  });

  test("posts older than the window and removed posts are left out", async () => {
    const old = thing("old1", "USCIS", "N-400 approved", N400("January 5, 2024", "August 3, 2024"), { created_utc: NOW / 1000 - 400 * 86400 });
    const gone = thing("gone1", "USCIS", "N-400 approved", "[removed]");
    const kept = thing("k1", "USCIS", "N-400 approved", N400("January 5, 2026", "August 3, 2026"));
    const r = await backfill(fakeReddit({}, { searches: { [key(A)]: [old, gone, kept] } }), [A]);
    assert.equal(r.ran && r.counts.fetched, 1);
    assert.equal(one("select string_agg(source_id, ',') from public.community_posts"), "k1");
  });

  test("it does not run beside the daily sync, and a search that finds nothing still gets its cursor", async () => {
    const run = await pgStore.start("daily");
    assert.ok(run);
    assert.deepEqual(await backfill(fakeReddit({}), [A]), { ran: false, reason: "already_running" });
    await pgStore.finish(run, "ok", {}, null);
    const r = await backfill(fakeReddit({}), [A]);
    assert.deepEqual(r.ran && [r.status, r.counts.searches, r.remaining], ["ok", 1, 0]);
    assert.equal(cursors(), searchFeed(A));
  });
});

describe("the backfill's plan", () => {
  test("every search is listed once, and no form number is written with a bare hyphen", () => {
    const list = searches();
    assert.ok(list.length > 0);
    assert.equal(new Set(list.map(searchFeed)).size, list.length);
    // Reddit reads "N-400 timeline" as "N, without 400": the number goes in quotes or loses its hyphen.
    for (const s of list) assert.doesNotMatch(s.query.replace(/"[^"]*"/g, ""), /\b[a-z]{1,2}-\d/i, s.query);
  });
});
