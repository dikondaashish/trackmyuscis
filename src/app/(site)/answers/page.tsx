import { AnswerFinder } from "@/components/AnswerFinder";
import { JsonLd } from "@/components/JsonLd";
import { TrackBand } from "@/components/TrackBand";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToolHero } from "@/components/ui/ToolHero";
import { ANSWERS, ANSWERS_UPDATED, TOPICS } from "@/lib/answers";
import { breadcrumbSchema, itemListSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { container } from "@/lib/ui";

export const metadata = pageMetadata({
  title: "USCIS Questions Answered in Plain English",
  description:
    "Short, plain-English answers to common USCIS questions: receipt numbers, case status, notices, biometrics, RFEs, processing times and delayed cases.",
  path: "/answers",
});

/** Every question with its short answer, grouped by topic, with a search field and topic filter. */
export default function AnswersPage() {
  const stats = [
    { label: "Answers", value: ANSWERS.length },
    { label: "Topics", value: TOPICS.length },
    { label: "Sources", value: new Set(ANSWERS.flatMap((a) => a.sources.map((s) => s.href))).size },
  ];
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: "USCIS questions answered", description: "Short answers to common USCIS questions.", path: "/answers", type: "CollectionPage", dateModified: ANSWERS_UPDATED }),
          breadcrumbSchema([{ name: "Answers", path: "/answers" }]),
          itemListSchema("USCIS questions", ANSWERS.map((a) => ({ name: a.question, path: `/answers/${a.slug}` }))),
        ]}
      />
      <ToolHero
        title="USCIS questions, answered"
        description="Each answer is checked against uscis.gov and links to the official source."
        decor={<div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />}
        meta={<StatusBadge tone="success">Updated {longDate(ANSWERS_UPDATED)}</StatusBadge>}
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
          <AnswerFinder
            topics={TOPICS}
            answers={ANSWERS.map((a) => ({ href: `/answers/${a.slug}`, question: a.question, short: a.short, topic: a.topic }))}
          />
          <TrackBand className="mt-16" />
        </div>
      </section>
    </>
  );
}
