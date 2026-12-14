import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { OptDateCalculator } from "@/components/OptDateCalculator";
import { TrackCard } from "@/components/TrackCard";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero, type Stat } from "@/components/ui/ToolHero";
import { OPT_CHECKED, OPT_RULES as R } from "@/lib/opt-dates";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { card, container, panel, rows, rowPad, section } from "@/lib/ui";

const path = "/opt-date-calculator";
const heading = "jump-target scroll-mt-36 text-h2 text-midnight";
const checked = longDate(OPT_CHECKED);

const description = `Find your OPT dates: when to file Form I-765, the latest start date, when OPT ends, your ${R.unemployment}-day unemployment limit and every STEM OPT extension deadline.`;

export const metadata: Metadata = pageMetadata({
  title: "OPT Date Calculator: Filing Window, End Date and STEM OPT",
  description,
  path,
});

const SOURCES = [
  {
    label: "8 CFR 214.2(f): F-1 students, practical training and STEM OPT (August 11, 2026 version, the rules in force after the court order)",
    href: "https://www.ecfr.gov/on/2026-08-11/title-8/section-214.2#p-214.2(f)",
  },
  {
    label: "USCIS: Optional Practical Training (OPT) for F-1 students",
    href: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-opt-for-f-1-students",
  },
  {
    label: "USCIS: Optional Practical Training extension for STEM students",
    href: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-extension-for-stem-students-stem-opt",
  },
  { label: "USCIS: Form I-765, including the November 16, 2026 court order alert", href: "https://www.uscis.gov/i-765" },
];

const questions = [
  {
    q: "When can I apply for OPT?",
    a: `Up to ${R.fileBefore} days before your program end date and no later than ${R.fileAfter} days after it. USCIS also has to receive your Form I-765 within ${R.dsoDays} days of the day your DSO enters the OPT recommendation in SEVIS. If your program ends on May 15, 2026, you can file from February 14 to July 14, 2026.`,
  },
  {
    q: "What start date can I ask for?",
    a: `Any day after your program ends, up to ${R.startWithin} days after it. OPT begins on that date or the day USCIS approves it, whichever is later, so filing early matters. You can't start working before the start date on your work permit (EAD).`,
  },
  {
    q: "When does my OPT end?",
    a: `${R.months} months after it starts, less any pre-completion OPT you used: part-time pre-completion OPT counts at half, full-time counts in full. It also can't run past ${R.finishWithinMonths} months after your program end date, which matters if USCIS approves late.`,
  },
  {
    q: "How many days can I be unemployed on OPT?",
    a: `Up to ${R.unemployment} days in all during post-completion OPT, counted from your OPT start date. With the STEM OPT extension you get ${R.stemUnemployment - R.unemployment} more, for ${R.stemUnemployment} in all across both. Days you spend in the U.S. after your start date without qualifying work count toward the limit.`,
  },
  {
    q: "When do I apply for the STEM OPT extension?",
    a: `Up to ${R.stemFileBefore} days before your OPT ends, and before it ends. USCIS has to receive it within ${R.stemDsoDays} days of your DSO's STEM recommendation. If it's on time, you can keep working for the same employer for up to ${R.stemPendingDays} days after your OPT end date while USCIS decides.`,
  },
  {
    q: "What happens when OPT or STEM OPT ends?",
    a: `You have ${R.departDays} days to leave the U.S., change to another status, transfer or start a new program. You can't work in those ${R.departDays} days unless you have another work authorization.`,
  },
  {
    q: "What is cap-gap?",
    a: "If an employer files an H-1B cap petition for you on time while you're on OPT or STEM OPT, your F-1 status and work permission are extended until April 1 of the fiscal year the H-1B is for, or until the H-1B start date if that comes first. It ends if the petition is denied, rejected, revoked or withdrawn.",
  },
  {
    q: "Did the 2026 rule change shorten these deadlines?",
    a: `A rule published July 17, 2026 would have cut the filing window after your program ends and the time after OPT to 30 days. On November 16, 2026 a federal court in Massachusetts vacated it, and USCIS says it's following the earlier rules, so the ${R.fileAfter}-day deadlines on this page apply. We check this page when that changes.`,
  },
];

const tabs = [
  { id: "calculator", label: "Calculator" },
  { id: "deadlines", label: "Deadlines" },
  { id: "stem", label: "STEM OPT" },
  { id: "faq", label: "Questions" },
];

const DEADLINES = [
  { when: "Apply for OPT", rule: `From ${R.fileBefore} days before your program end date to ${R.fileAfter} days after, and within ${R.dsoDays} days of your DSO's recommendation.` },
  { when: "OPT start date", rule: `Any day after your program ends, up to ${R.startWithin} days after. Work starts on that date or the approval date, whichever is later.` },
  { when: "Length of OPT", rule: `${R.months} months, finished within ${R.finishWithinMonths} months of your program end date. Pre-completion OPT is subtracted.` },
  { when: "Days without a job", rule: `${R.unemployment} in all on OPT, ${R.stemUnemployment} in all with STEM OPT.` },
  { when: "Apply for STEM OPT", rule: `Up to ${R.stemFileBefore} days before OPT ends, before it ends, and within ${R.stemDsoDays} days of your DSO's recommendation.` },
  { when: "While STEM OPT is pending", rule: `Keep working for the same employer for up to ${R.stemPendingDays} days after your OPT end date.` },
  { when: "After OPT or STEM OPT", rule: `${R.departDays} days to leave, change status, transfer or start a new program.` },
];

export default function OptDateCalculatorPage() {
  const stats: Stat[] = [
    { label: "Apply for OPT", value: `${R.fileBefore} + ${R.fileAfter} days`, note: "Before and after your program end date", href: "#deadlines" },
    { label: "Days without a job", value: String(R.unemployment), note: `${R.stemUnemployment} with STEM OPT` },
    { label: "STEM OPT extension", value: `${R.stemMonths} months`, note: `${R.stemPendingDays}-day work extension while pending`, href: "#stem" },
    { label: "Rules checked", value: checked.replace(/, \d{4}$/, ""), note: "Against 8 CFR 214.2(f) and USCIS" },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: "OPT date calculator", description, path, speakable: ["#short-answer"], dateModified: OPT_CHECKED }),
          faqSchema(questions),
          breadcrumbSchema([{ name: "OPT date calculator", path }]),
        ]}
      />
      <ToolHero
        title="OPT and STEM OPT dates"
        description="Enter your program end date and see when to apply for OPT, when it ends, how many days you can go without a job and every STEM OPT deadline."
        meta={<p>Rules from 8 CFR 214.2(f) and USCIS · Checked {checked}</p>}
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">When to apply</p>
            <dl className="mt-4 grid gap-4">
              <div>
                <dt className="text-small text-slate">Post-completion OPT</dt>
                <dd className="mt-1 text-title text-midnight">
                  {R.fileBefore} days before to {R.fileAfter} days after your program end date
                </dd>
                <dd className="text-small text-slate">
                  Within {R.dsoDays} days of your DSO&apos;s recommendation, for {R.months} months
                </dd>
              </div>
              <div className="border-t border-border pt-4">
                <dt className="text-small text-slate">STEM OPT extension</dt>
                <dd className="mt-1 text-title text-midnight">Up to {R.stemFileBefore} days before your OPT ends</dd>
                <dd className="text-small text-slate">
                  Within {R.stemDsoDays} days of your DSO&apos;s recommendation, for {R.stemMonths} more months
                </dd>
              </div>
            </dl>
          </div>
        }
      >
        <Stats items={stats} />
      </ToolHero>
      <SectionTabs label="OPT date calculator sections" items={tabs} />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 id="calculator" className={heading}>Find your OPT dates</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Your dates update as you type. Add a start date to see exactly when your OPT ends.
            </p>
            <div className="mt-6">
              <OptDateCalculator />
            </div>

            <h2 id="deadlines" className={`mt-14 ${heading}`}>OPT deadlines at a glance</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Each one counts from your program end date or your OPT dates, never from when you graduate on paper.
            </p>
            <dl className={`mt-6 ${rows}`}>
              {DEADLINES.map((d) => (
                <div key={d.when} className={`grid gap-1 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 ${rowPad}`}>
                  <dt className="text-body font-semibold text-midnight">{d.when}</dt>
                  <dd className="text-body text-slate">{d.rule}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 max-w-2xl text-small text-slate">
              A July 17, 2026 rule would have shortened the {R.fileAfter}-day deadlines to 30 days. A federal court vacated it on November
              16, 2026, and USCIS says it&apos;s using the earlier rules shown here.
            </p>

            <h2 id="stem" className={`mt-14 ${heading}`}>What the STEM OPT extension needs</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                {
                  title: "A STEM degree",
                  body: "Your degree is on the government's STEM Designated Degree Program List. It can be the degree your OPT is based on or an earlier U.S. degree.",
                },
                {
                  title: "An E-Verify employer",
                  body: "Your employer is enrolled in E-Verify and gives you paid work of at least 20 hours a week related to your degree.",
                },
                {
                  title: "A training plan",
                  body: "You and your employer fill in Form I-983 before your DSO recommends the extension, then a self-evaluation at 12 months and at the end.",
                  link: { href: "/forms/i-983", label: "About Form I-983" },
                },
                {
                  title: "Reports every 6 months",
                  body: "Confirm your details with your DSO every 6 months, and report a new address, employer or loss of a job within 10 days.",
                },
              ].map((t) => (
                <li key={t.title} className={panel}>
                  <h3 className="text-title text-midnight">{t.title}</h3>
                  <p className="mt-2 text-body text-slate">{t.body}</p>
                  {"link" in t && t.link && (
                    <Link href={t.link.href} className="link-draw mt-2 inline-flex min-h-11 items-center gap-1.5 rounded text-small font-semibold text-blue">
                      {t.link.label}
                      <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <Link
              href="/blog/stem-opt-extension-2026"
              className="link-draw mt-6 inline-flex min-h-11 items-center gap-1.5 rounded font-semibold text-blue"
            >
              How to apply for the STEM OPT extension
              <ArrowRight aria-hidden className="size-4" />
            </Link>

            <h2 id="faq" className={`mt-14 ${heading}`}>Common questions</h2>
            <Questions className="mt-6" items={questions} />

            <SourceNote className="mt-14" sources={SOURCES} />
            <p className="mt-4 flex items-start gap-2 text-small text-slate">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              General information, not legal advice. Your DSO confirms your program end date and OPT recommendation; ask them before you
              pick dates.
            </p>
          </div>

          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard
                title="Filed for OPT?"
                text="Save your Form I-765 receipt number and we check its status with USCIS about once a day."
              />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
