import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { BULLETIN_FROM, bulletinOutEmail } from "@/lib/bulletin/emails";
import { oneClickUnsubscribeUrl, unsubscribePageUrl } from "@/lib/bulletin/links";
import { newestBulletinOut } from "@/lib/bulletin/posts";
import { COMPANY } from "@/lib/company";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

/** Most emails in one run, and how many go out side by side. The next run takes the rest. */
const BATCH = 100;
const SIDE_BY_SIDE = 4;
/** Stop starting new emails after this long, so the run ends inside maxDuration. */
const BUDGET_MS = 40_000;
/** Give up on a run after this many failed emails: the mail server is probably refusing us. */
const MAX_FAILED = 8;
/** A sign-up nobody confirmed is deleted after this many days. */
const UNCONFIRMED_DAYS = 30;

type Subscriber = { id: string; email: string; last_sent_slug: string | null };

/** Vercel Cron calls this with "Authorization: Bearer <CRON_SECRET>". */
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Hourly: email the newest Visa Bulletin post that is out to everyone on the list who doesn't
 * have it yet, once each. A post is out when its `bulletin.out` date is set (src/lib/blog/types.ts),
 * so publishing that change is what starts the send. Each person is claimed before their email
 * goes (last_sent_slug), so two runs can't email the same person twice; a failed send gives
 * the claim back for the next run. Also deletes sign-ups nobody confirmed.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  const started = Date.now();

  const stale = new Date(started - UNCONFIRMED_DAYS * 86_400_000).toISOString();
  const tidy = await admin.from("bulletin_subscribers").delete().is("confirmed_at", null).lt("created_at", stale);
  if (tidy.error) console.error("Visa Bulletin tidy-up failed:", tidy.error.message);

  const post = newestBulletinOut();
  if (!post) return NextResponse.json({ ok: true, sent: 0 });

  const { data, error } = await admin
    .from("bulletin_subscribers")
    .select("id, email, last_sent_slug")
    .not("confirmed_at", "is", null)
    .or(`last_sent_slug.is.null,last_sent_slug.neq.${post.slug}`)
    .order("confirmed_at")
    .limit(BATCH)
    .returns<Subscriber[]>();
  if (error) return NextResponse.json({ ok: false }, { status: 500 });

  let sent = 0;
  let failed = 0;
  const deliver = async (s: Subscriber) => {
    const page = unsubscribePageUrl(s.id);
    const oneClick = oneClickUnsubscribeUrl(s.id);
    if (!page || !oneClick) return void failed++;
    // Claim first: only the run whose update changes the row sends.
    const claim = await admin
      .from("bulletin_subscribers")
      .update({ last_sent_slug: post.slug, last_sent_at: new Date().toISOString() })
      .eq("id", s.id)
      .or(`last_sent_slug.is.null,last_sent_slug.neq.${post.slug}`)
      .select("id")
      .maybeSingle();
    if (claim.error || !claim.data) return;
    try {
      await sendEmail({
        to: s.email,
        replyTo: COMPANY.email.support,
        fromName: BULLETIN_FROM,
        unsubscribeUrl: oneClick,
        ...bulletinOutEmail({ post, unsubscribeUrl: page }),
      });
      sent++;
    } catch (e) {
      failed++;
      console.error("Visa Bulletin email failed:", e instanceof Error ? e.message : "unknown error");
      // The mail server refused this address itself: trying again every hour won't help, so
      // they keep the claim and miss this one. Anything else gives the claim back.
      if ((e as { code?: string }).code === "EENVELOPE") return;
      await admin.from("bulletin_subscribers").update({ last_sent_slug: s.last_sent_slug, last_sent_at: null }).eq("id", s.id);
    }
  };

  for (let i = 0; i < data.length && failed < MAX_FAILED && Date.now() - started < BUDGET_MS; i += SIDE_BY_SIDE) {
    await Promise.all(data.slice(i, i + SIDE_BY_SIDE).map(deliver));
  }
  return NextResponse.json({ ok: true, post: post.slug, sent, failed, more: data.length === BATCH });
}
