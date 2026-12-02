/**
 * Test helpers: a Store backed by a real Postgres with this repo's migrations applied (see
 * tests/community/README.md), and a stand-in for Reddit that serves posts from memory.
 */
import { execFile, execFileSync } from "node:child_process";
import { normalize, RedditError, type Reddit, type SourcePost } from "../../src/lib/community-timelines/reddit.ts";
import type { Counts, Store, StoredPost } from "../../src/lib/community-timelines/sync.ts";

const CONTAINER = process.env.TEST_PG_CONTAINER ?? "tmu-test-pg";
const ARGS = ["exec", "-i", CONTAINER, "psql", "-U", "postgres", "-d", "test", "-At", "-q", "-v", "ON_ERROR_STOP=1"];

export function sql(query: string): string {
  return execFileSync("docker", ARGS, { input: query, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
}
export function sqlAsync(query: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile("docker", ARGS, { encoding: "utf8" }, (err, stdout) => (err ? reject(err) : resolve(stdout.trim())));
    child.stdin?.end(query);
  });
}
export function databaseReady(): boolean {
  try {
    return sql("select to_regclass('public.community_posts') is not null") === "t";
  } catch {
    return false;
  }
}
export function reset() {
  sql("truncate public.community_timelines, public.community_posts, public.community_sync_state, public.community_sync_runs restart identity cascade");
}
const json = (v: unknown) => `$J$${JSON.stringify(v)}$J$::jsonb`;
const text = (v: string | null) => (v === null ? "null" : `$T$${v}$T$`);
export const applySql = (run: number | null, feed: string | null, checkpoint: number | null, posts: StoredPost[]) =>
  `select public.community_apply_batch(${run ?? "null"}, ${text(feed)}, ${checkpoint ?? "null"}, ${json(posts)})`;

export const pgStore: Store = {
  async start(kind) {
    const id = sql(`select public.community_sync_start(${text(kind)})`);
    return id ? Number(id) : null;
  },
  async checkpoint(feed) {
    return Number(sql(`select coalesce((select checkpoint from public.community_sync_state where feed = ${text(feed)}), 0)`));
  },
  async apply(run, feed, checkpoint, posts) {
    return JSON.parse(sql(applySql(run, feed, checkpoint, posts))) as Counts;
  },
  async known(ids) {
    if (!ids.length) return new Map();
    const out = sql(`select source_id || ' ' || text_hash from public.community_posts where source = 'reddit' and source_id in (${ids.map(text).join(",")})`);
    return new Map(out ? out.split("\n").map((l) => l.split(" ") as [string, string]) : []);
  },
  async recheckList(limit) {
    const out = sql(`select source_id from public.community_posts where state in ('timeline', 'pending') order by checked_at, source_id limit ${limit}`);
    return out ? out.split("\n") : [];
  },
  async finish(run, status, counts, error) {
    sql(`select public.community_sync_finish(${run}, ${text(status)}, ${json(counts)}, ${text(error)})`);
  },
};

export type Thing = Parameters<typeof normalize>[0] & object;
let clock = Date.UTC(2026, 10, 20, 12) / 1000;
/** A post as Reddit's API returns it. Each new one is a minute newer than the last. */
export function thing(id: string, subreddit: string, title: string, selftext: string, more: Partial<Thing> = {}): Thing {
  clock += 60;
  return { id, subreddit, created_utc: clock, edited: false, title, selftext, is_self: true, ...more };
}
export const NOW = Date.UTC(2026, 10, 21, 8);

/**
 * Reddit, from memory. `fail` names subreddits (or "info", or a search as "subreddit:query") whose
 * requests fail. `searches` holds what each search finds, keyed "subreddit:query", in any order:
 * it is served newest first, `pageSize` posts a page, with Reddit's kind of cursor (the name of
 * the last post of the page).
 */
export function fakeReddit(
  feeds: Record<string, Thing[]>,
  options: { fail?: string[]; info?: Record<string, Thing | null>; searches?: Record<string, Thing[]>; pageSize?: number } = {},
): Reddit & { calls: string[] } {
  const calls: string[] = [];
  const posts = (list: Thing[]) => list.map((t) => normalize(t)).filter((p): p is SourcePost => p !== null);
  return {
    calls,
    async search(subreddit, query, after) {
      const key = `${subreddit}:${query}`;
      calls.push(`search:${key}${after ? `:${after}` : ""}`);
      if (options.fail?.includes(key)) throw new RedditError(`503 on /r/${subreddit}/search`);
      const all = [...(options.searches?.[key] ?? [])].sort((a, b) => (b.created_utc ?? 0) - (a.created_utc ?? 0));
      const from = after ? all.findIndex((t) => `t3_${t.id}` === after) + 1 : 0;
      const page = all.slice(from, from + (options.pageSize ?? 100));
      const more = from + page.length < all.length;
      return { posts: posts(page), after: more ? `t3_${page[page.length - 1].id}` : null };
    },
    async listNew(subreddit) {
      calls.push(`new:${subreddit}`);
      if (options.fail?.includes(subreddit)) throw new RedditError(`503 on /r/${subreddit}/new`);
      return { posts: posts(feeds[subreddit] ?? []), after: null };
    },
    async byIds(ids) {
      calls.push(`info:${ids.length}`);
      if (options.fail?.includes("info")) throw new RedditError("503 on /api/info");
      const all = new Map<string, Thing>();
      for (const list of [...Object.values(feeds), ...Object.values(options.searches ?? {})]) for (const t of list) if (t.id) all.set(t.id, t);
      const out: Thing[] = [];
      for (const id of ids) {
        const t = options.info && id in options.info ? options.info[id] : all.get(id);
        if (t) out.push(t);
      }
      return posts(out);
    },
  };
}
