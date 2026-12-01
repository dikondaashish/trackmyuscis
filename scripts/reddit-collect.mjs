/**
 * A one-time wide read of immigration subreddits with the Reddit commercial API (app-only
 * OAuth), for a first load or a newly added subreddit. The daily job
 * (/api/community-timelines/sync) keeps things current after that, so this is rarely needed again.
 * Writes the raw posts (id, subreddit, date, last edit, title, text) to a JSON file OUTSIDE the
 * repo; scripts/community-timelines.ts then reads them and keeps only the form, kind and dates.
 * Respects Reddit's rate-limit headers and pauses when few requests are left.
 *
 * Usage: node --env-file=.env.local scripts/reddit-collect.mjs <out.json> [--since-days N]
 * Needs REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET. Merges into <out.json> if it exists.
 */
import fs from "node:fs";

const UA = "web:case-timelines:v1.0 (timeline collection script)";
const SUBREDDITS = ["USCIS", "immigration", "f1visa", "h1b", "greencard", "USCitizenship", "k1visa", "GreenCardProcess", "EB2_NIW"];
// One search per form (how people write it) plus the usual timeline words.
const QUERIES = [
  "timeline approved",
  "approved",
  "approval",
  "card is being produced",
  "case was approved",
  "denied",
  "I-765 approved",
  "EAD approved",
  "OPT approved",
  "STEM OPT approved",
  "I-485 approved",
  "green card approved",
  "I-130 approved",
  "I-140 approved",
  "NIW approved",
  "I-129 approved",
  "H1B approved",
  "I-539 approved",
  "H4 approved",
  "I-131 approved",
  "advance parole approved",
  "N-400 approved",
  "oath ceremony timeline",
  "I-751 approved",
  "ROC approved",
  "I-90 approved",
  "DACA renewal approved",
  "I-129F approved",
  "K1 approved",
  "I-360 approved",
  "I-821 TPS approved",
];
const PAGES = 10; // Reddit stops a listing after about 1,000 results.

const out = process.argv[2];
if (!out) throw new Error("Usage: reddit-collect.mjs <out.json>");
const sinceArg = process.argv.indexOf("--since-days");
const sinceDays = sinceArg > 0 ? Number(process.argv[sinceArg + 1]) : null;
const since = sinceDays ? Date.now() / 1000 - sinceDays * 86400 : 0;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let token = null;
let requests = 0;

async function getToken() {
  const auth = Buffer.from(`${process.env.REDDIT_CLIENT_ID}:${process.env.REDDIT_CLIENT_SECRET}`).toString("base64");
  const r = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: { authorization: `Basic ${auth}`, "content-type": "application/x-www-form-urlencoded", "user-agent": UA },
    body: "grant_type=client_credentials",
  });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Token request failed: ${r.status}`);
  token = j.access_token;
}

/** GET with the rate-limit headers obeyed: pause until the window resets when 10 or fewer requests are left. */
async function get(path) {
  for (let attempt = 0; attempt < 5; attempt++) {
    if (!token) await getToken();
    const r = await fetch(`https://oauth.reddit.com${path}`, { headers: { authorization: `Bearer ${token}`, "user-agent": UA } });
    requests++;
    const remaining = Number(r.headers.get("x-ratelimit-remaining"));
    const reset = Number(r.headers.get("x-ratelimit-reset"));
    if (Number.isFinite(remaining) && remaining <= 10 && Number.isFinite(reset)) {
      console.log(`  rate limit: ${remaining} left, waiting ${reset}s`);
      await sleep((reset + 1) * 1000);
    } else await sleep(650);
    if (r.status === 401) {
      token = null;
      continue;
    }
    if (r.status === 429 || r.status >= 500) {
      await sleep(Math.max(reset || 0, 10) * 1000);
      continue;
    }
    if (r.status === 403 || r.status === 404) return null; // private, banned or missing subreddit
    if (!r.ok) throw new Error(`${r.status} on ${path}`);
    return r.json();
  }
  return null;
}

const posts = new Map(fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")).map((p) => [p.id, p]) : []);
const before = posts.size;

async function listing(base, label) {
  let after = null;
  let added = 0;
  for (let page = 0; page < PAGES; page++) {
    const j = await get(`${base}${base.includes("?") ? "&" : "?"}limit=100&raw_json=1${after ? `&after=${after}` : ""}`);
    const kids = j?.data?.children ?? [];
    let old = false;
    for (const k of kids) {
      if (k.data?.created_utc < since) old = true;
      // A native crosspost is read as the post it points to, so one timeline is one post.
      const d = k.data?.crosspost_parent_list?.[0] ?? k.data;
      if (!d?.id || (d === k.data && !d.is_self)) continue;
      if (posts.has(d.id)) continue;
      posts.set(d.id, {
        id: d.id,
        subreddit: d.subreddit,
        created: d.created_utc,
        edited: typeof d.edited === "number" ? d.edited : null,
        title: d.title ?? "",
        text: d.selftext ?? "",
      });
      added++;
    }
    after = j?.data?.after;
    if (!after || !kids.length || old) break;
  }
  console.log(`${label}: +${added} (total ${posts.size}, requests ${requests})`);
}

for (const sub of SUBREDDITS) {
  await listing(`/r/${sub}/new`, `r/${sub} new`);
  for (const q of QUERIES) {
    await listing(`/r/${sub}/search?q=${encodeURIComponent(q)}&restrict_sr=1&sort=new&t=all`, `r/${sub} "${q}"`);
  }
  fs.writeFileSync(out, JSON.stringify([...posts.values()]));
}
fs.writeFileSync(out, JSON.stringify([...posts.values()]));
console.log(`done: ${posts.size} posts (${posts.size - before} new), ${requests} requests`);
