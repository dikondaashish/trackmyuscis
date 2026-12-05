import { Info } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { TrackCard } from "@/components/TrackCard";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero, type Stat } from "@/components/ui/ToolHero";
import { breadcrumbSchema, faqSchema, longDate, webPageSchema } from "@/lib/seo";
import { card, container, rowPad, rows, section } from "@/lib/ui";

const heading = "jump-target scroll-mt-36 text-h2 text-midnight";

export type ToolPageProps = {
  path: string;
  /** The tool's name, for the page title, schema and breadcrumb. */
  name: string;
  /** Meta description, also used in the schema. */
  description: string;
  /** One or two sentences under the title. */
  lead: string;
  /** ISO date the rules were last checked. */
  checked: string;
  /** "Rules from 8 CFR 214.1(l)(2) and USCIS". */
  basis: string;
  /** The short answer beside the title (read aloud by voice assistants). */
  short: { label: string; items: { term: string; value: string; note?: string }[] };
  stats: Stat[];
  tool: { heading: string; lead: string; node: React.ReactNode };
  rules: { heading: string; lead?: string; items: { when: string; rule: string }[] };
  questions: { q: string; a: string }[];
  sources: { label: string; href: string }[];
  disclaimer: string;
  track: { title: string; text: string };
};

/**
 * A public tool page (skill §6a): the answer beside the title, key facts as tiles, the tool first,
 * the rules at a glance, questions, quiet source citations and the receipt check on the side.
 */
export function ToolPage(p: ToolPageProps) {
  const checked = longDate(p.checked);
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: p.name, description: p.description, path: p.path, speakable: ["#short-answer"], dateModified: p.checked }),
          faqSchema(p.questions),
          breadcrumbSchema([{ name: p.name, path: p.path }]),
        ]}
      />
      <ToolHero
        title={p.name}
        description={p.lead}
        meta={
          <p>
            {p.basis} · Checked {checked}
          </p>
        }
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">{p.short.label}</p>
            <dl className="mt-4 grid gap-4">
              {p.short.items.map((s, i) => (
                <div key={s.term} className={i ? "border-t border-border pt-4" : ""}>
                  <dt className="text-small text-slate">{s.term}</dt>
                  <dd className="mt-1 text-title text-midnight">{s.value}</dd>
                  {s.note && <dd className="text-small text-slate">{s.note}</dd>}
                </div>
              ))}
            </dl>
          </div>
        }
      >
        <Stats items={p.stats} />
      </ToolHero>
      <SectionTabs
        label={`${p.name} sections`}
        items={[
          { id: "tool", label: "Calculator" },
          { id: "rules", label: "Rules" },
          { id: "faq", label: "Questions" },
        ]}
      />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 id="tool" className={heading}>
              {p.tool.heading}
            </h2>
            <p className="mt-3 max-w-2xl text-body text-slate">{p.tool.lead}</p>
            <div className="mt-6">{p.tool.node}</div>

            <h2 id="rules" className={`mt-14 ${heading}`}>
              {p.rules.heading}
            </h2>
            {p.rules.lead && <p className="mt-3 max-w-2xl text-body text-slate">{p.rules.lead}</p>}
            <dl className={`mt-6 ${rows}`}>
              {p.rules.items.map((d) => (
                <div key={d.when} className={`grid gap-1 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 ${rowPad}`}>
                  <dt className="text-body font-semibold text-midnight">{d.when}</dt>
                  <dd className="text-body text-slate">{d.rule}</dd>
                </div>
              ))}
            </dl>

            <h2 id="faq" className={`mt-14 ${heading}`}>
              Common questions
            </h2>
            <Questions className="mt-6" items={p.questions} />

            <SourceNote className="mt-14" sources={p.sources} />
            <p className="mt-4 flex items-start gap-2 text-small text-slate">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              {p.disclaimer}
            </p>
          </div>

          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard title={p.track.title} text={p.track.text} />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
