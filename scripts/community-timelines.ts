/**
 * Shared case timelines from the command line. The daily job (the route
 * /api/community-timelines/sync) does the routine work; this is for a first load, a reconcile
 * after the reader changes, and looking at what the reader finds.
 *
 *   node --experimental-strip-types scripts/community-timelines.ts read  <posts.json> [--show N]
 *   node --experimental-strip-types scripts/community-timelines.ts audit <posts.json> <stored.json>
 *   node --experimental-strip-types scripts/community-timelines.ts sql   <posts.json> <out-dir> [--known ids.txt] [--pending-days N]
 *   node --env-file=.env.local --experimental-strip-types scripts/community-timelines.ts apply <posts.json> [--pending-days N]
 *   node --env-file=.env.local --experimental-strip-types scripts/community-timelines.ts sync
 *   node --env-file=.env.local --experimental-strip-types scripts/community-timelines.ts backfill [--plan]
 *
 * <posts.json> is a file of raw posts ({ id, subreddit, created, edited?, title, text }) kept
 * OUTSIDE the repo, such as scripts/reddit-collect.mjs writes. read prints what the reader finds.
 * audit compares it with rows already stored. sql writes the batches as SQL (for the Supabase SQL
 * editor when the secret key isn't on this machine). apply stores them with SUPABASE_SECRET_KEY.
 * sync runs the daily job here (REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, SUPABASE_SECRET_KEY).
 * backfill runs one pass of the search backfill here (same three keys); --plan only lists its searches.
 * Nothing is printed but counts and, with --show, the dates read.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { runBackfill, searches } from "../src/lib/community-timelines/backfill.ts";
import { extractor } from "../src/lib/community-timelines/extract.ts";
import type { Office } from "../src/lib/community-timelines/parse.ts";
import { redditClient, SUBREDDITS, type SourcePost } from "../src/lib/community-timelines/reddit.ts";
import { supabaseStore } from "../src/lib/community-timelines/store-supabase.ts";
import { readPost, runSync, type StoredPost } from "../src/lib/community-timelines/sync.ts";

const [command, ...rest] = process.argv.slice(2);
const flag = (name: string) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : undefined);
const paths = rest.filter((a, i) => !a.startsWith("--") && !(rest[i - 1] ?? "").startsWith("--"));

/** USCIS field offices, from the newest processing times snapshot in the repo. */
function offices(): Office[] {
  const dir = path.join(import.meta.dirname, "../src/lib/processing-times-data");
  const newest = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .at(-1)!;
  const data = JSON.parse(fs.readFileSync(path.join(dir, newest), "utf8")) as { forms: Record<string, { offices: { code: string; name: string }[] }[]> };
  const byCode = new Map<string, Office>();
  for (const o of (data.forms["N-400"] ?? []).flatMap((c) => c.offices))
    if (/^[A-Z]{3}$/.test(o.code)) byCode.set(o.code, { code: o.code, name: o.name.replace(/\s[A-Z]{2}$/, "") });
  return [...byCode.values()];
}

type Raw = { id: string; subreddit?: string; created: number; edited?: number | null; title?: string; text?: string };
const posts = (file: string): SourcePost[] =>
  (JSON.parse(fs.readFileSync(file, "utf8")) as Raw[]).map((p) => ({
    id: p.id,
    subreddit: p.subreddit ?? "",
    created: p.created,
    listedAt: p.created,
    editedAt: typeof p.edited === "number" && p.edited > 0 ? p.edited : null,
    title: p.title ?? "",
    text: p.text ?? "",
    removed: false,
  }));

/** Every post worth storing: one that states a timeline, one still waiting (if recent), or one already stored. */
async function batch(file: string, known: Set<string>, pendingDays: number): Promise<{ stored: StoredPost[]; read: number }> {
  const extract = extractor({ offices: offices() });
  const all = posts(file);
  const since = Date.now() / 1000 - pendingDays * 86400;
  const stored: StoredPost[] = [];
  for (const p of all) {
    const s = await readPost(p, extract);
    if (s.state === "timeline" || known.has(p.id) || (s.state === "pending" && p.created >= since)) stored.push(s);
  }
  return { stored, read: all.length };
}

const tally = (list: string[]) =>
  Object.entries(list.reduce<Record<string, number>>((a, k) => ((a[k] = (a[k] ?? 0) + 1), a), {}))
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${k} ${n}`)
    .join("\n  ");

const applyStatement = (group: StoredPost[]) => "select public.community_apply_batch(null, null, null, $J$" + JSON.stringify(group) + "$J$::jsonb);\n";

if (command === "read") {
  const { stored, read } = await batch(paths[0], new Set(), 0);
  const rows = stored.flatMap((s) => (s.timelines ?? []).map((t) => ({ ...t, post: s.id })));
  console.log(`${rows.length} timelines from ${stored.filter((s) => s.state === "timeline").length} of ${read} posts`);
  console.log(`  ${tally(rows.map((t) => (t.review.length ? `review: ${t.review.join("+")}` : "publishable")))}`);
  const kind = (t: (typeof rows)[number]) =>
    `${t.form} ${t.category ?? "(kind not stated)"} ${t.premium === null ? "premium not stated" : t.premium ? "premium" : "regular"}`;
  console.log(`by form and kind (publishable only):\n  ${tally(rows.filter((t) => !t.review.length).map(kind))}`);
  for (const t of rows.slice(0, Number(flag("--show") ?? 0))) console.log(JSON.stringify(t));
} else if (command === "audit") {
  // Rows already stored (source_id, form_type, received_on, decided_on, outcome) against what the reader states now.
  const before = JSON.parse(fs.readFileSync(paths[1], "utf8")) as {
    source_id: string;
    form_type: string;
    received_on: string;
    decided_on: string;
    outcome: string;
  }[];
  const have = new Set(posts(paths[0]).map((p) => p.id));
  const { stored } = await batch(paths[0], new Set(before.map((b) => b.source_id)), 0);
  const now = new Map(stored.flatMap((s) => (s.timelines ?? []).filter((t) => t.case_index === 0).map((t) => [`${s.id}|${t.form}`, t] as const)));
  const verdict = before.map((b) => {
    if (!have.has(b.source_id)) return "can't be traced to a post (kept out of the list)";
    const t = now.get(`${b.source_id}|${b.form_type}`);
    if (!t) return "no longer read as a timeline (withdrawn, kept out of the list)";
    const same = t.received_on === b.received_on && t.decided_on === b.decided_on && t.outcome === b.outcome;
    if (t.review.length) return `${same ? "same dates" : "dates corrected"}, held for review (${t.review.join("+")})`;
    return same ? "confirmed, same dates" : "dates corrected";
  });
  console.log(`${before.length} stored rows:\n  ${tally(verdict)}`);
} else if (command === "sql") {
  const known = new Set(flag("--known") ? fs.readFileSync(flag("--known")!, "utf8").split(/\s+/).filter(Boolean) : []);
  const { stored } = await batch(paths[0], known, Number(flag("--pending-days") ?? 180));
  fs.mkdirSync(paths[1], { recursive: true });
  let files = 0;
  for (let i = 0; i < stored.length; i += 150)
    fs.writeFileSync(path.join(paths[1], `batch-${String(files++).padStart(3, "0")}.sql`), applyStatement(stored.slice(i, i + 150)));
  console.log(`${stored.length} posts in ${files} files in ${paths[1]}; run them in order, twice is safe`);
} else if (command === "apply") {
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.from("community_timelines").select("source_id").limit(100000);
  if (error) throw new Error(error.message);
  const { stored } = await batch(paths[0], new Set((data ?? []).map((r) => String(r.source_id))), Number(flag("--pending-days") ?? 180));
  const store = supabaseStore(admin);
  const run = await store.start("reconcile");
  if (run === null) throw new Error("Another run is still going");
  const total = { new: 0, unchanged: 0, corrected: 0, removed: 0, duplicate: 0, review: 0 };
  try {
    for (let i = 0; i < stored.length; i += 150) {
      const c = await store.apply(run, null, null, stored.slice(i, i + 150));
      for (const k of Object.keys(total) as (keyof typeof total)[]) total[k] += c[k];
    }
    await store.finish(run, "ok", { posts: stored.length }, null);
  } catch (e) {
    await store.finish(run, "failed", { posts: stored.length }, e instanceof Error ? e.message.slice(0, 200) : "error");
    throw e;
  }
  console.log(`${stored.length} posts stored: ${JSON.stringify(total)}`);
} else if (command === "sync") {
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const result = await runSync({
    store: supabaseStore(admin),
    reddit: redditClient({ clientId: process.env.REDDIT_CLIENT_ID!, clientSecret: process.env.REDDIT_CLIENT_SECRET!, log: console.log }),
    extract: extractor({
      offices: offices(),
      ai: process.env.COMMUNITY_AI === "on" && process.env.GOOGLE_API_KEY ? { apiKey: process.env.GOOGLE_API_KEY } : null,
    }),
    subreddits: SUBREDDITS,
    log: console.log,
  });
  console.log(JSON.stringify(result));
} else if (command === "backfill" && rest.includes("--plan")) {
  const list = searches();
  for (const s of list) console.log(`r/${s.subreddit}: ${s.query}`);
  console.log(`${list.length} searches`);
} else if (command === "backfill") {
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const result = await runBackfill({
    store: supabaseStore(admin),
    reddit: redditClient({ clientId: process.env.REDDIT_CLIENT_ID!, clientSecret: process.env.REDDIT_CLIENT_SECRET!, log: console.log }),
    extract: extractor({
      offices: offices(),
      ai: process.env.COMMUNITY_AI === "on" && process.env.GOOGLE_API_KEY ? { apiKey: process.env.GOOGLE_API_KEY } : null,
    }),
    maxRequests: 250,
    log: console.log,
  });
  console.log(JSON.stringify(result));
} else {
  console.error("Usage: community-timelines.ts read|audit|sql|apply|sync|backfill … (see the top of the file)");
  process.exit(1);
}
