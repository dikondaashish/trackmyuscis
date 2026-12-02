/**
 * How fast a run reads, and how it ends when time is up: a feed's posts are read together (so
 * the AI reader's answers are waited for side by side, not a chunk at a time), no post is started
 * after the time budget, and an AI answer that never comes is given up on. Needs no database: the
 * store here is a few maps in memory.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { aiCases } from "../../src/lib/community-timelines/ai.ts";
import { runBackfill, searchFeed, type Search } from "../../src/lib/community-timelines/backfill.ts";
import { extractor } from "../../src/lib/community-timelines/extract.ts";
import { feedName, pool, runSync, type Extract, type Store, type StoredPost } from "../../src/lib/community-timelines/sync.ts";
import { fakeReddit, NOW, thing } from "./helpers.ts";

const rules = extractor({ offices: [] });
const GC = (i: number) => `I-485 received: March 2, 2026\nBiometrics done.\nI-485 approved: November ${1 + (i % 19)}, 2026\nNote ${i}`;
const feedOf = (n: number) => Array.from({ length: n }, (_, i) => thing(`p${i}`, "USCIS", "I-485 approved", GC(i)));
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** A store in memory that remembers every save, in order. */
function memory() {
  const posts = new Map<string, StoredPost>();
  const state = new Map<string, number>();
  const saves: { feed: string | null; checkpoint: number | null; ids: string[] }[] = [];
  const store: Store = {
    start: async () => 1,
    checkpoint: async (feed) => state.get(feed) ?? 0,
    async apply(_run, feed, checkpoint, batch) {
      saves.push({ feed, checkpoint, ids: batch.map((b) => b.id) });
      const fresh = batch.filter((b) => !b.unchanged);
      for (const b of fresh) posts.set(b.id, b);
      if (feed && checkpoint !== null) state.set(feed, Math.max(state.get(feed) ?? 0, checkpoint));
      return { new: fresh.length, unchanged: batch.length - fresh.length, corrected: 0, removed: 0, duplicate: 0, review: 0 };
    },
    known: async (ids) => new Map(ids.filter((id) => posts.has(id)).map((id) => [id, posts.get(id)!.text_hash ?? ""])),
    recheckList: async () => [],
    finish: async () => {},
  };
  return { store, posts, state, saves };
}

/** A reader whose every tenth post waits, as a post sent to the AI reader does. */
function waiting() {
  const seen = { now: 0, most: 0, posts: 0 };
  const reader: Extract = async (p) => {
    seen.posts++;
    if (Number(p.id.slice(1)) % 10 === 0) {
      seen.most = Math.max(seen.most, ++seen.now);
      await pause(15);
      seen.now--;
    }
    return rules(p);
  };
  return { seen, reader };
}

describe("the pool", () => {
  test("answers keep the order of the list, and no more than its size run at once", async () => {
    let running = 0;
    let most = 0;
    const out = await pool([5, 1, 4, 2, 3, 0], 3, async (n) => {
      most = Math.max(most, ++running);
      await pause(n * 3);
      running--;
      return n * 10;
    });
    assert.deepEqual(out, [50, 10, 40, 20, 30, 0]);
    assert.equal(most, 3);
  });

  test("once told to stop it starts nothing more and answers with the front of the list, all finished", async () => {
    let started = 0;
    const out = await pool(
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      2,
      async (n) => {
        started++;
        await pause(5);
        return n;
      },
      () => started >= 4,
    );
    assert.deepEqual(out, [0, 1, 2, 3]);
    assert.equal(started, 4);
  });
});

describe("the pace of a run", () => {
  test("the slow posts of a whole feed are waited for side by side, not four to a chunk", async () => {
    const { store, posts, state, saves } = memory();
    const { seen, reader } = waiting();
    const things = feedOf(120); // 12 slow posts, 4 in any 40 in a row
    const r = await runSync({ store, reddit: fakeReddit({ USCIS: things }), extract: reader, subreddits: ["USCIS"], concurrency: 8, now: () => NOW });
    assert.equal(r.ran && r.status, "ok");
    assert.equal(seen.most, 8, "as many slow posts at once as the run allows");
    assert.equal(posts.size, 120);
    assert.deepEqual(
      saves.map((s) => s.ids.length),
      [40, 40, 40],
      "saved 40 posts at a time",
    );
    assert.deepEqual(saves.flatMap((s) => s.ids), things.map((t) => t.id), "oldest first");
    const moves = saves.map((s) => s.checkpoint ?? 0);
    assert.deepEqual(moves, [things[39].created_utc, things[79].created_utc, things[119].created_utc], "the checkpoint moves with each save");
    assert.equal(state.get(feedName("USCIS")), things[119].created_utc);
  });

  test("a feed cut off by the clock saves the oldest posts it read, and the next run reads only the rest", async () => {
    const { store, posts, state } = memory();
    const things = feedOf(120);
    let clock = NOW;
    let read = 0;
    const reader: Extract = async (p) => {
      if (++read === 50) clock = NOW + 60_000;
      return rules(p);
    };
    const first = await runSync({ store, reddit: fakeReddit({ USCIS: things }), extract: reader, subreddits: ["USCIS"], concurrency: 1, now: () => clock, budgetMs: 30_000 });
    assert.equal(first.ran && first.status, "ok");
    assert.equal(first.ran && first.counts.unfinished, 1);
    assert.deepEqual([...posts.keys()], things.slice(0, 50).map((t) => t.id), "what was read is saved, and it is the oldest part");
    assert.equal(state.get(feedName("USCIS")), things[49].created_utc, "the checkpoint is the last post saved");

    const second = await runSync({ store, reddit: fakeReddit({ USCIS: things }), extract: reader, subreddits: ["USCIS"], now: () => NOW + 3600_000 });
    assert.equal(second.ran && second.counts.unfinished, 0);
    assert.equal(second.ran && second.counts.same_version, 50);
    assert.equal(read, 120, "every post was read exactly once across the two runs");
    assert.equal(posts.size, 120);
    assert.equal(state.get(feedName("USCIS")), things[119].created_utc);
  });

  test("a search is read the same way: side by side, and cut off without a cursor until it is finished", async () => {
    const A: Search = { subreddit: "USCIS", query: "green card timeline" };
    const { store, posts, state } = memory();
    const { seen, reader } = waiting();
    const things = feedOf(120);
    const found = { searches: { [`${A.subreddit}:${A.query}`]: things } };
    let clock = NOW;
    const cut: Extract = async (p) => {
      if (seen.posts === 69) clock = NOW + 60_000;
      return reader(p);
    };
    const first = await runBackfill({ store, reddit: fakeReddit({}, found), extract: cut, searches: [A], concurrency: 1, now: () => clock, budgetMs: 30_000 });
    assert.equal(first.ran && first.remaining, 1);
    assert.equal(posts.size, 70, "what was read is saved");
    assert.equal(state.size, 0, "no cursor for a search that was not read to its end");

    const second = await runBackfill({ store, reddit: fakeReddit({}, found), extract: reader, searches: [A], concurrency: 8, now: () => NOW + 3600_000 });
    assert.equal(second.ran && second.remaining, 0);
    assert.equal(second.ran && second.counts.same_version, 70);
    assert.equal(seen.posts, 120, "every post was read exactly once across the two runs");
    assert.ok(seen.most > 1, "slow posts are waited for side by side");
    assert.equal(posts.size, 120);
    assert.deepEqual([...state.keys()], [searchFeed(A)]);
  });
});

describe("an AI answer that never comes", () => {
  const post = { id: "x1", subreddit: "USCIS", created: NOW / 1000 - 3600, title: "I-485 approved", text: GC(1) };
  /** A request that hangs until it is called off. */
  const never: typeof fetch = (_url, init) =>
    new Promise((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason ?? new Error("called off"))));

  /** The time limit's own timer doesn't keep Node running (a real request would), so this does. */
  async function awake<T>(work: () => Promise<T>): Promise<T> {
    const hold = setTimeout(() => {}, 5000);
    try {
      return await work();
    } finally {
      clearTimeout(hold);
    }
  }

  test("is given up on after the time limit", async () => {
    const started = Date.now();
    await awake(() => assert.rejects(aiCases(post, { apiKey: "test", fetch: never, timeoutMs: 30 })));
    assert.ok(Date.now() - started < 2000);
  });

  test("leaves the rules reader's answer standing, and is counted as failed", async () => {
    const asked: boolean[] = [];
    const read = extractor({ offices: [], ai: { apiKey: "test", fetch: never, timeoutMs: 30 }, onAi: (ok) => asked.push(ok) });
    const { parsed, extractor: by } = await awake(() => read(post));
    assert.deepEqual(asked, [false]);
    assert.equal(by, (await rules(post)).extractor);
    assert.equal(parsed.timelines.length, 1);
  });
});
