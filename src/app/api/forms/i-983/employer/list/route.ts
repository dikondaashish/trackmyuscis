import { NextResponse } from "next/server";
import { employerEmail, employerList } from "@/lib/form-fill/employer-server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The employer page's list: every I-983 link students sent to the signed-in person's confirmed
 * email. Only the student's name, what the link is for and where it stands.
 */
export async function GET() {
  const email = await employerEmail();
  if (!email) return NextResponse.json({ error: "Sign in with your work email." }, { status: 401 });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "This isn't available right now. Please try again later." }, { status: 503 });
  return NextResponse.json({ email, items: await employerList(admin, email) }, { headers: { "cache-control": "no-store" } });
}
