import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AdminOnly } from "@/components/admin/AdminOnly";
import { TimelineTabs } from "@/components/admin/TimelineTabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LATE_HOURS, nextRun, QUIET_DAYS, RUN_COUNTS, timelineOverview, took, type Run } from "@/lib/community-timelines/admin";
import { SUBREDDITS } from "@/lib/community-timelines/reddit";
import { createAdminClient } from "@/lib/supabase/admin";
import { appCard, appLink, appPanel, appSectionTitle, appTitle, rowPad } from "@/lib/ui";

export const metadata = { title: "Case timelines" };

const ET = "America/New_York";
const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: ET });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: ET });
const time = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: ET, timeZoneName: "short" });
const n = (x: number | undefined) => (x ?? 0).toLocaleString("en-US");

const steps = (now: number) => [
  {
    title: "Read",
    text: `Every day at ${time(nextRun(now))}, it reads the new posts in ${SUBREDDITS.length} Reddit communities where people share their case timelines.`,
  },
  {
    title: "Keep",
    text: "It keeps a timeline only when the post gives the form, the received date, the decision date and the outcome. No names, usernames or post text are stored.",
  },
  {
    title: "Check",
    text: "Clear timelines are published at once. Doubtful ones (an unclear date, a very fast decision, a possible repeat) wait in the review queue for an admin.",
  },
  {
    title: "Show",
    text: "Published timelines appear as “Recent decisions” on case pages with the same form and kind, and they set the predicted decision date.",
  },
];

function Health({ runs, now }: { runs: Run[]; now: number }) {
  const last = runs[0];
  const lastOk = runs.find((r) => r.status === "ok");
  const late = !lastOk?.finished_at || now - Date.parse(lastOk.finished_at) > LATE_HOURS * 3_600_000;
  const [tone, label] =
    last?.status === "running"
      ? (["info", "Running now"] as const)
      : last?.status === "failed"
        ? (["error", "Last run failed"] as const)
        : late
          ? (["warning", "Behind"] as const)
          : (["success", "Working"] as const);

  return (
    <section className={`${appPanel} flex flex-col gap-3`}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className={appSectionTitle}>Daily run</h2>
        <StatusBadge tone={tone}>{label}</StatusBadge>
      </div>
      {last ? (
        <dl className="grid gap-x-6 gap-y-2 text-small sm:grid-cols-3">
          <div>
            <dt className="text-slate">Last run</dt>
            <dd className="text-midnight tabular-nums">
              {when(last.started_at)} · {took(last.started_at, last.finished_at)}
            </dd>
          </div>
          <div>
            <dt className="text-slate">It found</dt>
            <dd className="text-midnight tabular-nums">
              {n(last.counts.new)} new timeline{last.counts.new === 1 ? "" : "s"} in {n(last.counts.fetched)} posts
            </dd>
          </div>
          <div>
            <dt className="text-slate">Next run</dt>
            <dd className="text-midnight tabular-nums">{when(nextRun(now).toISOString())}</dd>
          </div>
        </dl>
      ) : (
        <p className="text-small text-slate">No run yet. The first one starts at {when(nextRun(now).toISOString())}.</p>
      )}
      {last?.status === "failed" && <p className="rounded-lg bg-red/10 px-3 py-2 text-small text-red">{last.error ?? "It stopped without saying why."} The next run carries on from where it stopped.</p>}
      {late && last?.status !== "running" && lastOk && (
        <p className="rounded-lg bg-amber/10 px-3 py-2 text-small text-amber">
          No run has finished since {when(lastOk.finished_at!)}. Check the cron in the hosting dashboard and the Reddit keys.
        </p>
      )}
    </section>
  );
}

async function TimelinesOverview() {
  const db = createAdminClient()!;
  const o = await timelineOverview(db);
  const now = o.now;
  const quiet = o.communities.filter((c) => c.quiet);
  const shown = o.byStatus.published;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className={appTitle}>Case timelines</h1>
        <p className="mt-1 max-w-2xl text-small text-slate">
          Timelines people share about their own cases. Published ones are what visitors see as “Recent decisions” on their case page,
          labelled “Community-reported”.
        </p>
      </div>
      <TimelineTabs current="overview" waiting={o.byStatus.review} />

      <Health runs={o.runs} now={now} />

      {quiet.length > 0 && (
        <p className="rounded-lg bg-amber/10 px-4 py-3 text-small text-amber">
          {quiet.map((c) => `r/${c.subreddit}`).join(", ")} {quiet.length === 1 ? "hasn't" : "haven't"} given a new post in {QUIET_DAYS} days. A
          community that stays quiet may be closed or renamed; it can be taken off the list in reddit.ts.
        </p>
      )}

      <section aria-labelledby="how" className="flex flex-col gap-3">
        <h2 id="how" className={appSectionTitle}>
          How it works
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps(now).map((s, i) => (
            <li key={s.title} className={`${appCard} p-4`}>
              <p className="flex items-center gap-2 text-small font-semibold text-midnight">
                <span aria-hidden className="flex size-6 items-center justify-center rounded-full bg-ice text-caption font-semibold text-blue">
                  {i + 1}
                </span>
                {s.title}
              </p>
              <p className="mt-2 text-small text-slate">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="totals" className="flex flex-col gap-3">
        <h2 id="totals" className={appSectionTitle}>
          Every timeline so far
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Shown on case pages", value: shown, note: "Published" },
            { label: "Waiting for review", value: o.byStatus.review, note: "Not shown until an admin publishes", href: "/admin/timelines/review" },
            { label: "Rejected by an admin", value: o.byStatus.rejected, note: "Not shown" },
            { label: "Repeats", value: o.byStatus.duplicate, note: "Same post shared again; counted once" },
            { label: "No longer in the post", value: o.byStatus.withdrawn, note: "Edited or deleted; hidden" },
          ].map((t) => (
            <div key={t.label} className={`${appCard} flex flex-col p-4`}>
              <p className="text-small text-slate">{t.label}</p>
              <p className="mt-1 text-h3 text-midnight tabular-nums">{n(t.value)}</p>
              <p className="mt-1 text-caption text-slate">{t.note}</p>
              {t.href && t.value > 0 && (
                <Link href={t.href} className={`${appLink} mt-auto pt-2 font-semibold`}>
                  Review now
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="runs" className="flex flex-col gap-3">
        <h2 id="runs" className={appSectionTitle}>
          Last {o.runs.length} runs
        </h2>
        <div className={`${appCard} overflow-x-auto`}>
          <table className="w-full min-w-[46rem] text-left text-small">
            <thead>
              <tr className="border-b border-border text-slate">
                <th scope="col" className={`${rowPad} py-2.5 font-medium`}>
                  Run
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Result
                </th>
                {RUN_COUNTS.filter((c) => c.key !== "rejected").map((c) => (
                  <th key={c.key} scope="col" className="px-3 py-2.5 text-right font-medium">
                    {c.label}
                  </th>
                ))}
                <th scope="col" className={`${rowPad} py-2.5 text-right font-medium`}>
                  Communities done
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {o.runs.map((r) => {
                const all = (r.counts.feeds ?? 0) + (r.counts.unfinished ?? 0);
                return (
                  <tr key={r.id}>
                    <td className={`${rowPad} py-3 text-midnight tabular-nums`}>
                      {day(r.started_at)}
                      <span className="block text-caption text-slate">{took(r.started_at, r.finished_at)}</span>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={r.status === "ok" ? "success" : r.status === "failed" ? "error" : "info"}>
                        {r.status === "ok" ? "OK" : r.status === "failed" ? "Failed" : "Running"}
                      </StatusBadge>
                    </td>
                    {RUN_COUNTS.filter((c) => c.key !== "rejected").map((c) => (
                      <td key={c.key} className={`px-3 py-3 text-right tabular-nums ${r.counts[c.key] ? "text-midnight" : "text-slate"}`}>
                        {n(r.counts[c.key])}
                      </td>
                    ))}
                    <td className={`${rowPad} py-3 text-right tabular-nums text-midnight`}>
                      {all ? `${n(r.counts.feeds)} of ${n(all)}` : "–"}
                    </td>
                  </tr>
                );
              })}
              {o.runs.length === 0 && (
                <tr>
                  <td colSpan={RUN_COUNTS.length + 2} className={`${rowPad} py-6 text-center text-slate`}>
                    No runs yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <details className={`${appCard} group`}>
          <summary className={`${rowPad} flex min-h-11 cursor-pointer items-center text-small font-medium text-midnight`}>What the numbers mean</summary>
          <dl className={`${rowPad} grid gap-x-6 gap-y-3 border-t border-border py-4 text-small sm:grid-cols-2`}>
            {RUN_COUNTS.map((c) => (
              <div key={c.key}>
                <dt className="font-semibold text-midnight">{c.label}</dt>
                <dd className="text-slate">{c.help}</dd>
              </div>
            ))}
            <div>
              <dt className="font-semibold text-midnight">Communities done</dt>
              <dd className="text-slate">
                Communities read to the end. A run stops starting new work after about 4 minutes; anything left is read first the next day.
              </dd>
            </div>
          </dl>
        </details>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="communities" className={appCard}>
          <h2 id="communities" className={`${appSectionTitle} border-b border-border ${rowPad} py-3`}>
            Communities read every day
          </h2>
          <table className="w-full text-left text-small">
            <thead>
              <tr className="border-b border-border text-slate">
                <th scope="col" className={`${rowPad} py-2 font-medium`}>
                  Community
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Newest post saved
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Shown
                </th>
                <th scope="col" className={`${rowPad} py-2 text-right font-medium`}>
                  Waiting
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {o.communities.map((c) => (
                <tr key={c.subreddit}>
                  <td className={`${rowPad} py-2.5 text-midnight`}>r/{c.subreddit}</td>
                  <td className={`px-3 py-2.5 tabular-nums ${c.quiet ? "text-amber" : "text-slate"}`}>{c.lastSaved ? when(c.lastSaved) : "Nothing yet"}</td>
                  <td className="px-3 py-2.5 text-right text-midnight tabular-nums">{n(c.shown)}</td>
                  <td className={`${rowPad} py-2.5 text-right text-slate tabular-nums`}>{n(c.waiting)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`${rowPad} border-t border-border py-2.5 text-caption text-slate`}>
            Plus {n(o.otherShown)} shown timelines from crossposts in other communities and the one-time search of the past year.
          </p>
        </section>

        <section aria-labelledby="forms" className={appCard}>
          <h2 id="forms" className={`${appSectionTitle} border-b border-border ${rowPad} py-3`}>
            Timelines by form
          </h2>
          <table className="w-full text-left text-small">
            <thead>
              <tr className="border-b border-border text-slate">
                <th scope="col" className={`${rowPad} py-2 font-medium`}>
                  Form
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Shown
                </th>
                <th scope="col" className={`${rowPad} py-2 text-right font-medium`}>
                  Waiting
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {o.byForm.map((f) => (
                <tr key={f.form}>
                  <td className={`${rowPad} py-2.5 text-midnight`}>{f.form}</td>
                  <td className="px-3 py-2.5 text-right text-midnight tabular-nums">{n(f.shown)}</td>
                  <td className={`${rowPad} py-2.5 text-right text-slate tabular-nums`}>{n(f.waiting)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

export default function AdminTimelines() {
  return (
    <Suspense fallback={<div className="skeleton h-64 rounded-xl" />}>
      <AdminOnly next="/admin/timelines">
        <TimelinesOverview />
      </AdminOnly>
    </Suspense>
  );
}
