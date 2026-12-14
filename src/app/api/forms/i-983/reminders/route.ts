import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import { cleanI983 } from "@/lib/form-fill/i983";
import { reminderRow, stopReminders, syncReminders } from "@/lib/form-fill/i983-reminders";
import { emailEnabled } from "@/lib/email/send";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The student's I-983 evaluation reminders (docs/i983-plan.md, phase 3). GET: on or off.
 * PUT { on }: turn them on (dates from the saved answers) or off. Off by default.
 */

const noStore = { headers: { "cache-control": "no-store" } };
const unavailable = () => NextResponse.json({ error: "Reminders aren't available right now. Please try again later." }, { status: 503 });

export async function GET() {
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return NextResponse.json({ on: false, available: false }, noStore);
  return NextResponse.json({ on: !!(await reminderRow(admin, signed.user.id)), available: true }, noStore);
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return unavailable();

  let body: { on?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  if (body.on !== true) {
    await stopReminders(admin, signed.user.id);
    return NextResponse.json({ on: false }, noStore);
  }

  const { data: draft } = await signed.supabase.from("form_drafts").select("answers").eq("form", "i-983").maybeSingle<{ answers: unknown }>();
  if (!draft) return NextResponse.json({ error: "Fill in your form first." }, { status: 404 });
  try {
    await syncReminders(admin, signed.user.id, cleanI983(draft.answers), true);
  } catch {
    return NextResponse.json({ error: "We couldn't turn on reminders. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ on: true }, noStore);
}
