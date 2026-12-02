import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { FormMessage } from "@/components/auth/FormMessage";
import { verifyBulletinLink } from "@/lib/bulletin/links";
import { newestBulletinOut } from "@/lib/bulletin/posts";
import { pageMetadata } from "@/lib/seo";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export const metadata = pageMetadata({
  title: "Visa Bulletin emails",
  description: "Confirm or stop the email we send when each month's Visa Bulletin is out.",
  path: "/email/visa-bulletin",
  noindex: true,
});

type Search = { s?: string; t?: string; confirmed?: string; stopped?: string; invalid?: string; error?: string };

/**
 * Where the links in a Visa Bulletin email end: "you're on the list" after confirming, and
 * "Stop these emails", which asks once (a button, not the link itself, so mail scanners that
 * open links don't unsubscribe anyone) and then says it's done.
 */
export default function BulletinEmailsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <AuthShell title="Visa Bulletin emails" description="One short email when each month's Visa Bulletin is out.">
      <Suspense fallback={<div className="h-24" />}>
        <BulletinEmails searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function BulletinEmails({ searchParams }: { searchParams: Promise<Search> }) {
  const q = await searchParams;
  // Which bulletin is out depends on today's date, so this is worked out per request.
  await connection();
  const newest = newestBulletinOut();
  const read = newest ? (
    <Link href={`/blog/${newest.slug}`} className={btnSecondary}>
      Read the {newest.bulletin.month} Visa Bulletin
    </Link>
  ) : (
    <Link href="/blog" className={btnSecondary}>
      Open the blog
    </Link>
  );

  if (q.confirmed) {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage tone="success">You&apos;re on the list. We&apos;ll email you when the next Visa Bulletin is out.</FormMessage>
        <p className="text-small text-slate">Every email has a link to stop them.</p>
        {read}
      </div>
    );
  }

  if (q.stopped) {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage tone="success">You&apos;re off the list, and we deleted your email address from it.</FormMessage>
        <p className="text-small text-slate">You can sign up again any time from a Visa Bulletin post.</p>
        {read}
      </div>
    );
  }

  const id = verifyBulletinLink("unsubscribe", q.s ?? null, q.t ?? null);
  if (!id || q.invalid || q.error) {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage tone="error">
          {q.error ? "That didn't work on our side. Please open the link in the email again." : "This link didn't work. It may be incomplete or too old."}
        </FormMessage>
        <p className="text-small text-slate">To get these emails, sign up again from a Visa Bulletin post. To stop them, use the link in the newest one.</p>
        {read}
      </div>
    );
  }

  const action = `/api/visa-bulletin/unsubscribe?s=${encodeURIComponent(id)}&t=${encodeURIComponent(q.t ?? "")}`;
  return (
    <form method="post" action={action} className="flex flex-col gap-4">
      <p className="text-body text-midnight">Stop the email about each month&apos;s Visa Bulletin?</p>
      <p className="text-small text-slate">We delete your email address from the list. If you have an account, nothing about it changes.</p>
      <button type="submit" className={btnPrimary}>
        Stop these emails
      </button>
    </form>
  );
}
