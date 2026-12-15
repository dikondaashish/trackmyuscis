import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import { isEmail } from "@/lib/form-fill/common";
import { checkEvaluation, cleanI983, EVAL_KINDS, firstIncomplete, type EvalKind, type I983Answers } from "@/lib/form-fill/i983";
import { cleanEvaluation, isEvalPurpose, pickEmployer, pickEvaluation, SHARE_DAYS, SHARE_PURPOSES, SHARES_PER_DAY, studentName } from "@/lib/form-fill/i983-share";
import { expectedSigner } from "@/lib/form-fill/i983-sign";
import { currentShare, hashToken, headerSafe, newToken, shareLink, shareSummary } from "@/lib/form-fill/share-server";
import { fingerprint } from "@/lib/form-fill/sign-server";
import { employerInviteEmail, evaluationSignEmail } from "@/lib/email/form-share-emails";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * The student's links for their employer (docs/i983-plan.md, phases 2 and 4). GET: the plan
 * link's state, and each evaluation link's. POST { purpose?, employerName, employerEmail?, send? }:
 * make a new link from the saved answers (replacing any open one for the same purpose) and, if
 * asked, email it. "plan" (the default) asks the employer to fill in their part; "mid" or
 * "final" asks the official to read and sign that evaluation. DELETE: cancel every link (a new
 * plan). All need the Documents passcode lock open, like the draft.
 */

const noStore = { headers: { "cache-control": "no-store" } };
const unavailable = () => NextResponse.json({ error: "Inviting your employer isn't available right now. Please try again later." }, { status: 503 });

/** An evaluation link's state, and whether it still shows the evaluation as saved now. */
async function evaluationShare(admin: SupabaseClient, userId: string, kind: EvalKind, a: I983Answers | null) {
  const row = await currentShare(admin, userId, kind);
  const summary = shareSummary(row);
  if (!row || !summary) return null;
  const current = !!a && fingerprint(cleanEvaluation(row.answers, kind), kind, "employer") === fingerprint(a, kind, "employer");
  return { ...summary, current };
}

async function evaluationShares(admin: SupabaseClient, userId: string, a: I983Answers | null) {
  const [mid, final] = await Promise.all(EVAL_KINDS.map((k) => evaluationShare(admin, userId, k, a)));
  return { mid, final };
}

export async function GET() {
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();
  const { data: draft } = await signed.supabase.from("form_drafts").select("answers").eq("form", "i-983").maybeSingle<{ answers: unknown }>();
  const a = draft ? cleanI983(draft.answers) : null;
  const [share, evaluations] = await Promise.all([currentShare(admin, signed.user.id), evaluationShares(admin, signed.user.id, a)]);
  return NextResponse.json({ share: shareSummary(share), evaluations, emailEnabled: emailEnabled() }, noStore);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();
  const { supabase, user } = signed;

  let body: { purpose?: unknown; employerName?: unknown; employerEmail?: unknown; send?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  const employerName = typeof body.employerName === "string" ? body.employerName.trim().slice(0, 120) : "";
  const employerEmail = typeof body.employerEmail === "string" ? body.employerEmail.trim().slice(0, 320) : "";
  const send = body.send === true;
  const purpose = body.purpose === undefined ? "plan" : SHARE_PURPOSES.find((p) => p === body.purpose);
  if (!purpose) return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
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
  if (isEvalPurpose(purpose)) {
    if (Object.keys(checkEvaluation(purpose, answers)).length) return NextResponse.json({ error: "Write this evaluation first." }, { status: 422 });
    if (!expectedSigner(answers, "employer")) return NextResponse.json({ error: "Add who signs for your employer first.", step: "site" }, { status: 422 });
  }
  const name = studentName(answers);

  // Any open link for the same purpose stops working: the employer gets only the newest one. An
  // old evaluation link goes even once signed, since its copy of the evaluation is out of date.
  await admin
    .from("form_shares")
    .update({ status: "replaced", answers: {}, updated_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("form", "i-983")
    .eq("purpose", purpose)
    .in("status", isEvalPurpose(purpose) ? ["open", "finished"] : ["open"]);

  const token = newToken();
  const expiresAt = new Date(Date.now() + SHARE_DAYS * 86_400_000).toISOString();
  const { data: row, error } = await admin
    .from("form_shares")
    .insert({
      user_id: user.id,
      form: "i-983",
      purpose,
      token_hash: hashToken(token),
      student_name: name,
      employer_name: employerName,
      employer_email: employerEmail || null,
      // The plan link: the employer's part. An evaluation link: the name, that evaluation and who signs.
      answers: isEvalPurpose(purpose) ? pickEvaluation(answers, purpose) : pickEmployer(answers),
      expires_at: expiresAt,
    })
    .select("id")
    .single<{ id: string }>();
  if (error || !row) return NextResponse.json({ error: "We couldn't make the link. Please try again." }, { status: 500 });

  const link = shareLink(token);
  let emailError: string | null = null;
  if (send) {
    try {
      const message = isEvalPurpose(purpose)
        ? evaluationSignEmail({ employerName, studentName: name, kind: purpose, link, expiresAt })
        : employerInviteEmail({ employerName, studentName: name, link, expiresAt });
      await sendEmail({ to: employerEmail, ...message, fromName: `${headerSafe(name)} via TrackMyUSCIS`, replyTo: user.email ?? undefined });
      await admin.from("form_shares").update({ sent_at: new Date().toISOString() }).eq("id", row.id);
    } catch {
      emailError = "We couldn't send the email. Copy the link and send it yourself.";
    }
  }
  const share = isEvalPurpose(purpose) ? await evaluationShare(admin, user.id, purpose, answers) : shareSummary(await currentShare(admin, user.id));
  return NextResponse.json({ link, emailError, share }, noStore);
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();
  // { purpose } cancels that one link; no body (a new plan) cancels every link.
  let body: { purpose?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    // No body: every link.
  }
  const purpose = SHARE_PURPOSES.find((p) => p === body.purpose);
  let query = admin
    .from("form_shares")
    .update({ status: "cancelled", answers: {}, updated_at: new Date().toISOString() })
    .eq("user_id", signed.user.id)
    .eq("form", "i-983")
    .in("status", ["open", "finished"]);
  if (purpose) query = query.eq("purpose", purpose);
  await query;
  return NextResponse.json({ ok: true }, noStore);
}
