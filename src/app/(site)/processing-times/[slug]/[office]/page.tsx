import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, Info, MapPin, Minus } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { OfficeTimes } from "@/components/OfficeTimes";
import { TimeCheck } from "@/components/TimeCheck";
import { TrackCard } from "@/components/TrackCard";
import { LinkRows } from "@/components/ui/LinkRows";
import { Questions } from "@/components/ui/Questions";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero } from "@/components/ui/ToolHero";
import { officialFormUrl, USCIS_PROCESSING_TIMES } from "@/lib/content";
import {
  allFieldOfficeRows,
  changeInMonths,
  formatTime,
  getOfficePage,
  inMonths,
  timeCheckForm,
  leadLabel,
  officeHistory,
  recentOfficeChecks,
  officeName,
  officeSlug,
  officeStanding,
  officeState,
  officeTrend,
  PT_CHECKED,
  PT_OFFICE_PAGES,
  type PtOfficePage,
} from "@/lib/processing-times";
import {
  getOfficeFacts,
  OFFICE_FACTS_SOURCE,
  officeAddress,
  officeAreaText,
  officeCitiesText,
  officeNameNote,
  stateName,
  USCIS_FIELD_OFFICES,
  type OfficeFacts,
} from "@/lib/office-facts";
import { isPilotOffice, officePageUpdated } from "@/lib/office-pilot";
import { officeQuarter, type OfficeQuarter } from "@/lib/field-office";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { card, container, focusRing, rowPad, rows, section } from "@/lib/ui";

/** Every office of every form with office-by-office times is prerendered; anything else is a real 404. */
export const instant = false;

export function generateStaticParams() {
  return PT_OFFICE_PAGES.map((o) => ({ slug: o.p.form.slug, office: o.slug }));
}

const E_REQUEST = "https://egov.uscis.gov/e-request/";
const monthYear = (iso: string) => longDate(iso).replace(/ \d+,/, "");
const shortDate = (iso?: string) =>
  iso
    ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : "–";

/** "family-based adjustment applications" for a form with several categories; nothing for a form with one. */
const categoryPhrase = (o: PtOfficePage) => (o.p.categories.length > 1 ? ` for ${o.category.name.toLowerCase()}` : "");

function shortAnswer(o: PtOfficePage) {
  return `At the USCIS field office in ${o.name}, the official Form ${o.p.form.form} processing time${categoryPhrase(o)} is ${formatTime(o.office)}. That's how long it took USCIS to finish 80% of these cases over the past six months, as shown on ${longDate(PT_CHECKED)}.`;
}

function standingText(o: PtOfficePage) {
  const s = officeStanding(o);
  if (s.faster === 0 || s.slower === 0) {
    const end = s.faster === 0 ? "shortest" : "longest";
    return `${o.name} has the ${end} time of the ${s.total} field offices USCIS lists for this form${s.same > 0 ? `, level with ${s.same} other${s.same === 1 ? "" : "s"}` : ""}.`;
  }
  const same = s.same > 0 ? ` and ${s.same} ${s.same === 1 ? "has" : "have"} the same time` : "";
  return `Of the ${s.total} field offices USCIS lists for this form, ${s.faster} ${s.faster === 1 ? "has" : "have"} a shorter time than ${o.name}, ${s.slower} ${s.slower === 1 ? "has" : "have"} a longer one${same}.`;
}

const ordinal = (n: number) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : Math.min(n % 10, 4) % 4]}`;
const months = (n: number) => `${n} ${n === 1 ? "month" : "months"}`;

/** How far the office is from the middle of the list, and where it ranks among its own state's offices. */
function contextText(o: PtOfficePage) {
  const s = officeStanding(o);
  const mine = inMonths(o.office);
  const gap = Math.round((mine - inMonths(s.middle)) * 10) / 10;
  const middle =
    gap === 0
      ? `Its time matches the middle of the list (${formatTime(s.middle)}).`
      : `Its time is ${months(Math.abs(gap))} ${gap < 0 ? "shorter" : "longer"} than the middle of the list (${formatTime(s.middle)}).`;
  const state = o.peers.filter((x) => officeState(x.name) === o.state);
  if (!o.state || state.length < 2) return middle;
  const where = stateName(o.state);
  const ahead = state.filter((x) => inMonths(x) < mine).length;
  const behind = state.filter((x) => inMonths(x) > mine).length;
  const rank =
    ahead === 0 && behind === 0
      ? `All ${state.length} ${where} offices have the same time.`
      : ahead === 0
        ? `It has the shortest time of the ${state.length} ${where} offices.`
        : behind === 0
          ? `It has the longest time of the ${state.length} ${where} offices.`
          : `Among the ${state.length} ${where} offices it has the ${ordinal(ahead + 1)} shortest time.`;
  return `${middle} ${rank}`;
}

type Trend = NonNullable<ReturnType<typeof officeTrend>>;

/** "Up 1.5 months", "Down 1 month" or "No change". */
const changeLabel = (change: number) => (change === 0 ? "No change" : `${change > 0 ? "Up" : "Down"} ${months(Math.abs(change))}`);

/** How the office's time has moved between our monthly checks of the USCIS tool. */
function trendText(o: PtOfficePage, t: Trend, checks: number) {
  const from = `${formatTime(t.previous)} on ${longDate(t.previous.checked)}`;
  const to = `${formatTime(t.latest)} on ${longDate(t.latest.checked)}`;
  const moved =
    t.change === 0
      ? `The Form ${o.p.form.form} time at ${o.name} has not changed: it was ${from} and is still ${formatTime(t.latest)} on ${longDate(t.latest.checked)}.`
      : `The Form ${o.p.form.form} time at ${o.name} went ${t.change > 0 ? "up" : "down"} by ${months(Math.abs(t.change))}, from ${from} to ${to}.`;
  if (checks < 3) return moved;
  const range =
    inMonths(t.low) === inMonths(t.high)
      ? `It has been the same in all ${checks} checks since ${longDate(t.first.checked)}.`
      : `Across ${checks} checks since ${longDate(t.first.checked)} it has ranged from ${formatTime(t.low)} to ${formatTime(t.high)}.`;
  return `${moved} ${range}`;
}

/** What people come to this office for, by form. */
const visitText = (form: string) =>
  form === "N-400"
    ? "USCIS field offices hold naturalization interviews and oath ceremonies, so this is where most Form N-400 applicants in its area are seen."
    : `USCIS field offices hold the interviews for cases like Form ${form}, so this is where most applicants in its area are seen.`;

function whereText(o: PtOfficePage, facts: OfficeFacts) {
  const note = officeNameNote(facts, o.name);
  return `The ${o.name} field office is at ${officeAddress(facts)}.${note ? ` ${note}` : ""}`;
}

function inquiryText(o: PtOfficePage) {
  return o.office.inquiry
    ? `USCIS's case inquiry date for this office is ${longDate(o.office.inquiry)}. If USCIS received your case before that date, it is outside the normal processing time and you can send a case inquiry.`
    : "USCIS lists a case inquiry date for each office on its processing times page. If USCIS received your case before that date, you can send a case inquiry.";
}

const num = (n: number) => n.toLocaleString("en-US");
const pct = (part: number, whole: number) => Math.round((part / whole) * 100);

/** USCIS's own counts for this office last quarter, in sentences; skips any count USCIS hid because it was small. */
function quarterText(o: PtOfficePage, q: OfficeQuarter) {
  const { received, approved, denied, pending } = q.here;
  const parts: string[] = [];
  if (received !== null) parts.push(`received ${num(received)}`);
  if (approved !== null) parts.push(`approved ${num(approved)}`);
  if (denied !== null) parts.push(`denied ${num(denied)}`);
  const did = parts.length ? `In ${q.label}, the ${o.name} field office ${parts.length < 3 ? parts.join(" and ") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`} ${q.what}.` : "";
  const waiting =
    pending !== null
      ? ` ${num(pending)} were still waiting at the end of the quarter${q.us.pending ? `, ${pct(pending, q.us.pending) < 1 ? "under 1%" : `${pct(pending, q.us.pending)}%`} of those waiting across the U.S.` : "."}`
      : "";
  const rate = (c: typeof q.here) => (c.approved !== null && c.denied !== null && c.approved + c.denied > 0 ? pct(c.approved, c.approved + c.denied) : null);
  const here = rate(q.here);
  const us = rate(q.us);
  const across = us !== null ? `, against ${us} of every 100 across the U.S.` : ".";
  const approvals =
    here === null ? "" : q.here.denied === 0 ? ` It approved every case it decided${across}` : ` It approved ${here} of every 100 it decided${us !== null ? `, against ${us} across the U.S.` : "."}`;
  const decided = approved !== null && denied !== null ? approved + denied : null;
  const pace =
    decided !== null && received
      ? ` It decided ${pct(decided, received)} cases for every 100 it received, so its line ${decided >= received ? "got shorter" : "grew"} that quarter.`
      : "";
  return `${did}${waiting}${approvals}${pace}`.trim();
}

function faq(o: PtOfficePage, facts?: OfficeFacts, trend?: { t: Trend; checks: number }, quarter?: OfficeQuarter | null) {
  const f = o.p.form.form;
  const cities = facts ? officeCitiesText(facts) : undefined;
  return [
    { q: `How long does Form ${f} take at the ${o.name} field office?`, a: shortAnswer(o) },
    { q: `Is ${o.name} faster or slower than other USCIS offices for Form ${f}?`, a: `${standingText(o)} ${contextText(o)}` },
    ...(trend ? [{ q: `Is the Form ${f} time at ${o.name} going up or down?`, a: trendText(o, trend.t, trend.checks) }] : []),
    ...(facts
      ? [
          { q: `Where is the USCIS ${o.name} field office?`, a: whereText(o, facts) },
          { q: `Which areas does the ${o.name} field office serve?`, a: `It serves ${officeAreaText(facts)}.${cities ? ` Places it covers include ${cities}.` : ""}` },
        ]
      : []),
    ...(quarter ? [{ q: `How many Form ${f} cases does the ${o.name} field office decide?`, a: `${quarterText(o, quarter)} From USCIS's quarterly office report.` }] : []),
    { q: `When can I ask USCIS about a Form ${f} case at ${o.name}?`, a: inquiryText(o) },
    {
      q: "Can I move my case to a faster office?",
      a: "You can't choose your office: USCIS assigns it, usually based on where you live.",
    },
  ];
}

export async function generateMetadata({ params }: PageProps<"/processing-times/[slug]/[office]">): Promise<Metadata> {
  const { slug, office } = await params;
  const o = getOfficePage(slug, office);
  if (!o) return {};
  const f = o.p.form.form;
  const titles = [`${f} Processing Time in ${o.name} (${monthYear(PT_CHECKED)})`, `${f} Processing Time in ${o.name}`];
  const scope = o.p.categories.length > 1 ? ` ${leadLabel(f, o.category.code) ?? `for ${o.category.name.toLowerCase()}`}` : "";
  const base = `USCIS's official ${f} processing time at the ${o.name} field office is ${formatTime(o.office)}${scope}.`;
  // A number only this office has, when USCIS's quarterly office report shows both of its decisions.
  const q = officeQuarter(f, o.office.code);
  const decided = q && q.here.approved !== null && q.here.denied !== null ? q.here.approved + q.here.denied : 0;
  const decisions =
    q && q.here.approved !== null && decided > 0
      ? [
          ` In ${q.label} it decided ${num(decided)} cases and approved ${q.here.denied === 0 ? "them all" : `${pct(q.here.approved, decided)} of every 100`}.`,
          ` It decided ${num(decided)} cases in ${q.label} and approved ${q.here.denied === 0 ? "them all" : `${pct(q.here.approved, decided)}%`}.`,
          ` It approved ${q.here.denied === 0 ? "all" : `${pct(q.here.approved, decided)}% of`} ${num(decided)} decisions in ${q.label}.`,
          ` It approved ${q.here.denied === 0 ? "every decision" : `${pct(q.here.approved, decided)}% of decisions`} in ${q.label}.`,
        ]
      : [];
  const pilotCopy = isPilotOffice(slug, o.slug) && o.office.inquiry
    ? [` Check your receipt date against the ${shortDate(o.office.inquiry)} inquiry cutoff.`, " Check your receipt date against the inquiry cutoff."]
    : [];
  const tails = [...pilotCopy, ...decisions, " See the case inquiry date, how this office compares and what to do if you're past it.", " See the case inquiry date and how this office compares.", " See the inquiry date and how it compares.", ""];
  return pageMetadata({
    title: titles.find((t) => t.length <= 60) ?? titles[1],
    description: base + (tails.find((t) => (base + t).length <= 160) ?? ""),
    path: `/processing-times/${slug}/${o.slug}`,
    type: "article",
  });
}

/**
 * One form at one USCIS field office: the official time, the case inquiry date, how the office
 * compares with the others and what to do when a case is past the time.
 */
export default async function OfficeProcessingTimePage({ params }: PageProps<"/processing-times/[slug]/[office]">) {
  const { slug, office } = await params;
  const o = getOfficePage(slug, office);
  if (!o) notFound();
  const f = o.p.form;
  const path = `/processing-times/${f.slug}/${o.slug}`;
  const answer = shortAnswer(o);
  const facts = getOfficeFacts(o.slug);
  const cities = facts ? officeCitiesText(facts) : undefined;
  const nameNote = facts ? officeNameNote(facts, o.name) : undefined;
  const history = officeHistory(o.p.form.form, o.category.code, o.office.code);
  const trend = officeTrend(history);
  const pilot = isPilotOffice(f.slug, o.slug);
  const checks = pilot ? recentOfficeChecks(o) : [];
  const samePublication = checks.length === 2 && checks[0].published && checks[0].published === checks[1].published;
  const TrendIcon = !trend || trend.change === 0 ? Minus : trend.change > 0 ? ArrowUp : ArrowDown;
  const quarter = officeQuarter(f.form, o.office.code);
  const questions = faq(o, facts, trend ? { t: trend, checks: history.length } : undefined, quarter);
  const standing = officeStanding(o);
  const shared = allFieldOfficeRows(o.p, o.category);
  const otherForms = PT_OFFICE_PAGES.filter((x) => x.slug === o.slug && x.p.form.slug !== f.slug);
  const sameState = o.state ? PT_OFFICE_PAGES.filter((x) => x.p.form.slug === f.slug && x.state === o.state && x.slug !== o.slug) : [];
  // The rest of the office's USCIS district, so every office page is linked from its neighbours.
  const sameDistrict = facts
    ? PT_OFFICE_PAGES.filter(
        (x) => x.p.form.slug === f.slug && x.slug !== o.slug && (!o.state || x.state !== o.state) && getOfficeFacts(x.slug)?.district === facts.district,
      )
    : [];
  const officePath = (name: string) => `/processing-times/${f.slug}/${officeSlug(name)}`;
  // 0 at the shortest field office, 1 at the longest.
  const span = inMonths(standing.slowest) - inMonths(standing.fastest);
  const place = span > 0 ? (inMonths(o.office) - inMonths(standing.fastest)) / span : 0.5;

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: `Form ${f.form} processing time in ${o.name}`, description: answer, path, speakable: ["#short-answer"], dateModified: officePageUpdated(f.slug, o.slug, PT_CHECKED) }),
          faqSchema(questions),
          breadcrumbSchema([
            { name: "Processing times", path: "/processing-times" },
            { name: `Form ${f.form}`, path: `/processing-times/${f.slug}` },
            { name: o.name, path },
          ]),
        ]}
      />
      <ToolHero
        title={`Form ${f.form} processing time in ${o.name}`}
        description={`How long the USCIS field office in ${o.name} is taking to decide Form ${f.form} (${f.label.toLowerCase()}).`}
        back={{ href: `/processing-times/${f.slug}`, label: `All Form ${f.form} offices` }}
        meta={<p>Checked {longDate(PT_CHECKED)} · Official USCIS figures</p>}
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">80% of cases finished within</p>
            <p className="mt-1 text-display text-midnight tabular-nums">{formatTime(o.office)}</p>
            <p className="mt-1 text-small font-medium text-midnight">
              {o.name} field office{o.p.categories.length > 1 ? ` · ${o.category.name}` : ""}
            </p>
            {trend && (
              <p className="mt-2 flex items-center gap-1.5 text-small text-slate">
                <TrendIcon aria-hidden className="size-4 shrink-0" />
                {changeLabel(trend.change)} since {longDate(trend.previous.checked)}
              </p>
            )}
            {/* Where this office sits between the shortest and longest field office. */}
            <div className="mt-5">
              <div aria-hidden className="relative h-2 rounded-full bg-border">
                <span
                  className="pop absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue"
                  style={{ left: `${Math.min(98, Math.max(2, place * 100))}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between gap-4 text-small text-slate tabular-nums">
                <span>Shortest: {formatTime(standing.fastest)}</span>
                <span>Longest: {formatTime(standing.slowest)}</span>
              </div>
            </div>
            <p className="sr-only">{answer}</p>
          </div>
        }
      >
        <Stats
          items={[
            { label: "Case inquiry date", value: shortDate(o.office.inquiry), note: "Received before it? You can ask USCIS" },
            { label: "Shorter offices", value: String(standing.faster), note: `Of ${standing.total} field offices` },
            { label: "Longer offices", value: String(standing.slower), note: `Of ${standing.total} field offices` },
            { label: "Middle of the list", value: formatTime(standing.middle), note: officeName(standing.middle.name), href: officePath(standing.middle.name) },
          ]}
        />
      </ToolHero>

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 className="text-h2 text-midnight">Check your case</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Add the date USCIS received your case to see whether it is past the case inquiry date for {o.name}.
            </p>
            <div className="mt-6">
              <TimeCheck
                forms={[timeCheckForm(o.p, { category: o.category.code, office: o.office.code })]}
                checked={longDate(PT_CHECKED)}
                link="none"
                showTracker={pilot}
                trackBeside
              />
            </div>

            {f.slug === "n-400" && ["columbus-oh", "raleigh-nc"].includes(o.slug) && (
              <section className="mt-10">
                <h2 className="text-h2 text-midnight">After biometrics, when will {o.name} schedule my N-400 interview?</h2>
                <p className="mt-3 text-body text-slate">
                  The {formatTime(o.office)} figure for {o.name} measures time from filing to a decision. It cannot tell you the time from fingerprints to interview. USCIS schedules the interview after its preliminary checks.
                </p>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-body text-slate">
                  <li>Reuse notice received? Keep the notice and follow any later appointment instructions.</li>
                  <li>Appointment completed? Use your N-400 receipt date in the inquiry tool above, even if you gave fingerprints later.</li>
                  <li>Interview scheduled? Follow the location and date on your notice and review <Link href="/blog/naturalization-interview-and-oath" className="text-blue underline">what to bring to the interview</Link>.</li>
                </ul>
                <a href="https://www.uscis.gov/citizenship/learn-about-citizenship/10-steps-to-naturalization" className="mt-3 inline-flex min-h-11 items-center text-small text-blue underline">USCIS steps to naturalization</a>
              </section>
            )}

            {samePublication && (
              <section className="mt-10">
                <h2 className="text-h2 text-midnight">What changed at {o.name}?</h2>
                <p className="mt-3 max-w-2xl text-body text-slate">
                  Both checks use the same USCIS publication from {checks[0].published}. The inquiry date can move
                  even when the processing time stays the same. Use the latest cutoff when checking your case.
                </p>
                <div className="mt-5">
                  <OfficeTimes
                    caption={`Form ${f.form} · ${o.category.name} · ${o.name}`}
                    head={["Checked", "80% done within", "Inquiry cutoff"]}
                    rows={checks.map(({ checked, office }) => ({
                      key: checked, label: shortDate(checked), cells: [formatTime(office), shortDate(office.inquiry)],
                    }))}
                  />
                </div>
              </section>
            )}

            <h2 className="mt-14 text-h2 text-midnight">Form {f.form} times at this office</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              <Link href={`/processing-times/${f.slug}#meaning`} className={`link-draw rounded text-blue ${focusRing}`}>
                What the time and the case inquiry date mean
              </Link>
              .
            </p>
            <div className="mt-6">
              <OfficeTimes
                caption={`Form ${f.form} at ${o.name}`}
                head={["Category", "80% done within", "Case inquiry date"]}
                rows={[
                  { key: o.category.code, label: o.category.name, sub: `${o.name} field office`, cells: [formatTime(o.office), shortDate(o.office.inquiry)] },
                ]}
              />
            </div>
            {shared.length > 0 && (
              <p className="mt-4 max-w-2xl text-small text-slate">
                USCIS reports the other {shared.length} Form {f.form} {shared.length === 1 ? "category" : "categories"} for all field
                offices together.{" "}
                <Link href={`/processing-times/${f.slug}#times`} className={`link-draw rounded text-blue ${focusRing}`}>
                  See every Form {f.form} time
                </Link>
                .
              </p>
            )}

            {trend && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">How the time has moved</h2>
                <p className="mt-3 max-w-2xl text-body text-slate">{trendText(o, trend, history.length)}</p>
                <div className="mt-6">
                  <OfficeTimes
                    caption={`Form ${f.form} at ${o.name}, by the date we checked`}
                    head={["Checked", "80% done within", "Change"]}
                    rows={history.map((h, i) => {
                      const older = history[i + 1];
                      return {
                        key: h.checked,
                        label: shortDate(h.checked),
                        cells: [formatTime(h), older ? changeLabel(changeInMonths(h, older)) : "First check"],
                      };
                    })}
                  />
                </div>
                <p className="mt-4 max-w-2xl text-small text-slate">
                  Each line is the official USCIS figure on the day we read it. USCIS updates its times about once a month.
                </p>
              </>
            )}

            {facts && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">About the {o.name} field office</h2>
                <p className="mt-3 max-w-2xl text-body text-slate">{visitText(f.form)}</p>
                <dl className={`mt-6 ${rows}`}>
                  {[
                    {
                      term: "Address",
                      text: (
                        <>
                          <span className="flex items-start gap-2 text-midnight">
                            <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-slate" />
                            {officeAddress(facts)}
                          </span>
                          {nameNote && <span className="mt-1 block">{nameNote}</span>}
                        </>
                      ),
                    },
                    { term: "Area served", text: `${officeAreaText(facts).replace(/^a/, "A")}.` },
                    ...(cities ? [{ term: "Places covered", text: `${cities}.` }] : []),
                    {
                      term: "District",
                      text: `Part of USCIS's ${facts.district} district. ${facts.zips.toLocaleString("en-US")} ZIP codes are assigned to this office.`,
                    },
                  ].map((r) => (
                    <div key={r.term} className={`${rowPad} grid gap-1 py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6`}>
                      <dt className="text-small font-semibold text-midnight">{r.term}</dt>
                      <dd className="text-body text-slate">{r.text}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 max-w-2xl text-small text-slate">
                  USCIS assigns your office by your ZIP code and does not take walk-ins: go only with an appointment, to the address
                  on your own notice. From USCIS&apos;s field office file dated {longDate(OFFICE_FACTS_SOURCE)}.
                </p>
              </>
            )}

            {quarter && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">Cases filed and decided at {o.name}</h2>
                <p className="mt-3 max-w-2xl text-body text-slate">{quarterText(o, quarter)}</p>
                <div className="mt-6">
                  <OfficeTimes
                    caption={`Form ${f.form} ${quarter.what} at ${o.name}, ${quarter.label}`}
                    head={[quarter.label, o.name, "Whole U.S."]}
                    rows={(
                      [
                        ["received", "Received"],
                        ["approved", "Approved"],
                        ["denied", "Denied"],
                        ["pending", "Waiting at the end of the quarter"],
                      ] as const
                    ).map(([k, label]) => ({
                      key: k,
                      label,
                      cells: [quarter.here[k], quarter.us[k]].map((n) => (n === null ? "Not shown" : num(n))),
                    }))}
                  />
                </div>
                <p className="mt-4 max-w-2xl text-small text-slate">
                  From USCIS&apos;s quarterly report of {quarter.what} by office. USCIS hides very small counts, shown here as &ldquo;Not
                  shown&rdquo;.
                </p>
              </>
            )}

            <h2 className="mt-14 text-h2 text-midnight">How {o.name} compares</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              {standingText(o)} {contextText(o)}
            </p>

            <h2 className="mt-14 text-h2 text-midnight">Common questions</h2>
            <Questions className="mt-6" items={questions} />

            {otherForms.length > 0 && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">Other forms at {o.name}</h2>
                <LinkRows
                  compact
                  className="mt-6"
                  items={otherForms.map((x) => ({
                    href: `/processing-times/${x.p.form.slug}/${x.slug}`,
                    title: `Form ${x.p.form.form}: ${x.p.form.label}`,
                    note: formatTime(x.office),
                  }))}
                />
              </>
            )}

            {sameState.length > 0 && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">
                  Form {f.form} at other {o.state} offices
                </h2>
                <LinkRows
                  compact
                  className="mt-6"
                  items={sameState.map((x) => ({ href: `/processing-times/${f.slug}/${x.slug}`, title: x.name, note: formatTime(x.office) }))}
                />
              </>
            )}

            {facts && sameDistrict.length > 0 && (
              <>
                <h2 className="mt-14 text-h2 text-midnight">
                  Form {f.form} at other {facts.district} district offices
                </h2>
                <LinkRows
                  compact
                  className="mt-6"
                  items={sameDistrict.map((x) => ({ href: `/processing-times/${f.slug}/${x.slug}`, title: x.name, note: formatTime(x.office) }))}
                />
              </>
            )}

            <LinkRows
              compact
              className="mt-14"
              items={[
                { href: `/processing-times/${f.slug}`, title: `Form ${f.form} processing time at every office` },
                { href: `/forms/${f.slug}`, title: `Form ${f.form}: fee, documents and steps` },
                { href: "/answers/contact-uscis-about-delayed-case", title: "How to contact USCIS about a delayed case" },
              ]}
            />

            <SourceNote
              className="mt-14"
              sources={[
                { label: "USCIS: Check case processing times", href: USCIS_PROCESSING_TIMES },
                { label: `USCIS: Form ${f.form}, ${f.title}`, href: officialFormUrl(f) },
                { label: "USCIS: e-Request (case inquiries)", href: E_REQUEST },
                ...(facts ? [{ label: "USCIS: Field offices", href: USCIS_FIELD_OFFICES }] : []),
              ]}
            />
            <p className="mt-4 flex items-start gap-2 text-small text-slate">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              General information, not legal advice. USCIS notices and uscis.gov are the official source.
            </p>
          </div>

          <aside className={pilot ? "hidden lg:block lg:pt-1" : "lg:pt-1"}>
            <div className="lg:sticky lg:top-28">
              <TrackCard
                title={pilot ? `Track my ${f.form} case for free` : `Waiting on Form ${f.form}?`}
                text={pilot ? "Check your receipt number, then save it for daily status checks. Your inquiry date stays in this browser." : undefined}
              />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
