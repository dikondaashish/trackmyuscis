/**
 * What /admin/timelines shows: the daily runs, the communities read, what has been collected and
 * the review queue. Server only (secret key). Words here are for the admin, so Reddit is named.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUBREDDITS } from "./reddit.ts";

/** The cron in vercel.json runs the sync at 08:00 UTC. */
export const RUN_HOUR_UTC = 8;
/** A community that has saved nothing new for this long is worth a look. */
export const QUIET_DAYS = 7;
/** No finished run for this long means the daily run is behind or stopped. */
export const LATE_HOURS = 26;

export const TIMELINE_STATUSES = ["published", "review", "duplicate", "withdrawn", "rejected"] as const;
export type TimelineStatus = (typeof TIMELINE_STATUSES)[number];

/** Why the reader held a timeline back, as a short label and one plain sentence. */
export const REASONS: Record<string, { label: string; help: string }> = {
  ambiguous_date: {
    label: "Unclear date",
    help: "A date like 03/04 could be March 4 or April 3, and the post doesn't show which. Check which one it means.",
  },
  short_timeline: {
    label: "Very fast",
    help: "Decided within 14 days without premium processing. It can be real, or a date was misread.",
  },
  duration_mismatch: {
    label: "Dates don't add up",
    help: "The post gives a length, like “approved in 8 months”, that doesn't match its dates.",
  },
  multiple_cases: {
    label: "Several cases",
    help: "The post has more than one case of this form and they can't be told apart cleanly.",
  },
  suspected_duplicate: {
    label: "Maybe posted twice",
    help: "An earlier post has the same form, dates and outcome. It may be the same person posting again, or two people.",
  },
  readers_disagree: {
    label: "Readers disagree",
    help: "The rule reader and the AI reader found different timelines in this post.",
  },
  legacy_unverified: {
    label: "Old reader",
    help: "Saved by the first reader, which was often wrong, and not read again since.",
  },
};

export const reasonLabel = (r: string) => REASONS[r]?.label ?? r.replace(/_/g, " ");

/** Notes the reader leaves on a timeline, for the reviewer. */
export const NOTES: Record<string, string> = {
  duration_confirmed: "The length the post gives matches its dates.",
  received_is_filing_date: "The received date is the filing date the post gives.",
  received_is_notice_date: "The received date is the date on the receipt notice.",
  year_inferred: "A year wasn't written; it was worked out from the other dates.",
};

/** The run counters, in the order shown, with what each one means. */
export const RUN_COUNTS = [
  { key: "fetched", label: "Posts read", help: "New posts listed in the communities since the last run." },
  { key: "new", label: "New timelines", help: "Timelines stored for the first time. Shown on case pages at once unless held for review." },
  { key: "review", label: "Held for review", help: "Timelines in the posts this run touched that wait for an admin." },
  { key: "corrected", label: "Updated", help: "The post was edited and now gives different dates or outcome." },
  { key: "removed", label: "Removed", help: "The post was deleted or no longer gives the timeline, so it's hidden." },
  { key: "duplicate", label: "Duplicates", help: "The same text posted again, or another post with the same form, dates and outcome." },
  { key: "rejected", label: "No timeline", help: "Posts that don't give a full timeline (form, received date, decision date and outcome). Nothing is kept from them." },
  { key: "rechecked", label: "Rechecked", help: "Older posts read again to catch edits and deletions." },
] as const;

export type Run = {
  id: number;
  kind: string;
  started_at: string;
  finished_at: string | null;
  status: "running" | "ok" | "failed";
  counts: Record<string, number>;
  error: string | null;
};

/** The next scheduled run after `now`. */
export function nextRun(now = Date.now()) {
  const d = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), RUN_HOUR_UTC);
  return new Date(next > now ? next : next + 86_400_000);
}

/** "4 min 34 s", "52 s". */
export function took(start: string, end: string | null) {
  if (!end) return "Still running";
  const s = Math.max(0, Math.round((Date.parse(end) - Date.parse(start)) / 1000));
  return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`;
}

const feedOf = (subreddit: string) => `reddit:r/${subreddit}:new`;

/** Every row of a select, 1,000 at a time (the API's page size). */
async function all<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await page(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return out;
  }
}

export type Community = { subreddit: string; lastSaved: string | null; shown: number; waiting: number; quiet: boolean };

export type Overview = {
  runs: Run[];
  byStatus: Record<TimelineStatus, number>;
  communities: Community[];
  /** Shown timelines from posts in subreddits we don't read: crossposts and backfill searches. */
  otherShown: number;
  byForm: { form: string; shown: number; waiting: number }[];
  /** When this was read, so the page and its warnings agree on one moment. */
  now: number;
};

export async function timelineOverview(db: SupabaseClient): Promise<Overview> {
  const now = Date.now();
  const [runs, timelines, posts, state] = await Promise.all([
    db
      .from("community_sync_runs")
      .select("id, kind, started_at, finished_at, status, counts, error")
      .order("started_at", { ascending: false })
      .limit(14)
      .then((r) => {
        if (r.error) throw new Error(r.error.message);
        return (r.data ?? []) as Run[];
      }),
    all<{ source_id: string; status: TimelineStatus; form_type: string }>((a, b) =>
      db.from("community_timelines").select("source_id, status, form_type").order("id").range(a, b),
    ),
    all<{ source_id: string; subreddit: string | null }>((a, b) =>
      db.from("community_posts").select("source_id, subreddit").eq("state", "timeline").order("source_id").range(a, b),
    ),
    db
      .from("community_sync_state")
      .select("feed, checkpoint")
      .in("feed", SUBREDDITS.map(feedOf))
      .then((r) => {
        if (r.error) throw new Error(r.error.message);
        return (r.data ?? []) as { feed: string; checkpoint: number }[];
      }),
  ]);

  const byStatus = Object.fromEntries(TIMELINE_STATUSES.map((s) => [s, 0])) as Record<TimelineStatus, number>;
  for (const t of timelines) byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;

  const subOf = new Map(posts.map((p) => [p.source_id, (p.subreddit ?? "").toLowerCase()]));
  const read = new Map(SUBREDDITS.map((s) => [s.toLowerCase(), s]));
  const tally = new Map<string, { shown: number; waiting: number }>(SUBREDDITS.map((s) => [s, { shown: 0, waiting: 0 }]));
  const forms = new Map<string, { shown: number; waiting: number }>();
  let otherShown = 0;
  for (const t of timelines) {
    if (t.status !== "published" && t.status !== "review") continue;
    const key = t.status === "published" ? "shown" : "waiting";
    const sub = read.get(subOf.get(t.source_id) ?? "");
    if (sub) tally.get(sub)![key]++;
    else if (key === "shown") otherShown++;
    const f = forms.get(t.form_type) ?? { shown: 0, waiting: 0 };
    f[key]++;
    forms.set(t.form_type, f);
  }

  const saved = new Map(state.map((s) => [s.feed, s.checkpoint]));
  const communities = SUBREDDITS.map((subreddit) => {
    const cp = saved.get(feedOf(subreddit)) ?? 0;
    const lastSaved = cp > 0 ? new Date(cp * 1000).toISOString() : null;
    return { subreddit, lastSaved, ...tally.get(subreddit)!, quiet: !lastSaved || now - cp * 1000 > QUIET_DAYS * 86_400_000 };
  }).sort((a, b) => b.shown - a.shown);

  const byForm = [...forms].map(([form, n]) => ({ form, ...n })).sort((a, b) => b.shown + b.waiting - (a.shown + a.waiting));
  return { runs, byStatus, communities, otherShown, byForm, now };
}

export type QueueItem = {
  id: number;
  source_id: string;
  form_type: string;
  filing_category: string | null;
  received_on: string;
  decided_on: string;
  outcome: "approved" | "denied";
  premium: boolean | null;
  office: string | null;
  status: TimelineStatus;
  review_reasons: string[];
  notes: string[];
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  /** From the post: where and when it was posted. */
  subreddit: string | null;
  posted_on: string | null;
  reviewer: string | null;
};

export const QUEUE_VIEWS = ["waiting", "published", "rejected"] as const;
export type QueueView = (typeof QUEUE_VIEWS)[number];
export const PAGE_SIZE = 25;

/** One page of the queue (waiting) or of the decisions admins made (published or rejected). */
export async function reviewQueue(db: SupabaseClient, view: QueueView, reason: string | null, page: number) {
  let q = db
    .from("community_timelines")
    .select(
      "id, source_id, form_type, filing_category, received_on, decided_on, outcome, premium, office, status, review_reasons, notes, reviewed_by, reviewed_at, review_note",
      { count: "exact" },
    );
  if (view === "waiting") {
    q = q.eq("status", "review").order("decided_on", { ascending: false }).order("id", { ascending: false });
    if (reason) q = q.contains("review_reasons", [reason]);
  } else {
    q = q.eq("status", view).not("reviewed_at", "is", null).order("reviewed_at", { ascending: false });
  }
  const from = page * PAGE_SIZE;
  const [{ data, count, error }, reasonRows, decided] = await Promise.all([
    q.range(from, from + PAGE_SIZE - 1),
    all<{ review_reasons: string[] }>((a, b) => db.from("community_timelines").select("review_reasons").eq("status", "review").order("id").range(a, b)),
    Promise.all(
      (["published", "rejected"] as const).map((s) =>
        db
          .from("community_timelines")
          .select("id", { count: "exact", head: true })
          .eq("status", s)
          .not("reviewed_at", "is", null)
          .then((r) => [s, r.count ?? 0] as const),
      ),
    ),
  ]);
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Omit<QueueItem, "subreddit" | "posted_on" | "reviewer">[];

  const ids = [...new Set(rows.map((r) => r.source_id))];
  const people = [...new Set(rows.map((r) => r.reviewed_by).filter((x): x is string => !!x))];
  const [{ data: postRows }, { data: profileRows }] = await Promise.all([
    ids.length ? db.from("community_posts").select("source_id, subreddit, posted_on").in("source_id", ids) : Promise.resolve({ data: [] }),
    people.length ? db.from("profiles").select("user_id, email").in("user_id", people) : Promise.resolve({ data: [] }),
  ]);
  const post = new Map((postRows ?? []).map((p) => [p.source_id as string, p as { subreddit: string | null; posted_on: string | null }]));
  const email = new Map((profileRows ?? []).map((p) => [p.user_id as string, (p.email as string | null) ?? null]));

  const reasonCounts = new Map<string, number>();
  for (const r of reasonRows) for (const x of r.review_reasons) reasonCounts.set(x, (reasonCounts.get(x) ?? 0) + 1);

  return {
    items: rows.map(
      (r): QueueItem => ({
        ...r,
        subreddit: post.get(r.source_id)?.subreddit || null,
        posted_on: post.get(r.source_id)?.posted_on ?? null,
        reviewer: r.reviewed_by ? (email.get(r.reviewed_by) ?? "an admin") : null,
      }),
    ),
    total: count ?? 0,
    counts: { waiting: reasonRows.length, published: decided[0][1], rejected: decided[1][1] } as Record<QueueView, number>,
    reasons: [...reasonCounts].sort((a, b) => b[1] - a[1]),
  };
}

/** Everyone who can review: the admins of this panel, by email. */
export async function reviewers(db: SupabaseClient) {
  const { data } = await db.from("admins").select("user_id");
  const ids = (data ?? []).map((a) => a.user_id as string);
  if (!ids.length) return [];
  const { data: profiles } = await db.from("profiles").select("user_id, email").in("user_id", ids);
  return (profiles ?? []).map((p) => (p.email as string | null) ?? "an admin");
}
