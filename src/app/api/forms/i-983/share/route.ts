import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import { isEmail } from "@/lib/form-fill/common";
import { cleanI983, firstIncomplete } from "@/lib/form-fill/i983";
import { pickEmployer, SHARE_DAYS, SHARES_PER_DAY, studentName } from "@/lib/form-fill/i983-share";
import { currentShare, hashToken, headerSafe, newToken, shareLink, shareSummary } from "@/lib/form-fill/share-server";
import { employerInviteEmail } from "@/lib/email/form-share-emails";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The student's link for their employer (docs/i983-plan.md, phase 2). GET: its state. POST:
 * make a new link from the saved answers (replacing any open one) and, if asked, email it.
 * DELETE: cancel the open link. All need the Documents passcode lock open, like the draft.
 */

const noStore = { headers: { "cache-control": "no-store" } };
const unavailable = () => NextResponse.json({ error: "Inviting your employer isn't available right now. Please try again later." }, { status: 503 });

export async function GET() {
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();
  return NextResponse.json({ share: shareSummary(await currentShare(admin, signed.user.id)), emailEnabled: emailEnabled() }, noStore);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();
  const { supabase, user } = signed;

  let body: { employerName?: unknown; employerEmail?: unknown; send?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  const employerName = typeof body.employerName === "string" ? body.employerName.trim().slice(0, 120) : "";
  const employerEmail = typeof body.employerEmail === "string" ? body.employerEmail.trim().slice(0, 320) : "";
  const send = body.send === true;
  if (!employerName) return NextResponse.json({ error: "Enter your supervisor's name.", field: "inviteName" }, { status: 400 });
  if ((send || employerEmail) && !isEmail(employerEmail)) return NextResponse.json({ error: "Enter a valid work email.", field: "inviteEmail" }, { status: 400 });
  if (send && !emailEnabled()) return NextResponse.json({ error: "We can't send email right now. Copy the link and send it yourself." }, { status: 503 });

  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { count } = await admin.from("form_shares").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
  if ((count ?? 0) >= SHARES_PER_DAY) return NextResponse.json({ error: "You've made several links today. Please try again tomorrow." }, { status: 429 });

  const { data: draft } = await supabase.from("form_drafts").select("answers").eq("form", "i-983").maybeSingle<{ answers: unknown }>();
  if (!draft) return NextResponse.json({ error: "Fill in your part of the form first." }, { status: 404 });
  const answers = cleanI983(draft.answers);
  const missing = firstIncomplete(answers);
  if (missing) return NextResponse.json({ error: "Some answers are missing.", step: missing }, { status: 422 });
  const name = studentName(answers);

  // Any open link stops working: the employer gets only the newest one.
  await admin.from("form_shares").update({ status: "replaced", answers: {}, updated_at: new Date().toISOString() }).eq("user_id", user.id).eq("form", "i-983").eq("status", "open");

  const token = newToken();
  const expiresAt = new Date(Date.now() + SHARE_DAYS * 86_400_000).toISOString();
  const { data: row, error } = await admin
    .from("form_shares")
    .insert({ user_id: user.id, form: "i-983", token_hash: hashToken(token), student_name: name, employer_name: employerName, employer_email: employerEmail || null, answers: pickEmployer(answers), expires_at: expiresAt })
    .select("id")
    .single<{ id: string }>();
  if (error || !row) return NextResponse.json({ error: "We couldn't make the link. Please try again." }, { status: 500 });

  const link = shareLink(token);
  let emailError: string | null = null;
  if (send) {
    try {
      const message = employerInviteEmail({ employerName, studentName: name, link, expiresAt });
      await sendEmail({ to: employerEmail, ...message, fromName: `${headerSafe(name)} via TrackMyUSCIS`, replyTo: user.email ?? undefined });
      await admin.from("form_shares").update({ sent_at: new Date().toISOString() }).eq("id", row.id);
    } catch {
      emailError = "We couldn't send the email. Copy the link and send it yourself.";
    }
  }
  return NextResponse.json({ link, emailError, share: shareSummary(await currentShare(admin, user.id)) }, noStore);
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();
  await admin
    .from("form_shares")
    .update({ status: "cancelled", answers: {}, updated_at: new Date().toISOString() })
    .eq("user_id", signed.user.id)
    .eq("form", "i-983")
    .in("status", ["open", "finished"]);
  return NextResponse.json({ ok: true }, noStore);
}
