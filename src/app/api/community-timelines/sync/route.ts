import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FIELD_OFFICES } from "@/lib/field-office";
import { runBackfill } from "@/lib/community-timelines/backfill";
import { extractor } from "@/lib/community-timelines/extract";
import { redditClient, SUBREDDITS } from "@/lib/community-timelines/reddit";
import { supabaseStore } from "@/lib/community-timelines/store-supabase";
import { runSync } from "@/lib/community-timelines/sync";

export const maxDuration = 300;
/**
 * No new post is started after this long. Posts already with the AI reader are still waited for
 * (45 seconds at most) and then saved, which leaves about half a minute before the limit above.
 */
const BUDGET_MS = 225_000;

/** Vercel Cron calls this with "Authorization: Bearer <CRON_SECRET>". */
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Daily at 08:00 UTC (vercel.json): read each subreddit's new posts since its saved checkpoint,
 * keep the case timelines they state, and read held posts again for edits and deletions. See
 * docs/community-timelines.md. The answer and the logs carry counts only.
 *
 * With ?backfill=1 (called by hand, never by the cron) it runs one pass of the search backfill
 * instead: as many searches as fit in the time and request budget. The answer says how many are
 * left; call it again until that is 0.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const admin = createAdminClient();
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;
  if (!admin || !clientId || !clientSecret) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });

  // The AI reader is off unless switched on here and given a key (see the comparison in the docs).
  const aiKey = process.env.COMMUNITY_AI === "on" ? process.env.GOOGLE_API_KEY : undefined;
  const ai = { asked: 0, failed: 0 };
  const params = new URL(request.url).searchParams;
  const store = supabaseStore(admin);
  const reddit = redditClient({ clientId, clientSecret, pauseMs: 300 });
  const extract = extractor({
    offices: FIELD_OFFICES.map((o) => ({ code: o.code, name: o.name })),
    ai: aiKey ? { apiKey: aiKey } : null,
    onAi: (ok) => (ok ? ai.asked++ : ai.failed++),
  });
  const log = (line: string) => console.log(`[community-timelines] ${line}`);

  if (params.get("backfill") === "1") {
    // 250 requests a pass is a quarter of what Reddit allows in ten minutes, so passes run
    // back to back, and the daily job beside them, stay well inside the limit.
    const result = await runBackfill({ store, reddit, extract, maxRequests: 250, budgetMs: BUDGET_MS, log });
    if (!result.ran) {
      console.log("[community-timelines] backfill skipped: another run is still going");
      return NextResponse.json({ ok: true, skipped: result.reason });
    }
    console.log(`[community-timelines] backfill run ${result.run} ${result.status} ${JSON.stringify({ ...result.counts, ai_asked: ai.asked, ai_failed: ai.failed })}`);
    return NextResponse.json(
      { ok: result.status === "ok", run: result.run, remaining: result.remaining, counts: result.counts, error: result.error },
      { status: result.status === "ok" ? 200 : 500 },
    );
  }

  const result = await runSync({
    store,
    reddit,
    extract,
    subreddits: SUBREDDITS,
    // ?force=1 reads every held post again, for after the reader itself has changed.
    force: params.get("force") === "1",
    budgetMs: BUDGET_MS,
    log,
  });
  if (!result.ran) {
    console.log("[community-timelines] skipped: another run is still going");
    return NextResponse.json({ ok: true, skipped: result.reason });
  }
  console.log(`[community-timelines] run ${result.run} ${result.status} ${JSON.stringify({ ...result.counts, ai_asked: ai.asked, ai_failed: ai.failed })}`);
  return NextResponse.json(
    { ok: result.status === "ok", run: result.run, counts: result.counts, error: result.error },
    { status: result.status === "ok" ? 200 : 500 },
  );
}
