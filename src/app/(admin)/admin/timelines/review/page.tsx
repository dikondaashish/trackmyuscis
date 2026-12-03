import { Suspense } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminButton } from "@/components/admin/AdminControls";
import { AdminOnly } from "@/components/admin/AdminOnly";
import { TimelineTabs } from "@/components/admin/TimelineTabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { NOTES, PAGE_SIZE, QUEUE_VIEWS, REASONS, reasonLabel, reviewers, reviewQueue, type QueueItem, type QueueView } from "@/lib/community-timelines/admin";
import { categoryFor } from "@/lib/filing-category";
import { createAdminClient } from "@/lib/supabase/admin";
import { appCard, appLink, appPanel, appSectionTitle, appTitle, focusRing } from "@/lib/ui";
import { setTimelineDecision } from "../../actions";

export const metadata = { title: "Timeline review" };

const ET = "America/New_York";
const date = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: ET });
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

const VIEW_LABEL: Record<QueueView, string> = { waiting: "Waiting", published: "Published by an admin", rejected: "Rejected" };

const chip = (on: boolean) =>
  `inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-small font-medium ${on ? "border-blue bg-ice text-blue" : "border-border bg-white text-slate hover:text-midnight"} ${focusRing}`;

function Item({ t, view }: { t: QueueItem; view: QueueView }) {
  const kind = categoryFor(t.filing_category, t.form_type)?.label ?? (t.filing_category ? t.filing_category : "Kind not stated");
  const waited = days(t.received_on, t.decided_on);
  return (
    <li className={`${appCard} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <p className="text-small font-semibold text-midnight">
          {t.form_type} <span className="font-normal text-slate">· {kind}</span>
        </p>
        <a
          href={`https://www.reddit.com/comments/${encodeURIComponent(t.source_id)}`}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className={`${appLink} font-semibold`}
        >
          Open the post
          <ExternalLink aria-hidden className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-small sm:grid-cols-4">
        <div>
          <dt className="text-slate">Received</dt>
          <dd className="text-midnight tabular-nums">{date(t.received_on)}</dd>
        </div>
        <div>
          <dt className="text-slate">Decided</dt>
          <dd className="flex flex-wrap items-center gap-2 text-midnight tabular-nums">
            {date(t.decided_on)}
            <StatusBadge tone={t.outcome === "approved" ? "success" : "error"}>{t.outcome === "approved" ? "Approved" : "Denied"}</StatusBadge>
          </dd>
        </div>
        <div>
          <dt className="text-slate">Waited</dt>
          <dd className="text-midnight tabular-nums">
            {waited} day{waited === 1 ? "" : "s"}
          </dd>
        </div>
        <div>
          <dt className="text-slate">Premium · office</dt>
          <dd className="text-midnight">
            {t.premium === null ? "Not stated" : t.premium ? "Premium" : "Regular"} · {t.office ?? "not stated"}
          </dd>
        </div>
      </dl>

      {t.review_reasons.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1.5">
          {t.review_reasons.map((r) => (
            <li key={r} className="flex flex-wrap items-baseline gap-x-2 rounded-lg bg-amber/10 px-3 py-2 text-small">
              <span className="font-semibold text-amber">{reasonLabel(r)}</span>
              <span className="text-midnight">{REASONS[r]?.help}</span>
            </li>
          ))}
        </ul>
      )}
      {t.notes.length > 0 && <p className="mt-2 text-caption text-slate">{t.notes.map((x) => NOTES[x] ?? x).join(" ")}</p>}

      <p className="mt-3 text-caption text-slate">
        Posted {t.posted_on ? date(t.posted_on) : "on an unknown date"}
        {t.subreddit ? ` in r/${t.subreddit}` : ""}
        {t.reviewer && t.reviewed_at && ` · ${view === "rejected" ? "Rejected" : "Published"} by ${t.reviewer}, ${when(t.reviewed_at)}`}
      </p>
      {view === "rejected" && <p className="mt-1 text-small text-slate">Why: {t.review_note ?? "no reason saved"}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {view !== "published" && <AdminButton action={setTimelineDecision.bind(null, t.id, "published")} label="Publish" tone="primary" />}
        {view !== "rejected" && (
          <AdminButton
            action={setTimelineDecision.bind(null, t.id, "rejected")}
            label="Reject"
            reason="What's wrong with it? (optional, only admins see this)"
          />
        )}
        {view !== "waiting" && <AdminButton action={setTimelineDecision.bind(null, t.id, "review")} label="Move back to waiting" />}
      </div>
    </li>
  );
}

async function ReviewQueue({ searchParams }: { searchParams: PageProps<"/admin/timelines/review">["searchParams"] }) {
  const sp = await searchParams;
  const view: QueueView = typeof sp.show === "string" && (QUEUE_VIEWS as readonly string[]).includes(sp.show) ? (sp.show as QueueView) : "waiting";
  const reason = view === "waiting" && typeof sp.reason === "string" && /^[a-z_]{1,40}$/.test(sp.reason) ? sp.reason : null;
  const page = Math.min(Math.max(Number.parseInt(typeof sp.page === "string" ? sp.page : "0", 10) || 0, 0), 400);
  const db = createAdminClient()!;
  const [q, admins] = await Promise.all([reviewQueue(db, view, reason, page), reviewers(db)]);
  const pages = Math.max(1, Math.ceil(q.total / PAGE_SIZE));
  const href = (p: Record<string, string | number | null>) => {
    const params = new URLSearchParams();
    const v = (p.show ?? view) as string;
    if (v !== "waiting") params.set("show", v);
    const r = "reason" in p ? p.reason : reason;
    if (r && v === "waiting") params.set("reason", String(r));
    if (p.page) params.set("page", String(p.page));
    const s = params.toString();
    return `/admin/timelines/review${s ? `?${s}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className={appTitle}>Case timelines</h1>
        <p className="mt-1 max-w-2xl text-small text-slate">
          Timelines the reader wasn&apos;t sure about. Nothing here is shown on case pages until an admin publishes it.
        </p>
      </div>
      <TimelineTabs current="review" waiting={q.counts.waiting} />

      <section className={`${appPanel} grid gap-4 text-small sm:grid-cols-3`}>
        <div>
          <h2 className={appSectionTitle}>Who reviews</h2>
          <p className="mt-1 text-slate">
            Admins of this panel: {admins.join(", ") || "none yet"}. Nobody is emailed when timelines wait; the count shows on the Overview.
          </p>
        </div>
        <div>
          <h2 className={appSectionTitle}>How to check one</h2>
          <p className="mt-1 text-slate">
            Open the post and compare the form, both dates and the outcome with what&apos;s shown here. We never store the post itself.
          </p>
        </div>
        <div>
          <h2 className={appSectionTitle}>What each button does</h2>
          <p className="mt-1 text-slate">
            <strong className="font-semibold text-midnight">Publish</strong> shows it on case pages and keeps it there.{" "}
            <strong className="font-semibold text-midnight">Reject</strong> hides it for good, unless the post is later edited.
          </p>
        </div>
      </section>

      <nav aria-label="Show" className="flex flex-wrap gap-1">
        {QUEUE_VIEWS.map((v) => (
          <Link key={v} href={href({ show: v, reason: null, page: null })} aria-current={v === view ? "page" : undefined} className={chip(v === view)}>
            {VIEW_LABEL[v]}
            <span className="tabular-nums">{q.counts[v]}</span>
          </Link>
        ))}
      </nav>

      {view === "waiting" && q.reasons.length > 1 && (
        <nav aria-label="Why it's waiting" className="-mt-3 flex flex-wrap items-center gap-1">
          <span className="mr-1 text-small text-slate">Why:</span>
          <Link href={href({ reason: null, page: null })} aria-current={!reason ? "page" : undefined} className={chip(!reason)}>
            All
          </Link>
          {q.reasons.map(([r, count]) => (
            <Link key={r} href={href({ reason: r, page: null })} aria-current={reason === r ? "page" : undefined} className={chip(reason === r)}>
              {reasonLabel(r)}
              <span className="tabular-nums">{count}</span>
            </Link>
          ))}
        </nav>
      )}

      {q.items.length === 0 ? (
        <p className={`${appCard} p-6 text-center text-small text-slate`}>
          {view === "waiting" ? "Nothing waiting. Every timeline the reader was unsure about has been looked at." : "Nothing here yet."}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {q.items.map((t) => (
            <Item key={t.id} t={t} view={view} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-3 text-small text-slate">
          {page > 0 ? (
            <Link href={href({ page: page - 1 })} className={appLink}>
              Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="tabular-nums">
            Page {page + 1} of {pages} · {q.total} in all
          </span>
          {page + 1 < pages ? (
            <Link href={href({ page: page + 1 })} className={appLink}>
              Older
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}

export default function AdminTimelineReview({ searchParams }: PageProps<"/admin/timelines/review">) {
  return (
    <Suspense fallback={<div className="skeleton h-64 rounded-xl" />}>
      <AdminOnly next="/admin/timelines/review">
        <ReviewQueue searchParams={searchParams} />
      </AdminOnly>
    </Suspense>
  );
}
