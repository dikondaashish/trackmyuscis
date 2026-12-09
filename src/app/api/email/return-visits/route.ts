import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { billingEnabled } from "@/lib/billing/stripe";
import { emailEnabled } from "@/lib/email/send";
import { runCheckoutNotes, runPredictionNotes, runWelcomeNotes } from "@/lib/return-visit/notes";
import { deliverNote, leftCheckouts, predictionReady, supabaseNoteStore } from "@/lib/return-visit/server";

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
 * Daily at 15:00 UTC (vercel.json), mid-morning in the U.S.: three notes for saved cases with no
 * plan (src/lib/return-visit/notes.ts has the rules). First "your welcome price ends soon", once
 * per account the day before it ends; then "your plan isn't on yet", for a payment page opened
 * and left unpaid; then "our prediction for your case is ready", once per case. The welcome note
 * goes first because it has a deadline, and an account gets one a day.
 * Only while paid plans are on: with them off, nothing is behind a plan to come back for.
 *
 * With ?dry=1 (called by hand, never by the cron) nothing is recorded or sent, and `sent` is how
 * many notes a real run would send now. The answer and the logs carry counts only: the prediction
 * note's at the top level, as before, the others under `welcome` and `checkout`.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  if (!billingEnabled()) return NextResponse.json({ ok: true, off: true });

  const dryRun = new URL(request.url).searchParams.get("dry") === "1";
  try {
    const started = Date.now();
    const job = { store: supabaseNoteStore(admin), predict: predictionReady(admin), deliver: deliverNote, dryRun };
    const welcome = await runWelcomeNotes({ ...job, budgetMs: BUDGET_MS });
    console.log(`[return-visit] welcome notes${dryRun ? " (dry run)" : ""} ${JSON.stringify(welcome)}`);
    const checkout = await runCheckoutNotes({ ...job, left: leftCheckouts, budgetMs: Math.max(0, BUDGET_MS - (Date.now() - started)) });
    console.log(`[return-visit] checkout notes${dryRun ? " (dry run)" : ""} ${JSON.stringify(checkout)}`);
    // All three notes share the one time budget.
    const counts = await runPredictionNotes({ ...job, budgetMs: Math.max(0, BUDGET_MS - (Date.now() - started)) });
    console.log(`[return-visit] prediction notes${dryRun ? " (dry run)" : ""} ${JSON.stringify(counts)}`);
    const failed = welcome.failed + checkout.failed + counts.failed;
    if (failed) console.error(`Return-visit emails: ${failed} failed`);
    return NextResponse.json({ ok: true, dryRun, ...counts, welcome, checkout });
  } catch (error) {
    console.error("Return-visit emails failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
