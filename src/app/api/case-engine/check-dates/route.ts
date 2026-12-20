import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { caseEngineEnabled, engine } from "@/lib/case-engine/client";
import { byAccount, newerCheckDates, type CheckDateRow } from "@/lib/case-engine/check-dates";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 120;

/** How many accounts are asked about at the same time. */
const AT_ONCE = 4;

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
 * Every few hours: copies the engine's last check date onto each saved case, so "Checked" on the
 * case page shows when USCIS was really last asked, not when the status last changed. Reads the
 * engine's own records for receipt numbers people saved; it never asks USCIS anything itself.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  if (!caseEngineEnabled()) return NextResponse.json({ ok: true, skipped: "engine off" });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });

  const { data, error } = await admin
    .from("cases")
    .select("id, user_id, receipt_number, last_checked_at")
    .not("engine_registered_at", "is", null)
    .returns<(CheckDateRow & { user_id: string })[]>();
  if (error) return NextResponse.json({ ok: false }, { status: 500 });

  const accounts = [...byAccount(data ?? []).entries()];
  let updated = 0;
  let failed = 0;
  for (let i = 0; i < accounts.length; i += AT_ONCE) {
    await Promise.all(
      accounts.slice(i, i + AT_ONCE).map(async ([userId, rows]) => {
        try {
          const remote = await engine.list(userId);
          for (const change of newerCheckDates(rows, remote)) {
            const { error: e } = await admin.from("cases").update({ last_checked_at: change.last_checked_at }).eq("id", change.id);
            if (e) throw e;
            updated++;
          }
        } catch {
          failed++;
        }
      }),
    );
  }

  const result = { accounts: accounts.length, updated, failed };
  console.log("Case check dates:", JSON.stringify(result));
  // A few accounts failing is the engine being slow; all of them failing is worth a red cron.
  const ok = accounts.length === 0 || failed < accounts.length;
  return NextResponse.json({ ok, ...result }, { status: ok ? 200 : 500 });
}
