import { NextResponse } from "next/server";
import { forbidden, sameOrigin } from "@/lib/documents/vault";
import { asAnswers, cleanEmployer, firstEmployerIncomplete } from "@/lib/form-fill/i983-share";
import { employerFinishedEmail } from "@/lib/email/form-share-emails";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { siteUrl } from "@/lib/email/unsubscribe";
import { isExpired, shareByToken, STUDENT_PAGE } from "@/lib/form-fill/share-server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The employer's side of the I-983 link: no account, the token is the key. Body:
 * { token, action: "load" | "save" | "finish", answers? }. Returns only the employer's part and
 * the student's name; never Section 1. Nothing about the request is logged.
 */

const noStore = { headers: { "cache-control": "no-store" } };
const gone = () => NextResponse.json({ error: "This link doesn't work anymore. Ask the student to send you a new one." }, { status: 404 });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "This isn't available right now. Please try again later." }, { status: 503 });

  let body: { token?: unknown; action?: unknown; answers?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  const share = await shareByToken(admin, body.token);
  if (!share || (share.status === "open" && isExpired(share))) return gone();

  if (body.action === "load") {
    return NextResponse.json(
      { studentName: share.student_name, employerName: share.employer_name, status: share.status, finishedAt: share.finished_at, expiresAt: share.expires_at, answers: cleanEmployer(share.answers) },
      noStore,
    );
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
