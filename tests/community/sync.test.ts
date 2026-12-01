/**
 * The sync against a real Postgres with this repo's migrations: duplicates, crossposts, edits,
 * deletions, an interrupted run, two workers at once. Skipped when the test database isn't up
 * (see tests/community/README.md).
 */
import assert from "node:assert/strict";
import { before, beforeEach, describe, test } from "node:test";
import { extractor } from "../../src/lib/community-timelines/extract.ts";
import { feedName, readPost, runSync, type SyncOptions } from "../../src/lib/community-timelines/sync.ts";
import { normalize } from "../../src/lib/community-timelines/reddit.ts";
import { applySql, databaseReady, fakeReddit, NOW, pgStore, reset, sql, sqlAsync, thing, type Thing } from "./helpers.ts";

const ready = databaseReady();
const extract = extractor({ offices: [] });
const sync = (reddit: SyncOptions["reddit"], subreddits: string[], now = NOW) => runSync({ store: pgStore, reddit, extract, subreddits, now: () => now });
const count = (where = "true") => Number(sql(`select count(*) from public.community_timelines where ${where}`));
const one = (query: string) => sql(query);

const GC = (received: string, approved: string) => `I-485 received: ${received}\nBiometrics done.\nI-485 approved: ${approved}`;

describe("daily sync", { skip: !ready && "test database is not running" }, () => {
  before(() => reset());
  beforeEach(() => reset());

  test("the same post found by two searches is stored once", async () => {
    const p = thing("p1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    const r = await sync(fakeReddit({ USCIS: [p, p], greencard: [p] }), ["USCIS", "greencard"]);
    assert.equal(r.ran && r.status, "ok");
    assert.equal(count(), 1);
    assert.equal(r.ran && r.counts.new, 1);
    assert.equal(one("select count(*) from public.community_posts"), "1");
  });

  test("a native crosspost counts once, under the original post", async () => {
    const original = thing("orig1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    const cross = thing("x1", "greencard", "I-485 approved", "", { is_self: false, crosspost_parent_list: [original] });
    assert.equal(normalize(cross)?.id, "orig1");
    await sync(fakeReddit({ greencard: [cross], USCIS: [original] }), ["greencard", "USCIS"]);
    assert.equal(count(), 1);
    assert.equal(one("select string_agg(source_id, ',') from public.community_posts"), "orig1");
  });

  test("two different posts with identical dates stay two cases, the later held for review", async () => {
    const a = thing("a1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    const b = thing("b1", "greencard", "Got my green card", `Sharing mine. I-485 received: March 2, 2026\nI-485 approved: November 10, 2026\nGood luck all.`);
    await sync(fakeReddit({ USCIS: [a], greencard: [b] }), ["USCIS", "greencard"]);
    assert.equal(count(), 2, "never merged: two people can share the same dates");
    assert.equal(one("select status from public.community_timelines where source_id = 'a1'"), "published");
    assert.equal(
      one("select status || ' ' || array_to_string(review_reasons, ',') from public.community_timelines where source_id = 'b1'"),
      "review suspected_duplicate",
    );
    // A person checks and confirms the second one: it is published and stays so on the next run.
    sql("update public.community_timelines set cleared = true, status = 'published' where source_id = 'b1'");
    await sync(fakeReddit({ USCIS: [a], greencard: [b] }), ["USCIS", "greencard"]);
    assert.equal(count("status = 'published'"), 2);
  });

  test("the same text posted again as a new post is marked a duplicate of the first", async () => {
    const text = GC("March 2, 2026", "November 10, 2026");
    const a = thing("a1", "USCIS", "I-485 approved", text);
    const b = thing("b1", "greencard", "I-485 approved", text);
    await sync(fakeReddit({ USCIS: [a], greencard: [b] }), ["USCIS", "greencard"]);
    assert.equal(one("select status from public.community_timelines where source_id = 'b1'"), "duplicate");
    assert.equal(
      one("select k.source_id from public.community_timelines d join public.community_timelines k on k.id = d.duplicate_of where d.source_id = 'b1'"),
      "a1",
    );
    assert.equal(count("status = 'published'"), 1);
  });

  test("one post with two forms keeps both, each with its own decision date", async () => {
    const p = thing(
      "p2",
      "USCIS",
      "Marriage green card",
      "I-130 and I-485 filed: March 2, 2026\nI-130 approved: October 30, 2026\nI-485 approved: November 12, 2026",
    );
    await sync(fakeReddit({ USCIS: [p] }), ["USCIS"]);
    assert.equal(
      one("select string_agg(form_type || ' ' || decided_on, ', ' order by form_type) from public.community_timelines"),
      "I-130 2026-10-30, I-485 2026-11-12",
    );
    assert.equal(count("status = 'published'"), 2);
  });

  test("two cases with the same dates inside one post are both kept and both shown", async () => {
    const stored = await readPost(normalize(thing("p3", "USCIS", "x", "x"))!, extract);
    const t = {
      form: "I-765",
      category: "c9",
      received_on: "2026-03-02",
      decided_on: "2026-06-01",
      outcome: "approved" as const,
      premium: false,
      office: null,
      review: [],
      notes: [],
      extractor: "rules-2",
    };
    sql(
      applySql(null, null, null, [
        {
          ...stored,
          state: "timeline",
          timelines: [
            { ...t, case_index: 0 },
            { ...t, case_index: 1 },
          ],
        },
      ]),
    );
    assert.equal(count("status = 'published'"), 2);
  });

  test("an edited decision date updates the same timeline", async () => {
    const p = thing("e1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    await sync(fakeReddit({ USCIS: [p] }), ["USCIS"]);
    const id = one("select id from public.community_timelines");
    // Ten days later the post no longer shows up under "new"; it is read again by id.
    const edited: Thing = { ...p, edited: (p.created_utc ?? 0) + 3600, selftext: GC("March 2, 2026", "November 12, 2026") };
    const r = await sync(fakeReddit({ USCIS: [] }, { info: { e1: edited } }), ["USCIS"], NOW + 10 * 86_400_000);
    assert.equal(r.ran && r.counts.corrected, 1);
    assert.equal(count(), 1);
    assert.equal(one("select id || ' ' || decided_on from public.community_timelines"), `${id} 2026-11-12`);
    assert.equal(one("select edited_at is not null from public.community_posts"), "t");
  });

  test("a deleted post takes its timelines with it; a failed request or one miss does not", async () => {
    const p = thing("d1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    await sync(fakeReddit({ USCIS: [p] }), ["USCIS"]);
    const later = NOW + 10 * 86_400_000;
    // The lookup fails: no evidence of anything.
    const failed = await sync(fakeReddit({ USCIS: [] }, { fail: ["info"] }), ["USCIS"], later);
    assert.equal(failed.ran && failed.status, "failed");
    assert.equal(count("status = 'published'"), 1);
    // The lookup works but the post isn't in the answer: counted, still shown.
    await sync(fakeReddit({ USCIS: [] }, { info: { d1: null } }), ["USCIS"], later);
    assert.equal(count("status = 'published'"), 1);
    assert.equal(one("select missing_checks from public.community_posts"), "1");
    // Reddit returns it marked removed: that is a deletion.
    const r = await sync(fakeReddit({ USCIS: [] }, { info: { d1: { ...p, selftext: "[removed]" } } }), ["USCIS"], later);
    assert.equal(r.ran && r.counts.removed, 1);
    assert.equal(count(), 0);
    assert.equal(one("select state || ' ' || (text_hash = '') from public.community_posts"), "deleted true");
  });

  test("three lookups in a row without the post withdraw its timelines", async () => {
    const p = thing("m1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    await sync(fakeReddit({ USCIS: [p] }), ["USCIS"]);
    for (let i = 1; i <= 3; i++) await sync(fakeReddit({ USCIS: [] }, { info: { m1: null } }), ["USCIS"], NOW + (10 + i) * 86_400_000);
    assert.equal(one("select status || ' ' || array_to_string(review_reasons, ',') from public.community_timelines"), "withdrawn source_missing");
  });

  test("a failed run resumes: finished feeds keep their checkpoint, the rest is redone, nothing twice", async () => {
    const a = thing("f1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    const b = thing("f2", "h1b", "H-1B approved", "I-129 receipt date: June 2, 2026 (premium processing)\nI-129 approved: June 15, 2026");
    const first = await sync(fakeReddit({ USCIS: [a], h1b: [b] }, { fail: ["h1b"] }), ["USCIS", "h1b"]);
    assert.equal(first.ran && first.status, "failed");
    assert.deepEqual(first.ran && first.failedFeeds, [feedName("h1b")]);
    assert.equal(count(), 1);
    assert.ok((await pgStore.checkpoint(feedName("USCIS"))) > 0);
    assert.equal(await pgStore.checkpoint(feedName("h1b")), 0, "a feed that failed keeps its old checkpoint");
    const second = await sync(fakeReddit({ USCIS: [a], h1b: [b] }), ["USCIS", "h1b"]);
    assert.equal(second.ran && second.status, "ok");
    assert.equal(second.ran && second.counts.new, 1);
    assert.equal(second.ran && second.counts.same_version, 1, "the post saved by the first run isn't read again");
    assert.equal(count(), 2);
    assert.equal(one("select string_agg(status, ',' order by id) from public.community_sync_runs"), "failed,ok");
  });

  test("a batch and its checkpoint are saved together or not at all", async () => {
    const good = await readPost(normalize(thing("g1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026")))!, extract);
    const bad = { ...good, id: "g2", timelines: [{ ...good.timelines![0], decided_on: "2026-01-01" }] }; // decided before received: refused by the table
    assert.throws(() => sql(applySql(null, feedName("USCIS"), 123, [good, bad])));
    assert.equal(count(), 0);
    assert.equal(await pgStore.checkpoint(feedName("USCIS")), 0);
  });

  test("only one run at a time; a dead run is closed by the next one", async () => {
    const run = await pgStore.start("daily");
    assert.ok(run);
    const blocked = await sync(fakeReddit({ USCIS: [] }), ["USCIS"]);
    assert.deepEqual(blocked, { ran: false, reason: "already_running" });
    sql("update public.community_sync_runs set heartbeat_at = now() - interval '2 hours'");
    const next = await sync(fakeReddit({ USCIS: [] }), ["USCIS"]);
    assert.equal(next.ran && next.status, "ok");
    assert.equal(one(`select status from public.community_sync_runs where id = ${run}`), "failed");
  });

  test("running the same import twice adds nothing the second time", async () => {
    const posts = [
      thing("i1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026")),
      thing("i2", "USCIS", "N-400 approved", "N-400 filed: January 5, 2026\nN-400 approved: August 3, 2026"),
      thing("i3", "USCIS", "Marriage green card", "I-130 and I-485 filed: April 2, 2026\nI-130 approved: October 30, 2026\nI-485 approved: November 12, 2026"),
      thing("i4", "USCIS", "Still waiting", "I-765 received: June 3, 2026. No update yet."),
    ];
    const first = await sync(fakeReddit({ USCIS: posts }), ["USCIS"]);
    assert.equal(first.ran && first.counts.new, 4);
    const before = one(
      "select count(*) || ' ' || md5(string_agg(id || source_id || form_type || received_on || decided_on || status, '|' order by id)) from public.community_timelines",
    );
    const second = await sync(fakeReddit({ USCIS: posts }), ["USCIS"]);
    assert.equal(second.ran && second.counts.new, 0);
    assert.equal(second.ran && second.counts.corrected, 0);
    assert.equal(second.ran && second.counts.removed, 0);
    assert.equal(second.ran && second.counts.same_version, 4);
    // And with every post forced through the reader again, still nothing new.
    const forced = await runSync({ store: pgStore, reddit: fakeReddit({ USCIS: posts }), extract, subreddits: ["USCIS"], now: () => NOW, force: true });
    assert.deepEqual(forced.ran && [forced.counts.new, forced.counts.corrected, forced.counts.removed, forced.counts.unchanged], [0, 0, 0, 4]);
    assert.equal(
      one(
        "select count(*) || ' ' || md5(string_agg(id || source_id || form_type || received_on || decided_on || status, '|' order by id)) from public.community_timelines",
      ),
      before,
    );
    assert.equal(one("select state from public.community_posts where source_id = 'i4'"), "pending");
  });

  test("each version of a post is read once: not again from another feed, the next day, or on recheck", async () => {
    let reads = 0;
    const counting: typeof extract = async (p) => {
      reads++;
      return extract(p);
    };
    const run = (reddit: SyncOptions["reddit"], now = NOW) =>
      runSync({ store: pgStore, reddit, extract: counting, subreddits: ["USCIS", "greencard"], now: () => now });
    const p = thing("v1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    const q = thing("v2", "USCIS", "Question", "Can I travel while my case is pending?");
    await run(fakeReddit({ USCIS: [p, q], greencard: [p] }));
    assert.equal(reads, 2, "the same post in two feeds is read once");
    await run(fakeReddit({ USCIS: [p, q], greencard: [p] }));
    assert.equal(reads, 2, "the next run sees the same versions and reads nothing");
    await run(fakeReddit({ USCIS: [], greencard: [] }), NOW + 10 * 86_400_000);
    assert.equal(reads, 2, "an unchanged post is not read again when it is checked for edits");
    const edited: Thing = { ...p, edited: (p.created_utc ?? 0) + 60, selftext: GC("March 2, 2026", "November 11, 2026") };
    await run(fakeReddit({ USCIS: [], greencard: [] }, { info: { v1: edited } }), NOW + 11 * 86_400_000);
    assert.equal(reads, 3, "a new version is read");
    assert.equal(one("select decided_on from public.community_timelines"), "2026-11-11");
  });

  test("a run that runs out of time keeps what it finished and continues next time", async () => {
    const posts = Array.from({ length: 90 }, (_, i) =>
      thing(`t${i}`, "USCIS", "I-485 approved", GC("March 2, 2026", `November ${1 + (i % 19)}, 2026`) + `\nNote ${i}`),
    );
    let clock = NOW;
    const tick = () => (clock += 1000);
    const slow = () => runSync({ store: pgStore, reddit: fakeReddit({ USCIS: posts }), extract, subreddits: ["USCIS"], now: tick, budgetMs: 2500 });
    const first = await slow();
    assert.equal(first.ran && first.status, "ok");
    assert.equal(first.ran && first.counts.unfinished, 1);
    const stored = Number(one("select count(*) from public.community_posts"));
    assert.ok(stored > 0 && stored < 90, `part of the feed is saved (${stored})`);
    assert.ok((await pgStore.checkpoint(feedName("USCIS"))) > 0);
    clock = NOW + 3600_000;
    const second = await runSync({ store: pgStore, reddit: fakeReddit({ USCIS: posts }), extract, subreddits: ["USCIS"], now: () => clock });
    assert.equal(second.ran && second.counts.unfinished, 0);
    assert.equal(one("select count(*) from public.community_posts"), "90");
    assert.equal(count(), 90);
  });

  test("two workers storing the same post at the same moment still make one row", async () => {
    const stored = await readPost(normalize(thing("c1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026")))!, extract);
    const results = await Promise.all(Array.from({ length: 6 }, () => sqlAsync(applySql(null, null, null, [stored]))));
    assert.equal(count(), 1);
    assert.equal(
      results.map((r) => JSON.parse(r).new).reduce((a, b) => a + b, 0),
      1,
      "exactly one worker inserted it",
    );
  });

  test("unknown premium is stored as unknown, and a short timeline is held for review", async () => {
    const h1b = thing("u1", "h1b", "H-1B extension approved", "I-129 receipt date: June 2, 2026\nI-129 approved: October 9, 2026");
    const fast = thing("u2", "USCIS", "Combo card", "I-131 filed: November 3, 2026\nI-131 approved: November 12, 2026");
    await sync(fakeReddit({ h1b: [h1b], USCIS: [fast] }), ["h1b", "USCIS"]);
    assert.equal(one("select premium is null from public.community_timelines where source_id = 'u1'"), "t");
    assert.equal(
      one("select status || ' ' || array_to_string(review_reasons, ',') from public.community_timelines where source_id = 'u2'"),
      "review short_timeline",
    );
  });

  test("the run log has the counts and the last successful run", async () => {
    const p = thing("l1", "USCIS", "I-485 approved", GC("March 2, 2026", "November 10, 2026"));
    const none = thing("l2", "USCIS", "Question about travel", "Can I travel while my case is pending?");
    await sync(fakeReddit({ USCIS: [p, none] }), ["USCIS"]);
    const log = JSON.parse(one("select counts from public.community_sync_runs where status = 'ok' order by finished_at desc limit 1"));
    for (const k of ["new", "unchanged", "corrected", "removed", "duplicate", "review", "rejected", "fetched"]) assert.ok(k in log, k);
    assert.equal(log.new, 1);
    assert.equal(log.rejected, 1);
    assert.equal(one("select string_agg(state, ',' order by state) from public.community_posts"), "none,timeline");
    // A post that stated nothing is only remembered while it can still turn up in a feed's overlap.
    sql("update public.community_posts set checked_at = now() - interval '15 days' where state = 'none'");
    await sync(fakeReddit({ USCIS: [] }), ["USCIS"], NOW + 20 * 86_400_000);
    assert.equal(one("select string_agg(state, ',') from public.community_posts"), "timeline");
  });
});
