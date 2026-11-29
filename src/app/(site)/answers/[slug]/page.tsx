import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Info, Link2, List, Zap } from "lucide-react";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { JsonLd } from "@/components/JsonLd";
import { TrackBand } from "@/components/TrackBand";
import { IconHeading } from "@/components/ui/IconHeading";
import { NumberedSections } from "@/components/ui/NumberedSections";
import { PageIntro } from "@/components/ui/PageIntro";
import { Prose } from "@/components/ui/Prose";
import { SourceNote } from "@/components/ui/SourceNote";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ANSWERS, ANSWERS_UPDATED, getAnswer } from "@/lib/answers";
import { sectionId } from "@/lib/content";
import { breadcrumbSchema, faqSchema, pageMetadata, webPageSchema } from "@/lib/seo";
import { cardArrow, cardLift, docContainer } from "@/lib/ui";

/** Every known answer is prerendered; unknown ones return a real 404. */
export const instant = false;

export function generateStaticParams() {
  return ANSWERS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/answers/[slug]">): Promise<Metadata> {
  const a = getAnswer((await params).slug);
  return a ? pageMetadata({ title: a.seoTitle ?? a.question, description: a.description, path: `/answers/${a.slug}`, type: "article" }) : {};
}

const updated = new Date(`${ANSWERS_UPDATED}T12:00:00Z`).toLocaleDateString("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * One question, answered first. GOV.UK-style: the short answer in a tinted panel,
 * then a few short sections, the official sources and related questions.
 */
export default async function AnswerPage({ params }: PageProps<"/answers/[slug]">) {
  const a = getAnswer((await params).slug);
  if (!a) notFound();
  const path = `/answers/${a.slug}`;
  const related = a.related.map(getAnswer).filter((r) => r !== undefined);
  const words = [a.short, ...a.sections.flatMap((s) => [s.heading, ...s.body.flat()])].join(" ").split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: a.question, description: a.description, path, speakable: ["#short-answer"], dateModified: ANSWERS_UPDATED }),
          faqSchema([{ q: a.question, a: a.short }]),
          breadcrumbSchema([
            { name: "Answers", path: "/answers" },
            { name: a.question, path },
          ]),
        ]}
      />
      <div aria-hidden className="reading-progress fixed inset-x-0 top-0 z-[60] h-[3px] bg-blue" />
      <PageIntro title={a.question} back={{ href: "/answers", label: "All answers" }} width={docContainer}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-small text-slate">
          <StatusBadge tone="success">Updated {updated}</StatusBadge>
          <span className="rounded-full bg-ice px-2.5 py-1 text-caption font-semibold text-blue">{a.topic}</span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen aria-hidden className="size-4" />
            {minutes} min read
          </span>
          <span className="inline-flex items-center gap-1.5">
            <List aria-hidden className="size-4" />
            {a.sections.length} sections
          </span>
          <span>Checked against uscis.gov</span>
        </div>
      </PageIntro>

      <section className="py-12 sm:py-16">
        <div className={docContainer}>
          <div className="grid gap-16 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)]">
            <article className="min-w-0">
              <div id="short-answer" className="rounded-xl border border-blue/15 bg-ice p-5 sm:p-8">
                <h2 className="flex items-center gap-2 text-small font-semibold text-blue">
                  <Zap aria-hidden className="size-4" />
                  Short answer
                </h2>
                <p className="mt-2 text-lead text-midnight">{a.short}</p>
              </div>

              <div className="mt-6">
                <NumberedSections sections={a.sections.map((s) => ({ id: sectionId(s.heading), heading: s.heading, body: <Prose blocks={s.body} /> }))} />
              </div>
              <SourceNote sources={a.sources} className="mt-8" />

              <p className="mt-6 flex items-start gap-2 text-small text-slate">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                General information, not legal advice. Rules and times change, so confirm with USCIS or a licensed immigration
                attorney before you act.
              </p>
            </article>
            <aside className="hidden lg:block">
              <div className="sticky top-28">
                <TableOfContents items={a.sections.map((s) => ({ id: sectionId(s.heading), heading: s.heading }))} />
              </div>
            </aside>
          </div>

          {related.length > 0 && (
            <div className="mt-14">
              <IconHeading icon={Link2}>Related questions</IconHeading>
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/answers/${r.slug}`} className={`flex h-full flex-col p-5 sm:p-6 ${cardLift}`}>
                      <span className="flex items-start justify-between gap-4">
                        <span className="text-title text-midnight transition-colors duration-200 group-hover:text-blue">{r.question}</span>
                        <span aria-hidden className={cardArrow}>
                          <ArrowRight className="size-4 transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                        </span>
                      </span>
                      <span className="mt-2 line-clamp-2 text-body text-slate">{r.short}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <TrackBand className="mt-14" />
        </div>
      </section>
    </>
  );
}
