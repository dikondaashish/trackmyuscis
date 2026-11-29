import { StatusFinder } from "@/components/StatusFinder";
import { TrackBand } from "@/components/TrackBand";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToolHero } from "@/components/ui/ToolHero";
import { STATUS_DETAIL_PAGES, STATUS_PAGES, statusHref, STATUSES_UPDATED } from "@/lib/statuses";
import { container } from "@/lib/ui";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, definedTermSetSchema, itemListSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "USCIS Case Status Meanings in Plain English",
  description: "What each USCIS case status means in plain English, from Case Was Received to Card Was Mailed, with what to do and what usually comes next.",
  path: "/status-explained",
});

export default function StatusExplainedPage() {
  const stats = [
    { label: "Statuses", value: STATUS_PAGES.length },
    { label: "Full pages", value: STATUS_DETAIL_PAGES.length },
    { label: "Need action", value: STATUS_PAGES.filter((s) => s.tone === "warning").length },
  ];
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: "USCIS case statuses explained", description: "Plain-English meanings for common USCIS case statuses.", path: "/status-explained", dateModified: STATUSES_UPDATED }),
          breadcrumbSchema([{ name: "Case statuses", path: "/status-explained" }]),
          definedTermSetSchema("USCIS case statuses", "/status-explained", STATUS_PAGES.map((s) => ({ name: s.name, description: s.meaning }))),
          itemListSchema("USCIS case statuses", STATUS_PAGES.map((s) => ({ name: s.name, path: statusHref(s) }))),
        ]}
      />
      <ToolHero
        title="What each USCIS case status means"
        description="The statuses USCIS shows most often, in the order a case usually moves through them. Find yours for what to do and what comes next."
        decor={<div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />}
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <StatusBadge tone="success">Updated {longDate(STATUSES_UPDATED)}</StatusBadge>
            <p>The wording on your account can differ slightly</p>
          </div>
        }
        aside={
          <dl className="stagger grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-white p-4 sm:p-5">
                <dt className="text-small text-slate">{s.label}</dt>
                <dd className="mt-1 text-h2 text-midnight tabular-nums">
                  <span aria-hidden className="count-up" style={{ "--num": s.value } as React.CSSProperties} />
                  <span className="sr-only">{s.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        }
      />
      <section className="py-12 sm:py-16">
        <div className={container}>
          <div>
            <StatusFinder statuses={STATUS_PAGES.map((s) => ({ name: s.name, tone: s.tone, meaning: s.meaning, href: statusHref(s) }))} />
          </div>

          <TrackBand className="mt-16" />
        </div>
      </section>
    </>
  );
}
