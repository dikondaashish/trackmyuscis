import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { BulletinSignup } from "@/components/blog/BulletinSignup";
import { JsonLd } from "@/components/JsonLd";
import { IndiaBulletinComparison } from "@/components/IndiaBulletinComparison";
import { PriorityDateCheck } from "@/components/PriorityDateCheck";
import { TrackCard } from "@/components/TrackCard";
import { BulletinChart, BULLETIN_SOURCES } from "@/components/VisaBulletinTables";
import { LinkRows } from "@/components/ui/LinkRows";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero, type Stat } from "@/components/ui/ToolHero";
import { BLOG_POSTS } from "@/lib/blog";
import { breadcrumbSchema, faqSchema, itemListSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { card, cardLink, container, panel, rowArrow, section } from "@/lib/ui";
import {
  cutoffAt,
  cutoffText,
  lineName,
  monthName,
  USCIS_CHART,
  VB_CATEGORIES,
  VB_CHECKED,
  VB_FIRST,
  VB_LATEST,
  VB_LINES,
  VB_MONTHS,
} from "@/lib/visa-bulletin";

const path = "/visa-bulletin";
const heading = "jump-target scroll-mt-36 text-h2 text-midnight";
const latest = monthName(VB_LATEST);
const first = monthName(VB_FIRST);
const uscisMonth = monthName(USCIS_CHART.month);
const chartName = (c: string) => (c === "filing" ? "Dates for Filing" : "Final Action Dates");
const uscisLine =
  USCIS_CHART.family === USCIS_CHART.employment
    ? `${chartName(USCIS_CHART.family)} chart for family and employment categories`
    : `${chartName(USCIS_CHART.family)} chart for family categories and the ${chartName(USCIS_CHART.employment)} chart for employment categories`;

const description = `Check whether your priority date is current in the ${latest} Visa Bulletin, with final action and filing dates for every category since ${first}.`;

export const metadata: Metadata = pageMetadata({
  title: `Visa Bulletin Priority Date Checker (${latest})`,
  description,
  path,
});

const questions = [
  {
    q: "How do I know if my priority date is current?",
    a: "Find your category and your country of chargeability in the bulletin. Your date is current when the chart shows “C”, or when your priority date is earlier than the date shown. If the chart shows “U”, no visas are available in that category that month.",
  },
  {
    q: "What is the difference between final action dates and dates for filing?",
    a: "Final action dates say when a green card can be approved or an immigrant visa issued. Dates for filing are earlier in the line: they say when you can file Form I-485 or send your documents to the National Visa Center, if USCIS or the State Department says that chart applies that month.",
  },
  {
    q: `Which chart does USCIS use for Form I-485 in ${uscisMonth}?`,
    a: `USCIS accepts the ${uscisLine} for adjustment of status applications filed in ${uscisMonth}. USCIS says which chart applies on its own website each month, usually within a week of the bulletin.`,
  },
  {
    q: "Where do I find my priority date?",
    a: "It is printed as “Priority Date” on the receipt or approval notice (Form I-797) for your I-130 or I-140. For family cases it is usually the day USCIS received the I-130. For employment cases that needed a labor certification (PERM), it is the day the Department of Labor received it.",
  },
  {
    q: "Which country am I charged to?",
    a: "Usually your country of birth, not your citizenship. In some cases you can use your spouse's country of birth, or a parent's, instead. Most countries share one column, “all chargeability areas”. China (mainland-born), India, Mexico and the Philippines have their own.",
  },
  {
    q: "When does the next Visa Bulletin come out?",
    a: "The State Department usually publishes each bulletin two to three weeks before the month starts. We add its dates here as soon as it is out, and you can ask for one email when it is.",
  },
  {
    q: "Can you tell me when my date will be current?",
    a: `No. Nobody outside the State Department knows where the dates will go next, and they sometimes move back. This page shows only official dates from every bulletin since ${first}, so you can see how your line has moved.`,
  },
];

const tabs = [
  { id: "check", label: "Check your date" },
  { id: "dates", label: `${latest} dates` },
  { id: "india", label: "EB-2 vs EB-3 India" },
  { id: "lines", label: "By category" },
  { id: "meaning", label: "How to read it" },
  { id: "faq", label: "Questions" },
];

/** Line pages for one group, with this month's final action date on each. */
function LineGrid({ family }: { family: boolean }) {
  const lines = VB_LINES.filter((l) => l.category.family === family);
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {lines.map((l) => (
        <li key={l.slug}>
          <Link href={`/visa-bulletin/${l.slug}`} className={`group flex h-full items-center justify-between gap-4 p-4 sm:px-5 ${cardLink}`}>
            <span className="min-w-0">
              <span className="block text-body font-semibold text-midnight transition-colors duration-200 group-hover:text-blue">
                {lineName(l.category, l.country)}
              </span>
              <span className="block text-small text-slate tabular-nums">
                Final action: {cutoffText(cutoffAt("final", l.category.id, l.country.id))}
              </span>
            </span>
            <ArrowRight aria-hidden className={rowArrow} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function VisaBulletinPage() {
  const posts = BLOG_POSTS.filter((p) => p.bulletin).sort((a, b) => (a.published < b.published ? 1 : -1));
  const latestPost = posts.find((p) => p.bulletin?.month === latest && p.bulletin.out);
  const stats: Stat[] = [
    { label: "Newest bulletin", value: latest, note: `Read ${longDate(VB_CHECKED)}`, href: "#dates" },
    { label: "Bulletins on file", value: String(VB_MONTHS.length), note: `Every month since ${first}` },
    { label: "Categories", value: String(VB_CATEGORIES.length), note: "5 family, 10 employment", href: "#lines" },
    {
      label: `USCIS chart for ${monthName(USCIS_CHART.month).split(" ")[0]}`,
      value: USCIS_CHART.family === USCIS_CHART.employment ? (USCIS_CHART.family === "filing" ? "Filing" : "Final action") : "Mixed",
      note: "For Form I-485",
      href: "#faq",
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: "Visa Bulletin priority date checker", description, path, speakable: ["#short-answer"], dateModified: VB_CHECKED }),
          faqSchema(questions),
          itemListSchema(
            "Visa Bulletin dates by category and country",
            VB_LINES.map((l) => ({ name: `${lineName(l.category, l.country)} priority date`, path: `/visa-bulletin/${l.slug}` })),
          ),
          breadcrumbSchema([{ name: "Visa Bulletin", path }]),
        ]}
      />
      <ToolHero
        title="Visa Bulletin priority date checker"
        description={`See whether your priority date is current in the newest Visa Bulletin, and how it fared in every bulletin since ${first}.`}
        meta={<p>{latest} bulletin · Read from the State Department on {longDate(VB_CHECKED)}</p>}
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">Newest bulletin</p>
            <p className="mt-1 text-display text-midnight">{latest}</p>
            <p className="mt-4 border-t border-border pt-4 text-small text-slate">
              For Form I-485 filed in {uscisMonth}, USCIS accepts the{" "}
              <span className="font-semibold text-midnight">{uscisLine}</span>.
            </p>
            {latestPost && (
              <Link href={`/blog/${latestPost.slug}`} className="link-draw mt-3 inline-flex min-h-11 items-center gap-1.5 rounded text-small font-semibold text-blue">
                What moved in {latest}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            )}
          </div>
        }
      >
        <Stats items={stats} />
      </ToolHero>
      <SectionTabs label="Visa Bulletin sections" items={tabs} />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 id="check" className={heading}>Check your priority date</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Choose your category and country, then enter your priority date. You&apos;ll see whether it is current under both
              charts of the {latest} bulletin, and in how many bulletins since {first} it was.
            </p>
            <div className="mt-6">
              <PriorityDateCheck trackBeside />
            </div>
            <div id="bulletin-alert" className="scroll-mt-36"><BulletinSignup month={latest} out from={path} className="mt-6" /></div>

            <h2 id="dates" className={`mt-14 ${heading}`}>{latest} dates</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Every cut-off in the {latest} bulletin. A date is current when it is earlier than the one shown. “Current” means every
              date is.
            </p>
            <div className="mt-6 grid gap-8">
              <BulletinChart family={false} chart="final" />
              <BulletinChart family={false} chart="filing" />
              <BulletinChart family chart="final" />
              <BulletinChart family chart="filing" />
            </div>

            <h2 id="india" className={`mt-14 ${heading}`}>EB-2 vs EB-3 India by month</h2>
            <p className="mt-3 text-body text-slate">Compare both cut-offs side by side from {first} through {latest}. Pick a month to see how far each date moved.</p>
            <IndiaBulletinComparison />

            <h2 id="lines" className={`mt-14 ${heading}`}>Every bulletin since {first}, by category</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Each page lists the cut-offs for one category and country in every bulletin since {first}, and how far they moved.
              Countries that have always had the same dates as the rest of the world share its page.
            </p>
            <h3 className="mt-8 text-title font-semibold text-midnight">Employment</h3>
            <LineGrid family={false} />
            <h3 className="mt-8 text-title font-semibold text-midnight">Family</h3>
            <LineGrid family />

            <h2 id="meaning" className={`mt-14 ${heading}`}>How to read the bulletin</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                {
                  title: "Your priority date is your place in line",
                  body: "It is on your I-130 or I-140 notice. Each month the bulletin gives a cut-off for every category and country, and dates earlier than the cut-off can move ahead.",
                },
                {
                  title: "Final action dates",
                  body: "When a green card can be approved or an immigrant visa issued. A case can't be finished until its date is current here.",
                },
                {
                  title: "Dates for filing",
                  body: "An earlier step: when you can file Form I-485 or send documents to the National Visa Center, if that chart applies that month.",
                },
                {
                  title: "“C” and “U”",
                  body: "“C” (current) means every priority date can go ahead. “U” (unavailable) means no visas are left in that category for the month, whatever the date.",
                },
              ].map((t) => (
                <li key={t.title} className={panel}>
                  <h3 className="text-title font-semibold text-midnight">{t.title}</h3>
                  <p className="mt-2 text-body text-slate">{t.body}</p>
                </li>
              ))}
            </ul>

            <h2 id="faq" className={`mt-14 ${heading}`}>Common questions</h2>
            <Questions className="mt-6" items={questions} />

            {posts.length > 0 && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">Visa Bulletin updates</h2>
                <LinkRows compact className="mt-6" items={posts.slice(0, 4).map((b) => ({ href: `/blog/${b.slug}`, title: b.title }))} />
              </>
            )}

            <SourceNote className="mt-14" sources={BULLETIN_SOURCES} />
            <p className="mt-4 flex items-start gap-2 text-small text-slate">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              General information, not legal advice. The Visa Bulletin on travel.state.gov and USCIS&apos;s filing-charts page are the
              official sources.
            </p>
          </div>

          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard title="Waiting on an I-130, I-140 or I-485?" />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
