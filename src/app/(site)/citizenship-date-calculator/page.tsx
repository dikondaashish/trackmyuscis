import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { CitizenshipDateCalculator } from "@/components/CitizenshipDateCalculator";
import { JsonLd } from "@/components/JsonLd";
import { TrackCard } from "@/components/TrackCard";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero, type Stat } from "@/components/ui/ToolHero";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { card, container, panel, rows, rowPad, section } from "@/lib/ui";
import { EARLY_DAYS, LONG_TRIP_DAYS, NATURALIZATION_CHECKED, PATHS } from "@/lib/naturalization";

const path = "/citizenship-date-calculator";
const heading = "jump-target scroll-mt-36 text-h2 text-midnight";
const checked = longDate(NATURALIZATION_CHECKED);
const five = PATHS["5"];
const three = PATHS["3"];

const description =
  "Find the first day you can file Form N-400 for U.S. citizenship: 90 days before your green card anniversary, with your days in the U.S. and trips abroad counted the way USCIS counts them.";

export const metadata: Metadata = pageMetadata({
  title: "When Can I Apply for Citizenship? N-400 Date Calculator",
  description,
  path,
});

const SOURCES = [
  { label: "USCIS Policy Manual: Continuous residence", href: "https://www.uscis.gov/policy-manual/volume-12-part-d-chapter-3" },
  { label: "USCIS Policy Manual: Physical presence", href: "https://www.uscis.gov/policy-manual/volume-12-part-d-chapter-4" },
  {
    label: "USCIS Policy Manual: Place of residence and early filing",
    href: "https://www.uscis.gov/policy-manual/volume-12-part-d-chapter-6",
  },
  {
    label: "USCIS Policy Manual: Spouses of U.S. citizens residing in the United States",
    href: "https://www.uscis.gov/policy-manual/volume-12-part-g-chapter-3",
  },
];

const questions = [
  {
    q: "How early can I apply for citizenship?",
    a: `Up to ${EARLY_DAYS} days before your ${five.years}-year green card anniversary, or your ${three.years}-year anniversary if you're married to and living with a U.S. citizen. USCIS counts the ${EARLY_DAYS} days back from your anniversary. If your green card date is June 10, 2021, you can file from March 12, 2026. You can't become a citizen before the anniversary itself.`,
  },
  {
    q: "Which date on my green card do I use?",
    a: 'The "Resident Since" date. If you first had a 2-year conditional green card, your time counts from that date, not from when the conditions were removed.',
  },
  {
    q: "How many days do I need to have been in the U.S.?",
    a: `At least ${five.days} days in the ${five.years} years before you file, or ${three.days} days in the ${three.years} years if you file as the spouse of a U.S. citizen. The days you leave and come back count as days in the U.S.`,
  },
  {
    q: "Does a long trip abroad reset the clock?",
    a: `A trip of a year or more breaks continuous residence, so you have to wait until it falls out of the ${five.years} years before filing. A trip of more than ${LONG_TRIP_DAYS} days but less than a year is presumed to break it, but you can show you kept your home here: you kept your U.S. job, your family stayed, and you kept your home or lease. Trips of 6 months or less don't break it on their own, though many of them can still raise questions.`,
  },
  {
    q: "When does the 3-year rule for spouses apply?",
    a: "When you've been a permanent resident for 3 years and, on the day you file, you've been married to and living with the same U.S. citizen for 3 years, and your spouse has been a citizen that whole time. The 90-day early filing applies to the green card part only, so the 3 years of marriage have to be complete when you file.",
  },
  {
    q: "Do I need to live in my state for a while before filing?",
    a: "Yes, 3 months in the state or USCIS district where you file. If you move, wait 3 months, or file early enough that the 3 months before your interview are in the new state.",
  },
  {
    q: "Can I travel after I file Form N-400?",
    a: "Yes, but you must keep living in the U.S. until your oath. A trip of more than 6 months after filing counts against your continuous residence just like one before, and you have to be here for your biometrics appointment, interview and oath ceremony.",
  },
];

const tabs = [
  { id: "calculator", label: "Calculator" },
  { id: "requirements", label: "Requirements" },
  { id: "trips", label: "Trips abroad" },
  { id: "faq", label: "Questions" },
];

const TRIP_RULES = [
  { length: "6 months or less", effect: "Doesn't break continuous residence. The days away still count against your days in the U.S." },
  {
    length: "More than 6 months, less than a year",
    effect: "Presumed to break it. You can show you kept your home here: your job, your family and your home or lease in the U.S.",
  },
  {
    length: "A year or more",
    effect: `Breaks it. On the ${five.years}-year path you can file 4 years and 1 day after you come back (and must still explain the trip), or 4 years and 6 months after with no question. On the ${three.years}-year path: 2 years and 1 day, or 2 years and 6 months.`,
  },
];

export default function CitizenshipDateCalculatorPage() {
  const stats: Stat[] = [
    { label: "Early filing", value: `${EARLY_DAYS} days`, note: "Before your green card anniversary" },
    { label: "Days in the U.S. (5-year path)", value: five.days.toLocaleString("en-US"), note: `3-year path: ${three.days}`, href: "#requirements" },
    { label: "Trip that raises questions", value: "180+ days", note: "A year or more breaks residence", href: "#trips" },
    { label: "Rules checked", value: checked.replace(/, \d{4}$/, ""), note: "Against the USCIS Policy Manual" },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: "Citizenship date calculator", description, path, speakable: ["#short-answer"], dateModified: NATURALIZATION_CHECKED }),
          faqSchema(questions),
          breadcrumbSchema([{ name: "Citizenship date calculator", path }]),
        ]}
      />
      <ToolHero
        title="When can I apply for citizenship?"
        description="Find the first day you can send Form N-400. Enter your green card date and your trips abroad, and we count your days in the U.S. the way USCIS does."
        meta={<p>Rules from the USCIS Policy Manual · Checked {checked}</p>}
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">The first day you can file Form N-400</p>
            <dl className="mt-4 grid gap-4">
              <div>
                <dt className="text-small text-slate">{five.label}</dt>
                <dd className="mt-1 text-title text-midnight">{EARLY_DAYS} days before your 5-year anniversary</dd>
                <dd className="text-small text-slate">With at least {five.days} days in the U.S.</dd>
              </div>
              <div className="border-t border-border pt-4">
                <dt className="text-small text-slate">{three.label}</dt>
                <dd className="mt-1 text-title text-midnight">{EARLY_DAYS} days before your 3-year anniversary</dd>
                <dd className="text-small text-slate">Once you&apos;ve been married to a citizen for 3 years, with {three.days} days in the U.S.</dd>
              </div>
            </dl>
          </div>
        }
      >
        <Stats items={stats} />
      </ToolHero>
      <SectionTabs label="Citizenship date calculator sections" items={tabs} />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 id="calculator" className={heading}>Find your filing date</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Your answer updates as you type. Add your trips to see whether your days in the U.S. or a long trip moves the date.
            </p>
            <div className="mt-6">
              <CitizenshipDateCalculator />
            </div>

            <h2 id="requirements" className={`mt-14 ${heading}`}>What you need on the day you file</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                {
                  title: "Time as a permanent resident",
                  body: `${five.years} years, or ${three.years} years if you're married to and living with a U.S. citizen. You can file ${EARLY_DAYS} days before the anniversary.`,
                },
                {
                  title: "Days in the U.S.",
                  body: `At least ${five.days} days in the ${five.years} years before filing, or ${three.days} in the ${three.years} years on the spouse path. Travel days count as days here.`,
                },
                {
                  title: "Continuous residence",
                  body: "Your home stayed in the U.S. the whole time. A trip of more than 6 months raises questions and one of a year or more breaks it.",
                },
                {
                  title: "3 months in your state",
                  body: "You've lived in the state or USCIS district where you file for at least 3 months.",
                },
                {
                  title: "Good moral character",
                  body: `For the ${five.years} or ${three.years} years before filing and until your oath: for example, taxes filed and no serious crimes.`,
                },
                {
                  title: "English and civics",
                  body: "You pass the English test and the civics test at your interview, unless an age or disability exception applies.",
                },
              ].map((t) => (
                <li key={t.title} className={panel}>
                  <h3 className="text-title text-midnight">{t.title}</h3>
                  <p className="mt-2 text-body text-slate">{t.body}</p>
                </li>
              ))}
            </ul>
            <Link href="/citizenship-test" className="link-draw mt-6 inline-flex min-h-11 items-center gap-1.5 rounded font-semibold text-blue">
              Practice the civics test
              <ArrowRight aria-hidden className="size-4" />
            </Link>

            <h2 id="trips" className={`mt-14 ${heading}`}>How trips abroad count</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              USCIS looks at each trip inside the {five.years} (or {three.years}) years before you file. The days you leave and come back
              count as days in the U.S.
            </p>
            <dl className={`mt-6 ${rows}`}>
              {TRIP_RULES.map((r) => (
                <div key={r.length} className={`grid gap-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6 ${rowPad}`}>
                  <dt className="text-body font-semibold text-midnight">{r.length}</dt>
                  <dd className="text-body text-slate">{r.effect}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 max-w-2xl text-small text-slate">
              Working abroad for a U.S. employer, the U.S. government or a religious organization? Form N-470, filed before you&apos;ve been
              away a year, can keep your continuous residence.
            </p>

            <h2 id="faq" className={`mt-14 ${heading}`}>Common questions</h2>
            <Questions className="mt-6" items={questions} />

            <SourceNote className="mt-14" sources={SOURCES} />
            <p className="mt-4 flex items-start gap-2 text-small text-slate">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              General information, not legal advice. Military service, work abroad for the U.S. government and some other cases have their
              own rules; a lawyer can check yours.
            </p>
          </div>

          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard
                title="Filed your N-400?"
                text="Save your N-400 receipt number and we check its status with USCIS about once a day."
              />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
