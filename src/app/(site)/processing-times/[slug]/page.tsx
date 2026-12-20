import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Info } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { OfficeTimes } from "@/components/OfficeTimes";
import { TimeCheck } from "@/components/TimeCheck";
import { TRACK_TEXT, TrackCard, trackTitle } from "@/components/TrackCard";
import { LinkRows } from "@/components/ui/LinkRows";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero, type Stat } from "@/components/ui/ToolHero";
import { RichText } from "@/components/ui/RichText";
import { officialFormUrl, USCIS_PROCESSING_TIMES } from "@/lib/content";
import {
  allRows,
  dependsOnLabel,
  formatTime,
  headline,
  inMonths,
  rangeText,
  rangeTextOf,
  timeCheckForm,
  getPtForm,
  noteText,
  officeHref,
  officePages,
  officeHistory,
  officeTrend,
  ptDescription,
  ptShortAnswer,
  officeLabel,
  officeName,
  PT_CHECKED,
  PT_LATEST,
  PT_FORMS,
  range,
  splitCategories,
  type PtForm,
} from "@/lib/processing-times";
import {
  formHistory,
  historySentence,
  PT_HISTORY_CHECKED,
  PT_HISTORY_LATEST_NOTE,
  PT_HISTORY_YEARS,
  USCIS_HISTORIC_TIMES,
} from "@/lib/processing-times-history";
import { postsForForm } from "@/lib/related";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { card, cardLink, container, panel, rowArrow, section } from "@/lib/ui";

const heading = "jump-target scroll-mt-36 text-h2 text-midnight";

/** Every known form is prerendered; unknown ones return a real 404. */
export const instant = false;

export function generateStaticParams() {
  return PT_FORMS.map((p) => ({ slug: p.form.slug }));
}

const E_REQUEST = "https://egov.uscis.gov/e-request/";
const monthYear = (iso: string) => longDate(iso).replace(/ \d+,/, "");

/** "2024-01-21" → "Jan 21, 2024"; no date → a dash. */
const shortDate = (iso?: string) =>
  iso
    ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : "–";

/** USCIS's notes for a form, each once, with the offices it was shown for. */
function UscisNotes({ p }: { p: PtForm }) {
  const byNote = new Map<number, Set<string>>();
  for (const c of p.categories)
    for (const o of c.offices) if (o.note !== undefined) byNote.set(o.note, (byNote.get(o.note) ?? new Set()).add(officeName(o.name)));
  if (!byNote.size) return null;
  const offices = new Set(p.categories.flatMap((c) => c.offices.map((o) => o.name)));
  return (
    <div className="mt-8">
      <h3 className="text-title font-semibold text-midnight">Notes from USCIS</h3>
      <ul className="mt-3 space-y-3">
        {[...byNote].map(([i, who]) => (
          <li key={i} className="text-small text-slate">
            {offices.size > 1 && <span className="font-semibold text-midnight">{[...who].join(", ")}: </span>}
            {noteText(i)}
          </li>
        ))}
      </ul>
    </div>
  );
}

const HEAD_TIME = "80% done within";
const HEAD_INQUIRY = "Case inquiry date";

function faq(p: PtForm) {
  const f = p.form;
  const { fastest, slowest, count } = range(p);
  const items = [{ q: `How long does Form ${f.form} take right now?`, a: ptShortAnswer(p) }];
  if (count > 1 && dependsOnLabel(p) === "office") {
    items.push({
      q: `Which USCIS office is fastest for Form ${f.form}?`,
      a: `On ${longDate(PT_CHECKED)}, the shortest time was ${formatTime(fastest)} at ${officeName(fastest.name)} and the longest was ${formatTime(slowest)} at ${officeName(slowest.name)}. You can't choose your office: USCIS assigns it, usually based on where you live.`,
    });
  }
  items.push(
    {
      q: `Why is my Form ${f.form} taking longer than the posted time?`,
      a: "The posted time is when 80% of recent cases were finished, so about 1 in 5 cases take longer. USCIS says each case is unique. A request for evidence or a transfer to another office can add time.",
    },
    {
      q: `What can I do if my ${f.form} is past the processing time?`,
      a: "USCIS lists a case inquiry date for each category and office. If your receipt date is before it, your case is outside the normal processing time and you can send USCIS a case inquiry online through e-Request or call the USCIS Contact Center.",
    },
    {
      q: "How often do these times change?",
      a: "USCIS updates its processing times regularly. We read every office again each month and change the date at the top of this page.",
    },
  );
  return items;
}

export async function generateMetadata({ params }: PageProps<"/processing-times/[slug]">): Promise<Metadata> {
  const p = getPtForm((await params).slug);
  if (!p) return {};
  const f = p.form;
  const by = dependsOnLabel(p);
  const byTitle = by === "office" ? " by Office" : by === "nothing" ? "" : " by Category";
  return pageMetadata({
    title: `${f.form} Processing Time (${monthYear(PT_CHECKED)})${byTitle}`,
    description: ptDescription(p),
    path: `/processing-times/${f.slug}`,
    type: "article",
  });
}

export default async function FormProcessingTimePage({ params }: PageProps<"/processing-times/[slug]">) {
  const p = getPtForm((await params).slug);
  if (!p) notFound();
  const f = p.form;
  const path = `/processing-times/${f.slug}`;
  const localOffices = officePages(p);
  const movements = localOffices.flatMap((o) => {
    const trend = officeTrend(officeHistory(f.form, o.category.code, o.office.code));
    return trend && trend.change ? [{ o, ...trend }] : [];
  }).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  const { single, multi } = splitCategories(p);
  const singleOffices = new Set(single.map((c) => c.offices[0].name));
  const answer = ptShortAnswer(p);
  const history = formHistory(p.form.form);
  const trend = historySentence(p.form.form);
  const questions = [
    ...faq(p),
    ...(trend ? [{ q: `Has Form ${p.form.form} been getting faster or slower over the years?`, a: `${trend} These are medians (half of cases), which sit below the 80% mark for the same cases.` }] : []),
  ];
  const others = PT_FORMS.filter((o) => o.form.slug !== f.slug);
  const posts = postsForForm(f.slug);
  const multiHeading = (name: string) => (p.categories.length > 1 ? name : `Form ${f.form} by office`);

  const by = dependsOnLabel(p);
  const timesLabel = ({ category: "Times by category", office: "Times by office", nothing: "The current time" } as Record<string, string>)[by] ?? "Times by category and office";
  const tabs = [
    { id: "check", label: "Check your case" },
    { id: "times", label: timesLabel },
    { id: "meaning", label: "What it means" },
    ...(history.length > 0 ? [{ id: "history", label: "By year" }] : []),
    { id: "past", label: "Past the time" },
    { id: "faq", label: "Questions" },
  ];
  const all = range(p);
  const lead = headline(p);
  const longest = inMonths(all.slowest);
  const share = (o: { value: number; unit: string }) => (longest > 0 ? inMonths(o) / longest : 1);
  const offices = new Set(p.categories.flatMap((c) => c.offices.map((o) => o.name))).size;
  const stats: Stat[] = [
    ...(all.count > 1
      ? [
          { label: "Shortest", value: formatTime(all.fastest), note: p.categories.length > 1 ? all.fastest.category.name : officeName(all.fastest.name) },
          { label: "Longest", value: formatTime(all.slowest), note: p.categories.length > 1 ? all.slowest.category.name : officeName(all.slowest.name) },
        ]
      : []),
    { label: by === "office" ? "Offices listed" : "Lines listed", value: String(by === "office" ? offices : allRows(p).length), note: by === "nothing" ? "One time for every case" : `By ${by}`, href: "#times" },
    { label: "Read from USCIS", value: shortDate(PT_CHECKED), note: PT_LATEST.published ? `USCIS updated ${PT_LATEST.published}` : undefined },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            name: `Form ${f.form} processing time`,
            description: answer,
            path,
            speakable: ["#short-answer"],
            dateModified: PT_CHECKED,
          }),
          faqSchema(questions),
          breadcrumbSchema([
            { name: "Processing times", path: "/processing-times" },
            { name: `Form ${f.form}`, path },
          ]),
        ]}
      />
      <ToolHero
        title={`Form ${f.form} processing time`}
        description={`How long USCIS is taking to decide Form ${f.form} (${f.label.toLowerCase()}), read from every office it lists.`}
        back={{ href: "/processing-times", label: "All processing times" }}
        meta={<p>Checked {longDate(PT_CHECKED)} · Official USCIS figures</p>}
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">80% of cases finished within</p>
            <p className="mt-1 text-display text-midnight tabular-nums">{lead ? rangeTextOf(lead.rows) : rangeText(p)}</p>
            {lead && <p className="mt-1 text-small font-medium text-midnight">For {lead.who}</p>}
            {all.count > 1 && (
              <div className="mt-5">
                <div aria-hidden className="relative h-2 rounded-full bg-border">
                  <div
                    className="grow-x absolute inset-y-0 right-0 origin-left rounded-full bg-blue/70"
                    style={{ left: `${Math.min(92, share(all.fastest) * 100)}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between gap-4 text-small text-slate tabular-nums">
                  <span>{formatTime(all.fastest)}</span>
                  <span>{formatTime(all.slowest)}</span>
                </div>
                <p className="mt-1 text-small text-slate">The full range across {by === "nothing" ? "all cases" : `every ${by}`}.</p>
              </div>
            )}
            <p className="sr-only">{answer}</p>
          </div>
        }
      >
        <Stats items={stats} />
      </ToolHero>
      <SectionTabs label={`Form ${f.form} processing time sections`} items={tabs} />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 id="check" className={heading}>Check your case</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Choose the line that matches your receipt notice (Form I-797C). Add the date USCIS received your case to see
              whether it is past USCIS&apos;s own case inquiry date.
            </p>
            <div className="mt-6">
              <TimeCheck forms={[timeCheckForm(p)]} checked={longDate(PT_CHECKED)} showTracker trackBeside />
            </div>

            {["i-130", "i-485", "i-765", "i-140"].includes(f.slug) && (
              <div className="mt-4 flex flex-col items-start text-small font-semibold text-blue">
                {f.slug === "i-130" && <Link className="py-3 underline" href="/blog/i-130-case-status#track-receipt">Check my I-130 receipt</Link>}
                {(f.slug === "i-130" || f.slug === "i-485") && <Link className="py-3 underline" href="/blog/i-130-approved-i-485-still-pending">I-130 approved but I-485 still pending?</Link>}
                {(f.slug === "i-765" || f.slug === "i-485") && <Link className="py-3 underline" href="/blog/i-765-approved-i-485-still-pending">Work permit approved while waiting for a green card?</Link>}
                {f.slug === "i-765" && <>
                  <Link className="py-3 underline" href="/blog/opt-premium-processing-2026#calculator">Calculate my OPT premium processing date</Link>
                  <Link className="py-3 underline" href="/blog/stem-opt-pending-180-days#calculator">Count my STEM OPT extension days</Link>
                </>}
                {f.slug === "i-140" && <Link className="py-3 underline" href="/blog/i-140-status-check#track-receipt">Check my I-140 receipt</Link>}
              </div>
            )}

            <h2 id="times" className={`mt-14 ${heading}`}>{timesLabel}</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              The time is how long it took USCIS to finish 80% of those cases. The case inquiry date is USCIS&apos;s own cutoff:
              if your receipt date is before it, you can ask USCIS about your case.
            </p>

            {localOffices.length > 0 && (
              <div className="mt-5 max-w-2xl text-small text-slate">
                <p>
                  {localOffices.length} field offices · {localOffices[0].category.name}. Checked {longDate(PT_CHECKED)} against the{" "}
                  <a className="text-blue underline" href={USCIS_PROCESSING_TIMES}>USCIS processing time tool</a>.
                </p>
                <Link className="inline-block py-3 text-blue underline" href={`/field-office-data#${f.slug}`}>Compare {f.form} inquiry dates across offices and download the CSV</Link>
                {movements.length > 0 ? (
                  <>
                    <p className="mt-3 font-semibold text-midnight">Largest changes between available USCIS publications</p>
                    <ul>
                      {movements.slice(0, 5).map(({ o, latest, previous }) => (
                        <li key={o.slug}>
                          <Link href={`${path}/${o.slug}`} className="inline-flex min-h-11 items-center text-blue underline">{o.name}</Link>
                          {" "}from {formatTime(previous)} to {formatTime(latest)} since {shortDate(previous.checked)}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="mt-2">There is no change to report across distinct USCIS publications in our records yet. Inquiry dates can still move between checks.</p>
                )}
              </div>
            )}

            {single.length > 0 && (
              <div className="mt-6">
                <OfficeTimes
                  caption={
                    singleOffices.size === 1
                      ? `Form ${f.form} at ${officeName([...singleOffices][0])}`
                      : `Form ${f.form} by category`
                  }
                  head={["Category", HEAD_TIME, HEAD_INQUIRY]}
                  rows={single.map((c) => ({
                    key: c.code,
                    label: c.name,
                    sub: singleOffices.size === 1 ? undefined : officeLabel(c.offices[0]),
                    cells: [formatTime(c.offices[0]), shortDate(c.offices[0].inquiry)],
                    share: single.length > 1 ? share(c.offices[0]) : undefined,
                  }))}
                />
              </div>
            )}

            {multi.map((c) => (
              <div key={c.code} className="mt-10">
                {(p.categories.length > 1 || multi.length > 1) && (
                  <h3 className="mb-4 text-title font-semibold text-midnight">{multiHeading(c.name)}</h3>
                )}
                <OfficeTimes
                  filter={c.offices.length > 8}
                  caption={`${c.name}: ${c.offices.length} offices`}
                  head={["Office", HEAD_TIME, HEAD_INQUIRY]}
                  rows={[...c.offices]
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((o) => ({ key: o.code, label: officeLabel(o), cells: [formatTime(o), shortDate(o.inquiry)], href: officeHref(f.slug, o.name), share: share(o) }))}
                />
              </div>
            ))}
            <UscisNotes p={p} />
            <p className="mt-6 max-w-2xl text-small text-slate">
              Read from the USCIS processing times tool for every office on {longDate(PT_CHECKED)}.
              {PT_LATEST.published ? ` USCIS last updated them on ${PT_LATEST.published}` : ""}
              {PT_LATEST.period ? `, using cases completed ${PT_LATEST.period.replace(/^Processing Time Data from /, "")}.` : PT_LATEST.published ? "." : ""}
            </p>

            <h2 id="meaning" className={`mt-14 ${heading}`}>What the number means</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "It's the 80% mark, not a promise",
                  body: "USCIS bases the time on how long it took to finish 80% of decided cases over the past six months. About 1 in 5 cases took longer.",
                },
                {
                  title: "Your office and category matter",
                  body: "The same form can take very different times in different places. Use the line that matches your receipt notice.",
                },
                {
                  title: "Cases generally go in order",
                  body: "USCIS says it generally processes cases in the order it receives them, but each case is unique and some take longer.",
                },
              ].map((t) => (
                <li key={t.title} className={panel}>
                  <h3 className="text-title font-semibold text-midnight">{t.title}</h3>
                  <p className="mt-2 text-body text-slate">{t.body}</p>
                </li>
              ))}
            </ul>

            {history.length > 0 && (
              <>
                <h2 id="history" className={`mt-14 ${heading}`}>Form {f.form} by year, nationwide</h2>
                <p className="mt-3 max-w-2xl text-body text-slate">{historySentence(f.form)}</p>
                <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-white">
                  <table className="w-full border-collapse text-left text-small">
                    <caption className="border-b border-border bg-cloud px-4 py-3 text-left text-small font-semibold text-midnight">
                      National median in months, by fiscal year
                    </caption>
                    <thead>
                      <tr className="border-b border-border">
                        <th scope="col" className="px-3 py-2.5 font-semibold text-midnight sm:px-4">
                          Category
                        </th>
                        {/* Phones show the four newest years so the table fits without sideways scrolling. */}
                        {PT_HISTORY_YEARS.map((y, i) => (
                          <th
                            key={y}
                            scope="col"
                            className={`px-1.5 py-2.5 text-right font-semibold text-midnight last:pr-3 sm:px-3 sm:last:pr-4 ${i < PT_HISTORY_YEARS.length - 4 ? "max-sm:hidden" : ""}`}
                          >
                            <span className="sr-only">Fiscal year </span>
                            {y}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {history.map((r) => (
                        <tr key={r.label} className="border-b border-border last:border-0 even:bg-cloud/50">
                          <th scope="row" className="px-3 py-2.5 font-medium [overflow-wrap:anywhere] text-midnight sm:px-4">
                            {r.label}
                          </th>
                          {r.months.map((m, i) => (
                            <td
                              key={PT_HISTORY_YEARS[i]}
                              className={`px-1.5 py-2.5 text-right last:pr-3 sm:px-3 sm:last:pr-4 ${i === r.months.length - 1 ? "font-medium text-midnight" : "text-slate"} ${i < r.months.length - 4 ? "max-sm:hidden" : ""}`}
                            >
                              {m.toFixed(1)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-4 max-w-2xl text-small text-slate">
                  These are medians: half of cases finished within the time. The times above are the 80% mark, so the two can&apos;t be
                  compared directly. A fiscal year runs from October 1 to September 30. {PT_HISTORY_LATEST_NOTE}{" "}
                  {history.flatMap((r) => (r.note ? [r.note] : [])).join(" ")} Read from USCIS on {longDate(PT_HISTORY_CHECKED)}.
                </p>
              </>
            )}

            <h2 id="past" className={`mt-14 ${heading}`}>If you&apos;re past the time</h2>
            <ol className={`mt-6 ${panel}`}>
              {[
                "Find the received date on your receipt notice (Form I-797C).",
                "Enter it in [Check your case](#check). If it is earlier than the case inquiry date for your category and office, your case is outside the normal processing time.",
                "If you're outside the normal time, you can send USCIS a case inquiry. See [how to contact USCIS about a delayed case](/answers/contact-uscis-about-delayed-case).",
              ].map((step, i, list) => (
                <li key={step} className="relative flex gap-5 pb-6 last:pb-0">
                  {i < list.length - 1 && <span aria-hidden className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-border" />}
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ice text-small font-semibold text-blue tabular-nums">
                    {i + 1}
                  </span>
                  <span className="pt-1.5 text-body text-midnight">
                    <RichText text={step} />
                  </span>
                </li>
              ))}
            </ol>

            <h2 id="faq" className={`mt-14 ${heading}`}>Common questions</h2>
            <Questions className="mt-6" items={questions} />

            {posts.length > 0 && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">More on Form {f.form}</h2>
                <LinkRows compact className="mt-6" items={posts.map((b) => ({ href: `/blog/${b.slug}`, title: b.title }))} />
              </>
            )}

            <h2 className="mt-14 text-h2 text-midnight">Other processing times</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[{ href: `/forms/${f.slug}`, code: `Form ${f.form}`, note: "Fee, documents and steps" }, ...others.map((o) => ({ href: `/processing-times/${o.form.slug}`, code: `Form ${o.form.form}`, note: rangeText(o) }))].map((o) => (
                <li key={o.href}>
                  <Link href={o.href} className={`group flex items-center justify-between gap-4 p-4 sm:px-5 ${cardLink}`}>
                    <span className="min-w-0">
                      <span className="block text-body font-semibold text-midnight transition-colors duration-200 group-hover:text-blue">{o.code}</span>
                      <span className="block text-small text-slate tabular-nums">{o.note}</span>
                    </span>
                    <ArrowRight aria-hidden className={rowArrow} />
                  </Link>
                </li>
              ))}
            </ul>

            <SourceNote
              className="mt-14"
              sources={[
                { label: "USCIS: Check case processing times", href: USCIS_PROCESSING_TIMES },
                { label: `USCIS: Form ${f.form}, ${f.title}`, href: officialFormUrl(f) },
                { label: "USCIS: e-Request (case inquiries)", href: E_REQUEST },
                ...(history.length > 0 ? [{ label: "USCIS: Historical median processing times", href: USCIS_HISTORIC_TIMES }] : []),
              ]}
            />
            <p className="mt-4 flex items-start gap-2 text-small text-slate">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              General information, not legal advice. USCIS notices and uscis.gov are the official source.
            </p>
          </div>

          {/* Phones get the receipt check inside "Check your case" near the top; this copy is for wide screens. */}
          <aside className="hidden lg:block lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard title={trackTitle(f.form)} text={TRACK_TEXT} />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
