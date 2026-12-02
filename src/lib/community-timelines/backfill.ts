/**
 * The search backfill: for the kinds of case the newest-posts feed brings too few timelines for,
 * search each subreddit for the words people use when they share one, and put what is found
 * through the same reader, review and duplicate rules as the daily sync.
 *
 * Each search (one subreddit, one query) is read newest first, a page at a time, back to 12
 * months ago, which is as far as the charts look. Its cursor is a row in community_sync_state,
 * written in the same transaction as its last posts: once a search has a cursor it is finished
 * and is never requested again. A run does as many searches as fit in its time and its request
 * budget and the next run starts at the first search without a cursor.
 *
 * No post is read twice. A post found by several searches, or already held from the daily feed,
 * is recognised by its id and the fingerprint of its text and skipped. That also covers a search
 * that was cut off halfway: it is listed again (a few requests) and only the posts not yet saved
 * are read.
 *
 * Same storage rules as the daily sync: posts are held in memory only, and logs carry counts and
 * search names, never titles, text, authors or receipt numbers.
 */
import type { Reddit, SourcePost } from "./reddit.ts";
import { CONCURRENCY, pool, readUnlessStored, type Counts, type Extract, type Store } from "./sync.ts";

export type Search = { subreddit: string; query: string };

/**
 * What to search: for each thin form, the subreddits and the words. Chosen from a dry run of 212
 * candidate searches on 2026-12-02 (docs/community-timelines.md): a search is here when its
 * results held a timeline of a thin kind that no search above it had already found.
 *
 * A form number is written in quotes or without its hyphen. Reddit's search splits a bare
 * "I-131" into loose words: 9 of 94 results named the form, against 92 of 92 with quotes.
 */
export const BACKFILL: { form: string; in: Record<string, string[]> }[] = [
  {
    form: "N-400",
    in: {
      USCIS: ["N400 timeline", '"N-400" timeline', '"N-400" approved', "naturalization timeline", "citizenship timeline"],
      Citizenship: ["citizenship timeline", "timeline", "approved"],
      greencard: ['"N-400" approved'],
    },
  },
  {
    form: "I-131",
    in: {
      USCIS: ['"I-131" approved', "I131 approved", '"I-131" timeline', "reentry permit", '"re-entry permit"', "travel document approved"],
      greencard: ['"I-131" approved', "reentry permit", '"re-entry permit"', "travel document approved"],
      immigration: ["travel document approved"],
      DACA: ["advance parole approved", "travel document approved"],
    },
  },
  {
    form: "I-129",
    in: {
      h1b: [
        "H1B approved regular processing",
        "H1B extension approved",
        "H1B amendment approved",
        "H1B change of status approved",
        '"I-129" approved',
        "H1B timeline",
      ],
      USCIS: ["H1B extension approved", "H1B transfer approved", "H1B amendment approved", "H1B change of status approved", "H1B timeline"],
      immigration: ["H1B approved regular processing", "H1B extension approved", "H1B change of status approved"],
      f1visa: ["H1B approved regular processing", "H1B change of status approved"],
      tnvisa: ['"I-129" approved', "USCIS approved"],
      O1VisasEB1Greencards: ["O1 approved"],
    },
  },
  {
    form: "I-140",
    in: {
      USCIS: ['"I-140" approved', "I140 approved", '"I-140" timeline', "NIW approved regular processing", "EB1A approved", "EB2 approved"],
      h1b: ['"I-140" approved', "I140 regular processing", "NIW approved regular processing", "EB2 approved"],
      EB2_NIW: ['"I-140" approved', "I140 approved", '"I-140" timeline', "I140 regular processing"],
      eb_1a: ['"I-140" approved', "I140 approved", "EB1A approved"],
    },
  },
  {
    form: "I-821D",
    in: {
      DACA: ["DACA renewal approved", '"I-821D" approved'],
      USCIS: ["DACA renewal approved", "renewal approved timeline"],
      immigration: ["renewal approved timeline"],
    },
  },
  {
    // Refugee and asylee green cards. The dry run found none the rules reader could use; these
    // three stay because the kind has nothing at all.
    form: "I-485",
    in: { USCIS: ["asylee green card approved", 'asylee "I-485" timeline', 'refugee "I-485"'] },
  },
  {
    form: "I-539",
    in: {
      USCIS: ['"I-539" approved'],
      h1b: ['"I-539" approved', "H4 extension approved", "H4 approved"],
    },
  },
];

export const searchFeed = (s: Search) => `reddit:r/${s.subreddit}:search:${s.query.toLowerCase()}`;

/** Every search of the plan, once, in the plan's order. */
export function searches(plan = BACKFILL): Search[] {
  const out = new Map<string, Search>();
  for (const group of plan)
    for (const [subreddit, queries] of Object.entries(group.in))
      for (const query of queries) {
        const s = { subreddit, query };
        if (!out.has(searchFeed(s))) out.set(searchFeed(s), s);
      }
  return [...out.values()];
}

export type BackfillOptions = {
  store: Store;
  reddit: Reddit;
  extract: Extract;
  searches?: Search[];
  /** How far back a search is read. Decisions older than 12 months are not charted. */
  windowSeconds?: number;
  maxPages?: number;
  /** No new search is started once a run has made this many search requests. */
  maxRequests?: number;
  /** No new search and no new post is started after this long, so a time-limited function ends cleanly. */
  budgetMs?: number;
  /** Posts read at the same time (only matters when the reader waits on the AI). */
  concurrency?: number;
  now?: () => number;
  log?: (line: string) => void;
};

export type BackfillResult =
  | { ran: false; reason: "already_running" }
  | {
      ran: true;
      run: number;
      status: "ok" | "failed";
      counts: Record<string, number>;
      /** Searches still without a cursor: run again until this is 0. */
      remaining: number;
      failedFeeds: string[];
      error: string | null;
    };

/** Posts saved in one database call. */
const CHUNK = 40;

export async function runBackfill(options: BackfillOptions): Promise<BackfillResult> {
  const { store, reddit, extract } = options;
  const list = options.searches ?? searches();
  const now = options.now ?? Date.now;
  const started = now();
  const startedAt = Math.floor(started / 1000);
  const since = startedAt - (options.windowSeconds ?? 366 * 86400);
  const maxPages = options.maxPages ?? 10;
  const maxRequests = options.maxRequests ?? 250;
  const concurrency = options.concurrency ?? CONCURRENCY;
  const log = options.log ?? (() => {});
  const run = await store.start("backfill");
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
    requests: 0,
    searches: 0,
    finished_before: 0,
    remaining: 0,
  };
  const add = (c: Counts) => {
    for (const k of ["new", "unchanged", "corrected", "removed", "duplicate", "review"] as const) counts[k] += c[k];
  };
  const failedFeeds: string[] = [];
  /** Posts this run has already saved, whichever search found them. */
  const saved = new Set<string>();
  const outOfTime = () => options.budgetMs !== undefined && now() - started > options.budgetMs;

  try {
    for (const search of list) {
      const feed = searchFeed(search);
      try {
        // A cursor means this search was read to its end by an earlier run.
        if ((await store.checkpoint(feed)) > 0) {
          counts.finished_before++;
          continue;
        }
        if (outOfTime() || counts.requests >= maxRequests) {
          counts.remaining++;
          continue;
        }
        const posts = new Map<string, SourcePost>();
        let after: string | null = null;
        let complete = true;
        for (let page = 0; page < maxPages; page++) {
          if (page > 0 && outOfTime()) {
            complete = false;
            break;
          }
          const got = await reddit.search(search.subreddit, search.query, after);
          counts.requests++;
          let old = false;
          for (const p of got.posts) {
            if (p.listedAt < since) {
              old = true;
              continue;
            }
            if (!p.removed && !posts.has(p.id)) posts.set(p.id, p);
          }
          after = got.after;
          if (!after || !got.posts.length || old) break;
        }
        // Newest first, as listed. Posts another search of this run already saved are left out.
        const fresh = [...posts.values()].filter((p) => !saved.has(p.id));
        // A search that could not be listed to its end is not read: it is listed again next run.
        let done: Awaited<ReturnType<typeof readUnlessStored>>[] = [];
        if (complete) {
          const known = await store.known(fresh.map((p) => p.id));
          // The whole search is read together (see the daily sync), and no post is started once
          // time is up: what was read is then saved without a cursor.
          done = await pool(fresh, concurrency, (p) => readUnlessStored(p, known, extract, counts), outOfTime);
          complete = done.length === fresh.length;
        }
        for (let i = 0; i < done.length; i += CHUNK) {
          const batch = done.slice(i, i + CHUNK);
          // The cursor goes in with the search's last posts, all or nothing.
          const last = complete && i + CHUNK >= fresh.length;
          add(await store.apply(run, last ? feed : null, last ? startedAt : null, batch));
          for (const b of batch) saved.add(b.id);
          counts.fetched += batch.length;
        }
        if (complete && !fresh.length) add(await store.apply(run, feed, startedAt, []));
        if (complete) counts.searches++;
        else counts.remaining++;
        log(`${feed}: ${posts.size} posts listed, ${fresh.length} not yet seen this run${complete ? "" : " (out of time; listed again next run)"}`);
      } catch (e) {
        failedFeeds.push(feed);
        counts.remaining++;
        log(`${feed}: failed (${e instanceof Error ? e.message : "error"}); it has no cursor and is tried again next run`);
      }
    }
    const status = failedFeeds.length ? "failed" : "ok";
    const error = failedFeeds.length ? `Not finished: ${failedFeeds.slice(0, 5).join(", ")}${failedFeeds.length > 5 ? ` and ${failedFeeds.length - 5} more` : ""}` : null;
    await store.finish(run, status, counts, error);
    return { ran: true, run, status, counts, remaining: counts.remaining, failedFeeds, error };
  } catch (e) {
    const error = e instanceof Error ? e.message.slice(0, 200) : "error";
    await store.finish(run, "failed", counts, error).catch(() => {});
    return { ran: true, run, status: "failed", counts, remaining: counts.remaining, failedFeeds, error };
  }
}
