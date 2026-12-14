import { NextResponse } from "next/server";
import { forbidden, sameOrigin } from "@/lib/documents/vault";
import { asAnswers, cleanEmployer, firstEmployerIncomplete } from "@/lib/form-fill/i983-share";
import { checkSignedOn, cleanStrokes, expectedSigner, sameName } from "@/lib/form-fill/i983-sign";
import { connectionCountry, fingerprint, saveSignature } from "@/lib/form-fill/sign-server";
import { employerFinishedEmail } from "@/lib/email/form-share-emails";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { siteUrl } from "@/lib/email/unsubscribe";
import { isExpired, shareByToken, STUDENT_PAGE } from "@/lib/form-fill/share-server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The employer's side of the I-983 link: no account, the token is the key. Body:
 * { token, action: "load" | "save" | "finish" | "sign", answers? }. Returns only the employer's
 * part and the student's name; never Section 1. Nothing about the request is logged. After
 * sending it back, the official can sign their part online (phase 4): the signature covers the
 * answers as sent, and stops counting if the student changes them.
 */

const noStore = { headers: { "cache-control": "no-store" } };
const gone = () => NextResponse.json({ error: "This link doesn't work anymore. Ask the student to send you a new one." }, { status: 404 });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "This isn't available right now. Please try again later." }, { status: 503 });

  let body: { token?: unknown; action?: unknown; answers?: unknown; name?: unknown; strokes?: unknown; signedOn?: unknown; agree?: unknown; dso?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  const share = await shareByToken(admin, body.token);
  if (!share || (share.status === "open" && isExpired(share))) return gone();

  if (body.action === "load") {
    const answers = cleanEmployer(share.answers);
    const { data: sig } = await admin
      .from("form_signatures")
      .select("signed_at, content_hash")
      .eq("user_id", share.user_id)
      .eq("form", "i-983")
      .eq("signer", "employer")
      .eq("part", "plan")
      .maybeSingle<{ signed_at: string; content_hash: string }>();
    const signedAt = sig && sig.content_hash === fingerprint(asAnswers(answers), "plan", "employer") ? sig.signed_at : null;
    return NextResponse.json(
      { studentName: share.student_name, employerName: share.employer_name, status: share.status, finishedAt: share.finished_at, expiresAt: share.expires_at, answers, signedAt },
      noStore,
    );
  }

  if (body.action === "sign") {
    if (share.status !== "finished") return NextResponse.json({ error: "Send it back to the student first." }, { status: 409 });
    if (body.agree !== true || body.dso !== true) return NextResponse.json({ error: "Tick both boxes to sign online.", field: "agree" }, { status: 400 });
    const signedOn = checkSignedOn(body.signedOn, new Date());
    if (!signedOn) return NextResponse.json({ error: "Check the date on your device and try again." }, { status: 400 });
    const a = asAnswers(cleanEmployer(share.answers));
    const expected = expectedSigner(a, "employer");
    if (!expected) return NextResponse.json({ error: "The form doesn't say who signs. Ask the student for a new link." }, { status: 422 });
    const name = typeof body.name === "string" ? body.name : "";
    if (!sameName(name, expected)) return NextResponse.json({ error: `Only ${expected} can sign, as named on the form. Type the name as shown.`, field: "signName" }, { status: 400 });
    try {
      await saveSignature(admin, { userId: share.user_id, signer: "employer", part: "plan", a, name: expected, strokes: cleanStrokes(body.strokes), signedOn, country: connectionCountry(request), shareId: share.id });
    } catch {
      return NextResponse.json({ error: "We couldn't save the signature. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ signedAt: new Date().toISOString() }, noStore);
  }

  if (share.status !== "open") return NextResponse.json({ error: "You've already sent this back to the student." }, { status: 409 });
  const now = new Date().toISOString();

  if (body.action === "save") {
    const answers = cleanEmployer(body.answers);
    const { error } = await admin.from("form_shares").update({ answers, updated_at: now }).eq("id", share.id).eq("status", "open");
    if (error) return NextResponse.json({ error: "We couldn't save your answers. Please try again." }, { status: 500 });
    return NextResponse.json({ savedAt: now }, noStore);
  }

  if (body.action === "finish") {
    const missing = firstEmployerIncomplete(asAnswers(cleanEmployer(share.answers)));
    if (missing) return NextResponse.json({ error: "Some answers are missing.", step: missing }, { status: 422 });
    const { error } = await admin.from("form_shares").update({ status: "finished", finished_at: now, updated_at: now }).eq("id", share.id).eq("status", "open");
    if (error) return NextResponse.json({ error: "We couldn't send it back. Please try again." }, { status: 500 });

    // Tell the student. A failed email doesn't undo the finish: they also see it on their page.
    if (emailEnabled()) {
      try {
        const [{ data: user }, { data: profile }] = await Promise.all([
          admin.auth.admin.getUserById(share.user_id),
          admin.from("profiles").select("first_name").eq("user_id", share.user_id).maybeSingle<{ first_name: string | null }>(),
        ]);
        const to = user?.user?.email;
        if (to) await sendEmail({ to, ...employerFinishedEmail({ firstName: profile?.first_name ?? null, employerName: share.employer_name, link: `${siteUrl()}${STUDENT_PAGE}` }) });
      } catch {
        // Seen on their page instead.
      }
    }
    return NextResponse.json({ ok: true }, noStore);
  }

  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
}
