import { NextResponse } from "next/server";
import { verifyBulletinLink } from "@/lib/bulletin/links";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Takes the address in a signed link off the Visa Bulletin list by deleting its row. Mail apps
 * POST here directly (List-Unsubscribe-Post: One-Click); the /email/visa-bulletin page's button
 * posts a form and is sent back to that page to see the result. Only POST changes anything, so
 * link scanners that open the email's links can't unsubscribe someone by accident.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const id = verifyBulletinLink("unsubscribe", url.searchParams.get("s"), url.searchParams.get("t"));
  const fromPage = (request.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded") &&
    !(await request.clone().text()).includes("List-Unsubscribe=One-Click");
  const back = (state: string) => NextResponse.redirect(new URL(`/email/visa-bulletin?${state}`, url.origin), 303);

  if (!id) return fromPage ? back("invalid=1") : NextResponse.json({ ok: false }, { status: 400 });
  const admin = createAdminClient();
  if (!admin) return fromPage ? back("error=1") : NextResponse.json({ ok: false }, { status: 503 });

  // Already gone counts as done: the link works however many times it is pressed.
  const { error } = await admin.from("bulletin_subscribers").delete().eq("id", id);
  if (error) return fromPage ? back("error=1") : NextResponse.json({ ok: false }, { status: 500 });
  return fromPage ? back("stopped=1") : NextResponse.json({ ok: true });
}
