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

/** Daily: delete form-fill drafts nobody has touched for 90 days. */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  const before = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString();
  const { error, count } = await admin.from("form_drafts").delete({ count: "exact" }).lt("updated_at", before);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, deleted: count ?? 0 });
}
