/**
 * The daily sync: read each feed's new posts since its saved checkpoint (with a small overlap),
 * keep the timelines they state, then read posts we already hold again for edits and deletions.
 *
 * Safe to interrupt and to repeat. A feed's posts and its checkpoint are saved in one database
 * transaction, so a run that dies halfway resumes from the last saved feed, and the same post
 * read twice (two feeds, two days, two workers) is one row. Only one run is active at a time.
 *
 * Posts are held in memory only. What is saved is the form, kind, dates, outcome, premium flag
 * and office of each timeline, plus the post's id, dates and a fingerprint of its text. Logs carry
 * counts and feed names, never titles, text, authors or receipt numbers.
 */
import { dayOfTime, isoDay } from "./days.ts";
import type { Parsed } from "./parse.ts";
import { textHash, type Reddit, type SourcePost } from "./reddit.ts";

export type StoredTimeline = {
  form: string;
  case_index: number;
  category: string | null;
  received_on: string;
  decided_on: string;
  outcome: "approved" | "denied";
  premium: boolean | null;
  office: string | null;
  review: string[];
  notes: string[];
  extractor: string;
};

export type StoredPost = {
  id: string;
  subreddit?: string;
  posted_on?: string;
  edited_at?: string | null;
  text_hash?: string;
  state?: "timeline" | "pending" | "none";
  deleted?: boolean;
  missing?: boolean;
  /** Read again and its text is the version already stored: only the check time moves. */
  unchanged?: boolean;
  timelines?: StoredTimeline[];
};

export type Counts = { new: number; unchanged: number; corrected: number; removed: number; duplicate: number; review: number };

export type Store = {
  /** Start a run; null when another run is still going. */
  start(kind: string): Promise<number | null>;
  /** The newest post time already saved for a feed (0 when the feed was never read). */
  checkpoint(feed: string): Promise<number>;
  /** Save a batch and, when feed is given, move its checkpoint, all or nothing. */
  apply(run: number, feed: string | null, checkpoint: number | null, posts: StoredPost[]): Promise<Counts>;
  /** The fingerprint stored for each of these posts that we already hold. */
  known(ids: string[]): Promise<Map<string, string>>;
  /** Posts we hold that were checked longest ago. */
  recheckList(limit: number): Promise<string[]>;
  finish(run: number, status: "ok" | "failed", counts: Record<string, number>, error: string | null): Promise<void>;
};

/** Reads one post into its timelines (rules, or rules checked against the AI reader). */
export type Extract = (post: SourcePost) => Promise<{ parsed: Parsed; extractor: string }>;

export type SyncOptions = {
  store: Store;
  reddit: Reddit;
  extract: Extract;
  subreddits: string[];
  /** Posts this many seconds older than the checkpoint are read again, in case one was missed. */
  overlapSeconds?: number;
  /** How far back a feed's first ever read goes. */
  firstReadSeconds?: number;
  maxPages?: number;
  /** How many held posts to read again for edits and deletions. */
  recheck?: number;
  /** Read every post again even when its text hasn't changed (after the reader itself changes). */
  force?: boolean;
  /** Posts read at the same time (only matters when the reader waits on the AI). */
  concurrency?: number;
  /** Start no new feed and no new post after this long, so a time-limited function ends cleanly. */
  budgetMs?: number;
  now?: () => number;
  kind?: string;
  log?: (line: string) => void;
};

export type SyncResult =
  | { ran: false; reason: "already_running" }
  | { ran: true; run: number; status: "ok" | "failed"; counts: Record<string, number>; failedFeeds: string[]; error: string | null };

export const feedName = (subreddit: string) => `reddit:r/${subreddit}:new`;
/** Posts saved in one database call. */
const CHUNK = 40;
/**
 * Posts read at the same time. Only the AI reader waits, so this is how many of its answers are
 * waited for at once: 16 at a time read 64 posts in 56 seconds with none failed (2026-12-02).
 */
export const CONCURRENCY = 16;

/**
 * Run a task over a list, a few at a time, keeping the order of the answers. Items are started
 * in order, and none is started once `stop` says so: the answer is then the front of the list,
 * every item of it finished.
 */
export async function pool<T, R>(items: T[], size: number, task: (item: T) => Promise<R>, stop: () => boolean = () => false): Promise<R[]> {
  const out: R[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(size, items.length)) }, async () => {
      while (next < items.length && !stop()) {
        const i = next++;
        out[i] = await task(items[i]);
      }
    }),
  );
  return out.slice(0, next);
}

/** What to save for one post, from what it states now. */
export async function readPost(post: SourcePost, extract: Extract): Promise<StoredPost> {
  const { parsed, extractor } = await extract(post);
  return {
    id: post.id,
    subreddit: post.subreddit,
    posted_on: isoDay(dayOfTime(post.created * 1000)),
    edited_at: post.editedAt ? new Date(post.editedAt * 1000).toISOString() : null,
    text_hash: textHash(post),
    state: parsed.timelines.length ? "timeline" : parsed.pending ? "pending" : "none",
    timelines: parsed.timelines.map((t) => ({
      form: t.form,
      case_index: t.caseIndex,
      category: t.category,
      received_on: t.receivedOn,
      decided_on: t.decidedOn,
      outcome: t.outcome,
      premium: t.premium,
      office: t.office,
      review: t.review,
      notes: t.notes.filter((n) => n !== "ai"),
      extractor: t.notes.includes("ai") ? "ai-1" : extractor,
    })),
  };
}

/**
 * One post on its way to the store, unless this exact version of it is already stored: then it
 * is not read again, and only the time it was checked moves. Counts what it did.
 */
export async function readUnlessStored(
  post: SourcePost,
  known: Map<string, string>,
  extract: Extract,
  counts: Record<string, number>,
  force = false,
): Promise<StoredPost> {
  if (!force && known.get(post.id) === textHash(post)) {
    counts.same_version++;
    return { id: post.id, unchanged: true };
  }
  const stored = await readPost(post, extract);
  if (stored.state === "none") counts.rejected++;
  return stored;
}

export async function runSync(options: SyncOptions): Promise<SyncResult> {
  const { store, reddit, extract, subreddits } = options;
  const now = options.now ?? Date.now;
  const started = now();
  const overlap = options.overlapSeconds ?? 6 * 3600;
  const firstRead = options.firstReadSeconds ?? 3 * 86400;
  const maxPages = options.maxPages ?? 10;
  const log = options.log ?? (() => {});
  const run = await store.start(options.kind ?? "daily");
  if (run === null) return { ran: false, reason: "already_running" };

  const counts: Record<string, number> = {
    new: 0,
    unchanged: 0,
    corrected: 0,
    removed: 0,
    duplicate: 0,
    review: 0,
    fetched: 0,
    same_version: 0,
    rejected: 0,
    rechecked: 0,
    missing: 0,
    feeds: 0,
    unfinished: 0,
  };
  const add = (c: Counts) => {
    for (const k of ["new", "unchanged", "corrected", "removed"] as const) counts[k] += c[k];
    // These two are states, not events: the batch's view of the rows it touched.
    counts.duplicate += c.duplicate;
    counts.review += c.review;
  };
  const failedFeeds: string[] = [];
  const seen = new Set<string>();
  const outOfTime = () => options.budgetMs !== undefined && now() - started > options.budgetMs;
  const concurrency = options.concurrency ?? CONCURRENCY;
  const read = (p: SourcePost, known: Map<string, string>) => readUnlessStored(p, known, extract, counts, options.force);

  try {
    for (const subreddit of subreddits) {
      const feed = feedName(subreddit);
      if (outOfTime()) {
        counts.unfinished++;
        continue;
      }
      try {
        const saved = await store.checkpoint(feed);
        const since = saved > 0 ? saved - overlap : Math.floor(started / 1000) - firstRead;
        const posts = new Map<string, SourcePost>();
        let after: string | null = null;
        let newest = saved;
        for (let page = 0; page < maxPages; page++) {
          const got = await reddit.listNew(subreddit, after);
          let old = false;
          for (const p of got.posts) {
            // The entry's own time decides how far to page; a crosspost's original may be far older.
            if (p.listedAt < since) {
              old = true;
              continue;
            }
            newest = Math.max(newest, p.listedAt);
            if (!p.removed && !posts.has(p.id)) posts.set(p.id, p);
          }
          after = got.after;
          if (!after || !got.posts.length || old) break;
        }
        counts.fetched += posts.size;
        // Oldest first, so the checkpoint can move forward a chunk at a time and a run that
        // runs out of time picks up where it stopped.
        const fresh = [...posts.values()].filter((p) => !seen.has(p.id)).sort((a, b) => a.listedAt - b.listedAt);
        for (const p of fresh) seen.add(p.id);
        const known = await store.known(fresh.map((p) => p.id));
        // The whole feed is read together, not a chunk at a time: a chunk would wait for its
        // slowest AI answer before the next one could start. What was read before time ran out
        // is the oldest part of the feed, and all of it is saved.
        const done = await pool(fresh, concurrency, (p) => read(p, known), outOfTime);
        const complete = done.length === fresh.length;
        for (let i = 0; i < done.length; i += CHUNK) {
          const batch = done.slice(i, i + CHUNK);
          const last = complete && i + CHUNK >= fresh.length;
          add(await store.apply(run, feed, last ? newest : Math.max(saved, fresh[i + batch.length - 1].listedAt), batch));
        }
        if (!fresh.length) add(await store.apply(run, feed, newest, []));
        if (complete) counts.feeds++;
        else counts.unfinished++;
        log(`${feed}: ${posts.size} posts listed, ${fresh.length} to read${complete ? "" : " (out of time; continues next run)"}`);
      } catch (e) {
        failedFeeds.push(feed);
        log(`${feed}: failed (${e instanceof Error ? e.message : "error"}); its checkpoint is unchanged`);
      }
    }

    // Edits and deletions: an old post never shows up in "new" again, so read held posts by id.
    const ids = outOfTime() ? [] : (await store.recheckList(options.recheck ?? 1000)).filter((id) => !seen.has(id));
    for (let i = 0; i < ids.length; i += 100) {
      if (outOfTime()) break;
      const group = ids.slice(i, i + 100);
      let got: SourcePost[];
      try {
        got = await reddit.byIds(group);
      } catch {
        // A failed request says nothing about the posts: leave them exactly as they are.
        failedFeeds.push("recheck");
        continue;
      }
      const byId = new Map(got.map((p) => [p.id, p]));
      const known = await store.known(group);
      const batch = await pool(group, concurrency, async (id): Promise<StoredPost> => {
        const p = byId.get(id);
        counts.rechecked++;
        if (!p) {
          counts.missing++;
          return { id, missing: true };
        }
        if (p.removed) return { id, deleted: true, subreddit: p.subreddit, posted_on: isoDay(dayOfTime(p.created * 1000)) };
        return read(p, known);
      });
      add(await store.apply(run, null, null, batch));
    }

    const status = failedFeeds.length ? "failed" : "ok";
    const error = failedFeeds.length ? `Not finished: ${failedFeeds.join(", ")}` : null;
    await store.finish(run, status, counts, error);
    return { ran: true, run, status, counts, failedFeeds, error };
  } catch (e) {
    const error = e instanceof Error ? e.message.slice(0, 200) : "error";
    await store.finish(run, "failed", counts, error).catch(() => {});
    return { ran: true, run, status: "failed", counts, failedFeeds, error };
  }
}
