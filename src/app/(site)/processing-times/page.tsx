import Link from "next/link";
import { ArrowRight, Bookmark, CalendarClock, History, Hourglass, MapPin, RefreshCw } from "lucide-react";
import { TimeCheck } from "@/components/TimeCheck";
import { TrackCard } from "@/components/TrackCard";
import { FlowLines } from "@/components/ui/FlowLines";
import { SourceNote } from "@/components/ui/SourceNote";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToolHero } from "@/components/ui/ToolHero";
import { PROCESSING_TIPS, USCIS_PROCESSING_TIMES } from "@/lib/content";
import { card, container, focusRing, panel, section } from "@/lib/ui";
import { allRows, dependsOnLabel, inMonths, PT_CHECKED, PT_FORMS, PT_OFFICE_PAGES, range, rangeText, timeCheckForm } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, itemListSchema, pageMetadata, webPageSchema } from "@/lib/seo";

const TIP_ICONS = [Hourglass, MapPin, CalendarClock];

/** What saving a receipt number does, shown as three steps in the tracking band. */
const TRACK_STEPS = [
  { icon: Bookmark, label: "Save your number" },
  { icon: RefreshCw, label: "Checked about once a day" },
  { icon: History, label: "Status history kept" },
];

/** A linked form card: lifts and gains a soft shadow on hover. */
const formCard = `${card} reveal group flex h-full flex-col p-5 transition-[border-color,translate,box-shadow] duration-200 hover:-translate-y-1 hover:border-blue/50 hover:shadow-[0_18px_40px_-28px_rgb(16_34_61/0.45)] motion-reduce:hover:translate-y-0 sm:p-6 ${focusRing}`;

export const metadata = pageMetadata({
  title: "USCIS Processing Times by Form and Office",
  description: "Current official USCIS processing times for N-400, I-130, I-485, I-765, I-140 and more, by office and category, plus how to read the number.",
  path: "/processing-times",
});

export default function ProcessingTimesPage() {
  // The longest time of any form: every card's bar is drawn against it.
  const longest = Math.max(...PT_FORMS.map((p) => inMonths(range(p).slowest)));
  const stats = [
    { label: "Forms", value: PT_FORMS.length },
    { label: "Field offices", value: new Set(PT_OFFICE_PAGES.map((o) => o.slug)).size },
    { label: "Official times", value: PT_FORMS.reduce((n, p) => n + allRows(p).length, 0) },
  ];
  return (
    <>
      <JsonLd data={[webPageSchema({ name: "USCIS processing times", description: "How long USCIS is taking for your form and office.", path: "/processing-times", dateModified: PT_CHECKED }), itemListSchema("USCIS processing times by form", PT_FORMS.map((p) => ({ name: `Form ${p.form.form} processing time`, path: `/processing-times/${p.form.slug}` }))), breadcrumbSchema([{ name: "Processing times", path: "/processing-times" }])]} />
      <ToolHero
        title="USCIS processing times"
        description="Find the official time for your form, category and office, and see whether your case is past it."
        meta={<StatusBadge tone="success">Read from USCIS on {longDate(PT_CHECKED)}</StatusBadge>}
        decor={<div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />}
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
      >
        <TimeCheck forms={PT_FORMS.map((p) => timeCheckForm(p))} checked={longDate(PT_CHECKED)} link="form" />
      </ToolHero>
      <section className={section}>
        <div className={container}>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div>
              <h2 className="text-h2 text-midnight">Processing times by form</h2>
              <p className="mt-3 max-w-2xl text-body text-slate">
                The shortest and longest official time for each form. Open one for every office and category.
              </p>
            </div>
            <p className="flex items-center gap-2 text-small text-slate">
              <span aria-hidden className="h-1.5 w-8 rounded-full bg-blue" />
              Bars share one scale, up to {Math.round(longest)} months
            </p>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PT_FORMS.map((p) => {
              const r = range(p);
              const left = (inMonths(r.fastest) / longest) * 100;
              const right = Math.max((inMonths(r.slowest) / longest) * 100, left + 3);
              return (
                <li key={p.form.slug}>
                  <Link href={`/processing-times/${p.form.slug}`} className={formCard}>
                    <span className="flex items-center justify-between gap-4">
                      <span className="rounded-full bg-ice px-2.5 py-1 text-caption font-semibold text-blue">Form {p.form.form}</span>
                      <span
                        aria-hidden
                        className="flex size-8 items-center justify-center rounded-full bg-cloud text-slate transition-[background-color,color] duration-200 group-hover:bg-blue group-hover:text-white"
                      >
                        <ArrowRight className="size-4 transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </span>
                    </span>
                    <span className="mt-4 block text-title text-midnight">{p.form.label}</span>
                    <span className="mt-1 block text-h2 text-midnight tabular-nums">{rangeText(p)}</span>
                    <span aria-hidden className="relative mt-5 block h-2 overflow-hidden rounded-full bg-cloud ring-1 ring-border ring-inset">
                      <span className="grow-x absolute inset-y-0 rounded-full bg-blue" style={{ left: `${left}%`, right: `${100 - right}%` }} />
                    </span>
                    <span className="mt-4 block border-t border-border pt-4 text-small text-slate">
                      {dependsOnLabel(p) === "nothing" ? "One time for every case" : `Depends on the ${dependsOnLabel(p)}`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <h2 className="mt-16 text-h2 text-midnight">How to read the number</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {PROCESSING_TIPS.map((t, i) => {
              const Icon = TIP_ICONS[i % TIP_ICONS.length];
              return (
                <li key={t.title} className={panel}>
                  <span aria-hidden className="flex size-11 items-center justify-center rounded-xl bg-ice text-blue">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-title font-semibold text-midnight">{t.title}</h3>
                  <p className="mt-2 text-body text-slate">{t.body}</p>
                </li>
              );
            })}
          </ul>

          <div className="reveal relative mt-16 overflow-hidden rounded-2xl bg-midnight">
            <FlowLines tone="dark" className="absolute inset-0 hidden size-full sm:block" />
            <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
              <div>
                <h2 className="text-h2 text-white">Waiting on a case?</h2>
                <p className="mt-3 max-w-xl text-body text-ice/80">
                  Save your receipt number and we check it with USCIS about once a day, so you see the status and its history in
                  one place.
                </p>
                <ol className="stagger mt-6 grid gap-3 sm:grid-cols-3">
                  {TRACK_STEPS.map((step, i) => (
                    <li key={step.label} className="flex items-center gap-3 rounded-xl border border-white/15 bg-midnight/70 p-3 backdrop-blur-sm sm:flex-col sm:items-start">
                      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                        <step.icon className="size-5" />
                      </span>
                      <span className="text-small text-ice">
                        <span className="tabular-nums text-ice/60">{i + 1}. </span>
                        {step.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <TrackCard title="Track your case" stacked={false} />
            </div>
          </div>

          <SourceNote className="mt-14" sources={[{ label: "USCIS: Check case processing times", href: USCIS_PROCESSING_TIMES }]} />
        </div>
      </section>
    </>
  );
}
