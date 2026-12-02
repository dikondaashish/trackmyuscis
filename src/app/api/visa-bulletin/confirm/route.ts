import { NextResponse } from "next/server";
import { verifyBulletinLink } from "@/lib/bulletin/links";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The link in the Visa Bulletin confirmation email. Opening it puts that address on the list,
 * then shows the result on /email/visa-bulletin. Opening it again changes nothing.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const back = (state: string) => NextResponse.redirect(new URL(`/email/visa-bulletin?${state}`, url.origin), 303);

  const id = verifyBulletinLink("confirm", url.searchParams.get("s"), url.searchParams.get("t"));
  if (!id) return back("invalid=1");
  const admin = createAdminClient();
  if (!admin) return back("error=1");

  const { data, error } = await admin.from("bulletin_subscribers").select("id, confirmed_at").eq("id", id).maybeSingle();
  if (error) return back("error=1");
  // No row: they unsubscribed, or the sign-up was never confirmed and has been deleted.
  if (!data) return back("invalid=1");
  if (!data.confirmed_at) {
    const { error: failed } = await admin
      .from("bulletin_subscribers")
      .update({ confirmed_at: new Date().toISOString() })
      .eq("id", id)
      .is("confirmed_at", null);
    if (failed) return back("error=1");
  }
  return back("confirmed=1");
}
