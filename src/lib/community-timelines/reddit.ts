/**
 * Reddit's commercial Data API, app-only (client credentials): the newest posts of a subreddit,
 * a search inside one subreddit, and posts by id. Reads the rate-limit headers on every answer, waits when few requests are
 * left, and retries temporary failures with a growing pause. Nothing here is stored; a post is
 * held in memory only while it is read.
 */
import { createHash } from "node:crypto";
import type { RawPost } from "./parse.ts";

/**
 * The subreddits whose newest posts are read every day. The last five were added on 2026-12-02,
 * after the API confirmed each is public and a search of it returned timelines for forms we hold
 * few of (DACA renewals and advance parole, N-400, I-140, TN and O-1 petitions). USCitizenship,
 * k1visa and GreenCardProcess were removed on 2026-12-03: the first has had no post in three years,
 * the second is restricted and the third doesn't exist, so every run read nothing from them.
 */
export const SUBREDDITS = [
  "USCIS",
  "immigration",
  "f1visa",
  "h1b",
  "greencard",
  "EB2_NIW",
  "DACA",
  "Citizenship",
  "eb_1a",
  "tnvisa",
  "O1VisasEB1Greencards",
];
const USER_AGENT = "web:case-timelines:v2.0 (timeline sync)";

export type SourcePost = RawPost & {
  /** Removed by a moderator or deleted by its author: the text is gone at the source. */
  removed: boolean;
  /** When the listing entry itself was posted (for a crosspost, later than the original's `created`). */
  listedAt: number;
};

/** The parts of Reddit's post object this reads. */
type Thing = {
  id?: string;
  subreddit?: string;
  created_utc?: number;
  edited?: number | boolean;
  title?: string;
  selftext?: string;
  is_self?: boolean;
  removed_by_category?: string | null;
  crosspost_parent_list?: Thing[];
};

/**
 * A post written on someone's profile page has "u_" and their username where a subreddit's name
 * would be. That is a username, and usernames are never kept.
 */
const community = (name: string | undefined) => (name && !/^u_/i.test(name) ? name : undefined);

/**
 * One post as we read it. A native crosspost carries the post it points to, and is read as that
 * original (its id, date and text), so the same timeline shared to three subreddits is one post.
 * Its subreddit is the original's, or the one it was listed in when the original sits on a
 * profile page. Link posts with no text of their own are skipped.
 */
export function normalize(d: Thing | undefined | null): SourcePost | null {
  if (!d) return null;
  const original = d.crosspost_parent_list?.[0];
  const p = original ?? d;
  if (!p.id || (!original && !d.is_self)) return null;
  const text = p.selftext ?? "";
  return {
    id: p.id,
    subreddit: community(p.subreddit) ?? community(d.subreddit) ?? "",
    created: p.created_utc ?? 0,
    listedAt: d.created_utc ?? p.created_utc ?? 0,
    editedAt: typeof p.edited === "number" && p.edited > 0 ? p.edited : null,
    title: p.title ?? "",
    text,
    removed: text === "[deleted]" || text === "[removed]" || Boolean(p.removed_by_category),
  };
}

/** A fingerprint of a post's title and text. The text itself is never stored. */
export function textHash(post: { title: string; text: string }): string {
  const flat = `${post.title}\n${post.text}`.toLowerCase().replace(/\s+/g, " ").trim();
  return createHash("sha256").update(flat).digest("hex").slice(0, 32);
}

export type Reddit = {
  /** One page of a subreddit's newest posts and the cursor for the next page (null at the end). */
  listNew(subreddit: string, after: string | null): Promise<{ posts: SourcePost[]; after: string | null }>;
  /**
   * One page of a search inside one subreddit: posts of the last 12 months, newest first, and the
   * cursor for the next page (null at the end). Reddit stops a search after about 250 posts.
   */
  search(subreddit: string, query: string, after: string | null): Promise<{ posts: SourcePost[]; after: string | null }>;
  /** Posts by id, at most 100. Only posts Reddit returned are in the answer. */
  byIds(ids: string[]): Promise<SourcePost[]>;
};

export type RedditOptions = {
  clientId: string;
  clientSecret: string;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  /** Pause between requests. */
  pauseMs?: number;
  log?: (line: string) => void;
};

export class RedditError extends Error {}

export function redditClient(options: RedditOptions): Reddit & { requests: () => number } {
  const run = options.fetch ?? fetch;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const pause = options.pauseMs ?? 650;
  let token: string | null = null;
  let requests = 0;

  async function getToken() {
    const auth = Buffer.from(`${options.clientId}:${options.clientSecret}`).toString("base64");
    const r = await run("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: { authorization: `Basic ${auth}`, "content-type": "application/x-www-form-urlencoded", "user-agent": USER_AGENT },
      body: "grant_type=client_credentials",
    });
    const j = (await r.json().catch(() => ({}))) as { access_token?: string };
    if (!j.access_token) throw new RedditError(`Token request failed: ${r.status}`);
    token = j.access_token;
  }

  /** GET with the rate limit obeyed. Throws RedditError when it still fails after the retries. */
  async function get(path: string): Promise<unknown> {
    let wait = 2000;
    for (let attempt = 0; attempt < 5; attempt++) {
      if (!token) await getToken();
      let r: Response;
      try {
        r = await run(`https://oauth.reddit.com${path}`, { headers: { authorization: `Bearer ${token}`, "user-agent": USER_AGENT } });
      } catch {
        await sleep(wait);
        wait *= 2;
        continue;
      }
      requests++;
      const remaining = Number(r.headers.get("x-ratelimit-remaining"));
      const reset = Number(r.headers.get("x-ratelimit-reset"));
      const limited = r.headers.has("x-ratelimit-remaining") && Number.isFinite(remaining) && remaining <= 10 && Number.isFinite(reset);
      if (limited) {
        options.log?.(`rate limit: ${remaining} left, waiting ${reset}s`);
        await sleep((reset + 1) * 1000);
      } else await sleep(pause);
      if (r.status === 401) {
        token = null;
        continue;
      }
      if (r.status === 429 || r.status >= 500) {
        await sleep(Math.max(Number.isFinite(reset) && r.status === 429 ? reset * 1000 : 0, wait));
        wait *= 2;
        continue;
      }
      if (!r.ok) throw new RedditError(`${r.status} on ${path.split("?")[0]}`);
      return r.json();
    }
    throw new RedditError(`No answer after retries on ${path.split("?")[0]}`);
  }

  type Listing = { data?: { after?: string | null; children?: { data?: Thing }[] } };
  const things = (j: unknown) => ((j as Listing)?.data?.children ?? []).map((k) => normalize(k.data)).filter((p): p is SourcePost => p !== null);

  return {
    requests: () => requests,
    async listNew(subreddit, after) {
      const j = await get(`/r/${subreddit}/new?limit=100&raw_json=1${after ? `&after=${after}` : ""}`);
      return { posts: things(j), after: (j as Listing)?.data?.after ?? null };
    },
    async search(subreddit, query, after) {
      const q = encodeURIComponent(query);
      const j = await get(`/r/${subreddit}/search?q=${q}&restrict_sr=1&sort=new&t=year&limit=100&raw_json=1${after ? `&after=${after}` : ""}`);
      return { posts: things(j), after: (j as Listing)?.data?.after ?? null };
    },
    async byIds(ids) {
      if (!ids.length) return [];
      const j = await get(`/api/info?raw_json=1&id=${ids.map((i) => `t3_${i}`).join(",")}`);
      return things(j);
    },
  };
}
