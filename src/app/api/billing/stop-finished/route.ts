import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { stopAllFinishedMonthly } from "@/lib/billing/entitlement";
import { billingEnabled } from "@/lib/billing/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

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
 * Daily: any Monthly plan still renewing though its case is finished or removed is set to stop
 * at the end of the month already paid for. Backs up the stop that runs when a status changes.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  if (!billingEnabled()) return NextResponse.json({ ok: true, skipped: "billing off" });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  try {
    const result = await stopAllFinishedMonthly(admin);
    console.log("Monthly plan sweep:", JSON.stringify(result));
    return NextResponse.json({ ok: result.failed === 0, ...result }, { status: result.failed ? 500 : 200 });
  } catch (error) {
    console.error("Monthly plan sweep failed:", error instanceof Error ? error.message : JSON.stringify(error));
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
