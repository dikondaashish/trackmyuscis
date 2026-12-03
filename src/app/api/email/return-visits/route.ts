import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { billingEnabled } from "@/lib/billing/stripe";
import { emailEnabled } from "@/lib/email/send";
import { runPredictionNotes } from "@/lib/return-visit/notes";
import { deliverNote, predictionReady, supabaseNoteStore } from "@/lib/return-visit/server";

export const maxDuration = 120;
/** No new case is started after this long, which leaves room for the one being worked on. */
const BUDGET_MS = 90_000;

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
 * Daily at 15:00 UTC (vercel.json), mid-morning in the U.S.: the "our prediction for your case is
 * ready" note for saved cases with no plan, once each (src/lib/return-visit/notes.ts has the rules).
 * Only while paid plans are on: with them off, nothing is behind a plan to come back for.
 *
 * With ?dry=1 (called by hand, never by the cron) nothing is recorded or sent, and `sent` is how
 * many notes a real run would send now. The answer and the logs carry counts only.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  if (!billingEnabled()) return NextResponse.json({ ok: true, off: true });

  const dryRun = new URL(request.url).searchParams.get("dry") === "1";
  try {
    const counts = await runPredictionNotes({
      store: supabaseNoteStore(admin),
      predict: predictionReady(admin),
      deliver: deliverNote,
      budgetMs: BUDGET_MS,
      dryRun,
    });
    console.log(`[return-visit] prediction notes${dryRun ? " (dry run)" : ""} ${JSON.stringify(counts)}`);
    if (counts.failed) console.error(`Return-visit emails: ${counts.failed} failed`);
    return NextResponse.json({ ok: true, dryRun, ...counts });
  } catch (error) {
    console.error("Return-visit emails failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
