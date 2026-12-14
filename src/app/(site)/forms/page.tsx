import Link from "next/link";
import { ArrowRight, Banknote, Clock, Send } from "lucide-react";
import { TrackBand } from "@/components/TrackBand";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SourceNote } from "@/components/ui/SourceNote";
import { ToolHero } from "@/components/ui/ToolHero";
import { FORMS, USCIS_ALL_FORMS, USCIS_FEE_SCHEDULE } from "@/lib/content";
import { FEE_SCHEDULE_EDITION, FORM_FACTS } from "@/lib/form-facts";
import { getPtForm, PT_CHECKED, rangeText } from "@/lib/processing-times";
import { cardArrow, cardLift, container } from "@/lib/ui";

/** "From $625": the lowest plain fee on the form's rows. */
function fromFee(slug: string) {
  const rows = FORM_FACTS[slug]?.fees ?? [];
  // The adult paper and online rows when a form has them; children's and add-on rows are on its page.
  const main = rows.filter((r) => /^filed (on paper|online)$/i.test(r.label));
  const amounts = (main.length ? main : rows).map((r) => r.amount).filter((a) => /^\$[\d,]+$/.test(a));
  if (amounts.length === 0) return undefined;
  const low = amounts.reduce((a, b) => (Number(a.replace(/\D/g, "")) <= Number(b.replace(/\D/g, "")) ? a : b));
  return amounts.length > 1 ? `From ${low}` : low;
}
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, itemListSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "USCIS Forms Explained: I-485, I-130, N-400",
  description: "What each common USCIS form is for, who files it and the steps most cases go through after filing, explained in plain English.",
  path: "/forms",
});

export default function FormsPage() {
  const stats = [
    { label: "Forms", value: FORMS.length },
    { label: "Fees listed", value: FORMS.reduce((n, f) => n + (FORM_FACTS[f.slug]?.fees.length ?? 0), 0) },
    { label: "Steps mapped", value: FORMS.reduce((n, f) => n + f.milestones.length, 0) },
  ];
  return (
    <>
      <JsonLd data={[webPageSchema({ name: "USCIS forms explained", description: "What each common USCIS form is for and the steps after filing.", path: "/forms", type: "CollectionPage" }), breadcrumbSchema([{ name: "Forms", path: "/forms" }]), itemListSchema("USCIS forms", FORMS.map((f) => ({ name: `Form ${f.form}: ${f.title}`, path: `/forms/${f.slug}` })))]} />
      <ToolHero
        title="USCIS forms"
        description="Pick your form for its fee, what to send, the steps after filing and how long it is taking."
        decor={<div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />}
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <StatusBadge tone="success">Times read {longDate(PT_CHECKED)}</StatusBadge>
            <p>Fees from the USCIS Fee Schedule dated {FEE_SCHEDULE_EDITION}</p>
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
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FORMS.map((f) => {
              const pt = getPtForm(f.slug);
              const fee = fromFee(f.slug);
              return (
                <li key={f.slug}>
                  <Link href={`/forms/${f.slug}`} className={`flex h-full flex-col p-5 sm:p-6 ${cardLift}`}>
                    <span className="flex items-center justify-between gap-4">
                      <span className="rounded-full bg-ice px-2.5 py-1 text-caption font-semibold text-blue tabular-nums">Form {f.form}</span>
                      <span aria-hidden className={cardArrow}>
                        <ArrowRight className="size-4 transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </span>
                    </span>
                    <span className="mt-4 block text-h3 text-midnight transition-colors duration-200 group-hover:text-blue">{f.label}</span>
                    <span className="mt-2 mb-5 block text-body text-slate">{f.about}</span>
                    <span className="mt-auto grid grid-cols-2 gap-3">
                      <span className="rounded-lg bg-cloud p-3">
                        <span className="flex items-center gap-1.5 text-small text-slate">
                          <Banknote aria-hidden className="size-4" />
                          Fee
                        </span>
                        <span className="mt-1 block text-body font-semibold text-midnight tabular-nums">{fee ?? "Varies"}</span>
                      </span>
                      <span className="rounded-lg bg-cloud p-3">
                        <span className="flex items-center gap-1.5 text-small text-slate">
                          <Clock aria-hidden className="size-4" />
                          Time
                        </span>
                        <span className="mt-1 block text-body font-semibold text-midnight tabular-nums">{pt ? rangeText(pt) : "Varies"}</span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
            {/* Not a USCIS form (ICE's), but every STEM OPT student needs it before their I-765. */}
            <li>
              <Link href="/forms/i-983" className={`flex h-full flex-col p-5 sm:p-6 ${cardLift}`}>
                <span className="flex items-center justify-between gap-4">
                  <span className="rounded-full bg-ice px-2.5 py-1 text-caption font-semibold text-blue tabular-nums">Form I-983 · ICE</span>
                  <span aria-hidden className={cardArrow}>
                    <ArrowRight className="size-4 transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </span>
                </span>
                <span className="mt-4 block text-h3 text-midnight transition-colors duration-200 group-hover:text-blue">STEM OPT training plan</span>
                <span className="mt-2 mb-5 block text-body text-slate">You and your employer fill it in for your DSO, before your STEM OPT extension.</span>
                <span className="mt-auto grid grid-cols-2 gap-3">
                  <span className="rounded-lg bg-cloud p-3">
                    <span className="flex items-center gap-1.5 text-small text-slate">
                      <Banknote aria-hidden className="size-4" />
                      Fee
                    </span>
                    <span className="mt-1 block text-body font-semibold text-midnight">None</span>
                  </span>
                  <span className="rounded-lg bg-cloud p-3">
                    <span className="flex items-center gap-1.5 text-small text-slate">
                      <Send aria-hidden className="size-4" />
                      Goes to
                    </span>
                    <span className="mt-1 block text-body font-semibold text-midnight">Your DSO</span>
                  </span>
                </span>
              </Link>
            </li>
          </ul>

          <TrackBand className="mt-16" />

          <SourceNote className="mt-14" sources={[{ label: "Every USCIS form", href: USCIS_ALL_FORMS }, { label: "Fee Schedule (Form G-1055)", href: USCIS_FEE_SCHEDULE }]} />
        </div>
      </section>
    </>
  );
}
