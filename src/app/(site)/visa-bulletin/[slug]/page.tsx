import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Info } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PriorityDateCheck } from "@/components/PriorityDateCheck";
import { TrackCard } from "@/components/TrackCard";
import { BULLETIN_SOURCES, LineHistoryTable } from "@/components/VisaBulletinTables";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero, type Stat } from "@/components/ui/ToolHero";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { card, cardLink, container, rowArrow, section } from "@/lib/ui";
import {
  cutoffAt,
  cutoffText,
  getLine,
  lineHistory,
  lineName,
  monthName,
  moveShort,
  moveText,
  sharedWithRest,
  shortMonth,
  USCIS_CHART,
  VB_CHECKED,
  VB_FIRST,
  VB_LATEST,
  VB_LINES,
  VB_MONTHS,
  yearAgo,
  type Chart,
  type VbLine,
} from "@/lib/visa-bulletin";

const heading = "jump-target scroll-mt-36 text-h2 text-midnight";
const latest = monthName(VB_LATEST);
const first = monthName(VB_FIRST);

/** Every line page is prerendered; unknown ones return a real 404. */
export const instant = false;

export function generateStaticParams() {
  return VB_LINES.map((l) => ({ slug: l.slug }));
}

/** The longest wording that fits Google's ~160 characters. */
const describe = (l: VbLine) => {
  const name = lineName(l.category, l.country);
  const versions = [
    `${name} Visa Bulletin dates: the ${latest} final action date and date for filing, every cut-off since ${first}, and a priority date check.`,
    `${name} Visa Bulletin dates: the ${latest} final action date and date for filing, and every cut-off since ${first}.`,
    `${name} Visa Bulletin dates: the ${latest} final action date and date for filing.`,
  ];
  return versions.find((v) => v.length <= 160) ?? versions[2];
};

/** "Nov 1, 2013" or "current" or "unavailable", for a sentence. */
const inSentence = (v: string | null) => (v === "C" ? "current" : v === "U" ? "unavailable (“U”)" : cutoffText(v));

function moveSentence(l: VbLine, chart: Chart) {
  const then = yearAgo();
  const from = cutoffAt(chart, l.category.id, l.country.id, then);
  const to = cutoffAt(chart, l.category.id, l.country.id);
  const words = moveText(from, to);
  const name = chart === "final" ? "final action date" : "date for filing";
  if (from === to) return `The ${name} was ${inSentence(to)} in ${monthName(then)} too.`;
  if (words) return `The ${name} went from ${inSentence(from)} in ${monthName(then)} to ${inSentence(to)} in ${latest}: ${words.toLowerCase()}.`;
  return `The ${name} went from ${inSentence(from)} in ${monthName(then)} to ${inSentence(to)} in ${latest}.`;
}

function faq(l: VbLine) {
  const name = lineName(l.category, l.country);
  const final = cutoffAt("final", l.category.id, l.country.id);
  const filing = cutoffAt("filing", l.category.id, l.country.id);
  const uscis = l.category.family ? USCIS_CHART.family : USCIS_CHART.employment;
  const current = (v: string | null) =>
    v === "C" ? "every priority date is current" : v === "U" ? "no visas are available, whatever the date" : `priority dates earlier than ${cutoffText(v)} are current`;
  return [
    {
      q: `Is ${name} current in the ${latest} Visa Bulletin?`,
      a: `Under the final action chart, ${current(final)}. Under the dates for filing chart, ${current(filing)}. For Form I-485 filed in ${monthName(USCIS_CHART.month)}, USCIS accepts the ${uscis === "filing" ? "dates for filing" : "final action"} chart for ${l.category.family ? "family" : "employment"} categories.`,
    },
    { q: `How far did ${name} move in the last year?`, a: `${moveSentence(l, "final")} ${moveSentence(l, "filing")}` },
    {
      q: `Who is in ${l.category.code}?`,
      a: `${l.category.code} is for ${l.category.name.charAt(0).toLowerCase()}${l.category.name.slice(1)}. ${l.country.id === "row" ? "“Rest of world” is the bulletin's column for every country that doesn't have its own: all except China (mainland-born), India, Mexico and the Philippines." : `The ${l.country.label} column is for people charged to ${l.country.label}, which usually means born there.`}`,
    },
  ];
}

export async function generateMetadata({ params }: PageProps<"/visa-bulletin/[slug]">): Promise<Metadata> {
  const l = getLine((await params).slug);
  if (!l) return {};
  return pageMetadata({
    title: ((name) =>
      [`${name} Priority Date: Visa Bulletin ${shortMonth(VB_LATEST)}`, `${name} Priority Date (${shortMonth(VB_LATEST)})`, `${name} Priority Date`].find(
        (t) => t.length <= 60,
      ) ?? `${name} Priority Date`)(lineName(l.category, l.country)),
    description: describe(l),
    path: `/visa-bulletin/${l.slug}`,
    type: "article",
  });
}

export default async function VisaBulletinLinePage({ params }: PageProps<"/visa-bulletin/[slug]">) {
  const l = getLine((await params).slug);
  if (!l) notFound();
  const path = `/visa-bulletin/${l.slug}`;
  const name = lineName(l.category, l.country);
  const rows = lineHistory(l.category.id, l.country.id);
  const questions = faq(l);
  const final = cutoffAt("final", l.category.id, l.country.id);
  const filing = cutoffAt("filing", l.category.id, l.country.id);
  const lastMonth = rows[1];
  const shared = l.country.id === "row" ? sharedWithRest(l.category.id) : [];
  const sameCategory = VB_LINES.filter((o) => o.category.id === l.category.id && o.slug !== l.slug);
  const sameCountry = VB_LINES.filter((o) => o.country.id === l.country.id && o.category.id !== l.category.id && o.category.family === l.category.family);
  const then = yearAgo();

  const stats: Stat[] = [
    { label: "Final action, last 12 months", value: moveShort(cutoffAt("final", l.category.id, l.country.id, then), final) ?? "–", note: `Since ${monthName(then)}` },
    { label: "Filing date, last 12 months", value: moveShort(cutoffAt("filing", l.category.id, l.country.id, then), filing) ?? "–", note: `Since ${monthName(then)}` },
    { label: `Final action since ${shortMonth(VB_FIRST)}`, value: moveShort(cutoffAt("final", l.category.id, l.country.id, VB_FIRST), final) ?? "–", note: `${VB_MONTHS.length} bulletins`, href: "#history" },
    { label: "Read from the State Department", value: shortMonth(VB_LATEST), note: longDate(VB_CHECKED) },
  ];

  const tabs = [
    { id: "check", label: "Check your date" },
    { id: "history", label: "Every bulletin" },
    { id: "faq", label: "Questions" },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: `${name} priority date`, description: describe(l), path, speakable: ["#short-answer"], dateModified: VB_CHECKED }),
          faqSchema(questions),
          breadcrumbSchema([
            { name: "Visa Bulletin", path: "/visa-bulletin" },
            { name, path },
          ]),
        ]}
      />
      <ToolHero
        title={`${name} priority date`}
        description={`The Visa Bulletin cut-offs for ${l.category.code} (${l.category.name.charAt(0).toLowerCase()}${l.category.name.slice(1)}) ${l.country.in}, in every bulletin since ${first}.`}
        back={{ href: "/visa-bulletin", label: "Visa Bulletin checker" }}
        meta={<p>{latest} bulletin · Read from the State Department on {longDate(VB_CHECKED)}</p>}
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">{latest} bulletin</p>
            <dl className="mt-3 grid grid-cols-2 gap-4">
              {(
                [
                  ["Final action date", final, lastMonth?.final],
                  ["Date for filing", filing, lastMonth?.filing],
                ] as const
              ).map(([label, value, before]) => (
                <div key={label}>
                  <dt className="text-small text-slate">{label}</dt>
                  <dd className="mt-1 text-h3 text-midnight tabular-nums">{cutoffText(value)}</dd>
                  <dd className="mt-1 text-small text-slate">
                    {lastMonth ? (moveText(before ?? null, value) ?? (before === value ? `Same as ${monthName(lastMonth.month).split(" ")[0]}` : `${monthName(lastMonth.month).split(" ")[0]}: ${cutoffText(before ?? null)}`)) : ""}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-border pt-4 text-small text-slate">
              A priority date earlier than the cut-off is current. For Form I-485 filed in {monthName(USCIS_CHART.month)}, USCIS
              accepts the{" "}
              <span className="font-semibold text-midnight">
                {(l.category.family ? USCIS_CHART.family : USCIS_CHART.employment) === "filing" ? "dates for filing" : "final action"}
              </span>{" "}
              chart.
            </p>
            <p className="sr-only">{questions[0].a}</p>
          </div>
        }
      >
        <Stats items={stats} />
      </ToolHero>
      <SectionTabs label={`${name} sections`} items={tabs} />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 id="check" className={heading}>Check your priority date</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Enter your priority date to see whether it is current under both charts of the {latest} bulletin, and in how many
              bulletins since {first} it was.
            </p>
            <div className="mt-6">
              <PriorityDateCheck category={l.category.id} country={l.country.id} trackBeside />
            </div>

            {(l.slug === "eb2-india" || l.slug === "eb3-india") && (
              <Link href="/visa-bulletin#india" className="mt-5 inline-flex min-h-11 items-center font-semibold text-blue underline">Compare EB-2 and EB-3 India by month</Link>
            )}
            <h2 id="history" className={`mt-14 ${heading}`}>Every bulletin since {first}</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              The cut-offs for {name} in each bulletin, newest first, with how far each one moved from the month before.
              {shared.length > 0 && ` ${shared.join(" and ")} had the same dates in every bulletin, so this page covers them too.`}
            </p>
            <div className="mt-6">
              <LineHistoryTable rows={rows} caption={`${name}, ${shortMonth(VB_FIRST)} to ${shortMonth(VB_LATEST)}`} />
            </div>
            <p className="mt-4 max-w-2xl text-small text-slate">
              These are past dates only. Cut-offs can stay still for months, jump ahead, or move back when demand is high.
            </p>

            <h2 id="faq" className={`mt-14 ${heading}`}>Common questions</h2>
            <Questions className="mt-6" items={questions} />

            {(sameCategory.length > 0 || sameCountry.length > 0) && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">Other lines</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[{ href: "/visa-bulletin", title: "All categories and countries", note: `The full ${latest} bulletin` }, ...[...sameCategory, ...sameCountry].map((o) => ({ href: `/visa-bulletin/${o.slug}`, title: lineName(o.category, o.country), note: `Final action: ${cutoffText(cutoffAt("final", o.category.id, o.country.id))}` }))].map((o) => (
                    <li key={o.href}>
                      <Link href={o.href} className={`group flex h-full items-center justify-between gap-4 p-4 sm:px-5 ${cardLink}`}>
                        <span className="min-w-0">
                          <span className="block text-body font-semibold text-midnight transition-colors duration-200 group-hover:text-blue">{o.title}</span>
                          <span className="block text-small text-slate tabular-nums">{o.note}</span>
                        </span>
                        <ArrowRight aria-hidden className={rowArrow} />
                      </Link>
                    </li>
                  ))}
                </ul>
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
              <TrackCard title={`Waiting in ${l.category.code}?`} text="Save your I-130, I-140 or I-485 receipt number and we check its status with USCIS about once a day." />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
