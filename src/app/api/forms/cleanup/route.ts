import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Saved form answers not changed for this many days are deleted (Privacy Policy, form fill). */
const KEEP_DAYS = 90;

/** Vercel Cron calls this with "Authorization: Bearer <CRON_SECRET>". */
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** I-983 employer links are deleted this many days after they finish, expire or stop being used. */
const SHARE_KEEP_DAYS = 30;

/** Daily: delete form-fill drafts nobody has touched for 90 days, and old employer links. */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  const before = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString();
  const { error, count } = await admin.from("form_drafts").delete({ count: "exact" }).lt("updated_at", before);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });

  const old = new Date(Date.now() - SHARE_KEEP_DAYS * 86_400_000).toISOString();
  const shares = await Promise.all([
    admin.from("form_shares").delete({ count: "exact" }).in("status", ["replaced", "cancelled"]).lt("updated_at", old),
    admin.from("form_shares").delete({ count: "exact" }).eq("status", "finished").lt("finished_at", old),
    admin.from("form_shares").delete({ count: "exact" }).eq("status", "open").lt("expires_at", old),
  ]);
  if (shares.some((r) => r.error)) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, deleted: count ?? 0, sharesDeleted: shares.reduce((n, r) => n + (r.count ?? 0), 0) });
}
