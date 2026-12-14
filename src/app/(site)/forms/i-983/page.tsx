import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarClock, CircleHelp, FilePen, RefreshCw, Users } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { TrackCard } from "@/components/TrackCard";
import { IconHeading } from "@/components/ui/IconHeading";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero } from "@/components/ui/ToolHero";
import { I983_EDITION } from "@/lib/form-fill/i983";
import { PUBLIC_TOOLS } from "@/lib/public-tools";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { btnPrimary, card, container, panel, rows, rowPad, section, textLink } from "@/lib/ui";

/**
 * Form I-983, the STEM OPT training plan: what it is, who fills in what, when the evaluations are
 * due and what changes need a new plan (docs/i983-plan.md, phase 5). An ICE form, not a USCIS
 * one, so it has its own page instead of /forms/[slug]. Facts from SEVP's Study in the States
 * pages, read 2026-12-14.
 */

const page = PUBLIC_TOOLS.i983;
const fill = PUBLIC_TOOLS.i983Fill;
const START = "/dashboard/form-fill/i-983";

export const metadata: Metadata = pageMetadata({ title: page.seoTitle, description: page.description, path: page.path });

const SEVP = {
  overview: "https://studyinthestates.dhs.gov/students/form-i-983-overview",
  students: "https://studyinthestates.dhs.gov/students/students-and-the-form-i-983",
  employers: "https://studyinthestates.dhs.gov/students/employers-and-the-form-i-983",
  dsos: "https://studyinthestates.dhs.gov/schools/dsos-and-the-form-i-983",
  stem: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/f-1-stem-optional-practical-training-opt-extension",
  pdf: "https://www.ice.gov/doclib/sevis/pdf/i983.pdf",
};

const parts = [
  { part: "Section 1", who: "You", what: "Your details, school, degree and STEM OPT dates." },
  { part: "Section 2", who: "You", what: "You sign." },
  { part: "Sections 3 and 4", who: "Employer", what: "Company, address, EIN, hours and pay. An official signs." },
  { part: "Section 5", who: "Both", what: "The training plan: your role, goals, supervision and how progress is measured." },
  { part: "Section 6", who: "Employer", what: "An official signs the plan." },
  { part: "Page 5", who: "Both", what: "Your 12-month and final evaluations. You write, both sign." },
];

const employerMust = ["Use E-Verify", "Have an EIN", "Give at least 20 hours a week of paid work", "Pay you like similar U.S. workers"];

const timeline = [
  { when: "Before your extension", what: "Give the signed form to your DSO. They can't recommend STEM OPT until they have it. Then file Form I-765." },
  { when: "After 12 months", what: "Write your 12-month evaluation. Due within 10 days after the period ends." },
  { when: "At the end", what: "Write your final evaluation. Due within 10 days after STEM OPT ends, or after you leave the job." },
  { when: "Every 6 months", what: "Confirm your name, address, employer and job with your DSO." },
];

const changes = ["A new EIN", "Lower pay that isn't from fewer hours", "A big drop in hours, or under 20 a week", "New goals, or changes to what your employer promised"];

const questions = [
  {
    q: "Who fills in Form I-983?",
    a: "You and your employer. You do Section 1 and sign Section 2. Your employer does Sections 3, 4 and 6. You write the training plan in Section 5 together.",
  },
  {
    q: "Where does Form I-983 go?",
    a: "To your DSO, before they recommend your STEM OPT extension. Your DSO keeps it in your record, and DHS can ask to see it.",
  },
  {
    q: "When are the I-983 evaluations due?",
    a: "A self-evaluation after your first 12 months and a final one at the end, each within 10 days after its period ends. Your employer signs both.",
  },
  {
    q: "What if I change employers?",
    a: "Give your DSO a final evaluation for the old job within 10 days of leaving it, and a new Form I-983 for the new job. Report the new employer within 10 days.",
  },
  {
    q: "When do I need a new training plan?",
    a: "When something material changes, such as a new EIN, lower pay, fewer hours or new goals. Give the updated form to your DSO as soon as you can.",
  },
  {
    q: "Can Form I-983 be signed electronically?",
    a: "SEVP's pages don't say. Ask your DSO. If they accept them, you and your employer can sign online here.",
  },
  {
    q: "Is there a fee for Form I-983?",
    a: "No. It isn't filed with a fee. The STEM OPT Form I-765 has its own USCIS fee.",
  },
];

export default function I983Page() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: page.name, description: page.description, path: page.path, dateModified: page.updated }),
          faqSchema(questions),
          breadcrumbSchema([
            { name: "Forms", path: "/forms" },
            { name: "Form I-983", path: page.path },
          ]),
        ]}
      />
      <ToolHero
        back={{ href: "/forms", label: "Forms" }}
        title="Form I-983"
        description="The STEM OPT training plan. You and your employer fill it in, sign it and give it to your DSO."
        meta={
          <p>
            ICE form · Edition {I983_EDITION} · Updated {longDate(page.updated!)}
          </p>
        }
        aside={
          <div className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">Fill it in here</p>
            <p className="mt-2 text-title text-midnight">Plain questions in, the official form out.</p>
            <p className="mt-2 text-small text-slate">Your employer can add their part online.</p>
            <Link href={START} className={`${btnPrimary} mt-6 w-full`}>
              Fill in Form I-983
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link href={fill.path} className={`${textLink} mt-3`}>
              How it works
            </Link>
          </div>
        }
      >
        <Stats
          items={[
            { label: "Fee", value: "None" },
            { label: "Goes to", value: "Your DSO", note: "Before your extension" },
            { label: "Evaluations", value: "2", note: "At 12 months and the end", href: "#when" },
            { label: "Form edition", value: I983_EDITION, note: "From ICE" },
          ]}
        />
      </ToolHero>
      <SectionTabs
        label="Form I-983 sections"
        items={[
          { id: "who", label: "Who fills what" },
          { id: "when", label: "When it's due" },
          { id: "changes", label: "Changes" },
          { id: "faq", label: "Questions" },
        ]}
      />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <IconHeading id="who" icon={Users}>
              Who fills what
            </IconHeading>
            <ul className={`mt-6 ${rows}`}>
              {parts.map((p) => (
                <li key={p.part} className={`${rowPad} grid gap-1 py-3.5 sm:grid-cols-[10rem_6rem_1fr] sm:gap-4`}>
                  <span className="text-small font-semibold text-midnight">{p.part}</span>
                  <span className="text-small font-medium text-blue">{p.who}</span>
                  <span className="text-small text-slate">{p.what}</span>
                </li>
              ))}
            </ul>
            <h3 className="mt-8 text-title text-midnight">Your employer must</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {employerMust.map((t) => (
                <li key={t} className={`${panel} py-3 text-small text-midnight`}>
                  {t}
                </li>
              ))}
            </ul>

            <IconHeading id="when" icon={CalendarClock} className="mt-14">
              When it&apos;s due
            </IconHeading>
            <ol className="stagger mt-6 grid gap-4 md:grid-cols-2">
              {timeline.map((t, i) => (
                <li key={t.when} className={panel}>
                  <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-teal text-small font-semibold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-title text-midnight">{t.when}</h3>
                  <p className="mt-2 text-small text-slate">{t.what}</p>
                </li>
              ))}
            </ol>

            <IconHeading id="changes" icon={RefreshCw} className="mt-14">
              When to update it
            </IconHeading>
            <p className="mt-3 max-w-2xl text-body text-slate">Give your DSO an updated, signed form as soon as you can after:</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {changes.map((t) => (
                <li key={t} className={`${panel} py-3 text-small text-midnight`}>
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-2xl text-small text-slate">New employer? A new form for the new job, and a final evaluation for the old one.</p>

            <IconHeading id="faq" icon={CircleHelp} className="mt-14">
              Common questions
            </IconHeading>
            <Questions className="mt-6" items={questions} />

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href={START} className={btnPrimary}>
                <FilePen aria-hidden className="size-4" />
                Fill in Form I-983
              </Link>
              <Link href="/opt-date-calculator" className={textLink}>
                Work out your STEM OPT dates
              </Link>
            </div>
            <p className="mt-6 max-w-2xl text-small text-slate">General information, not legal advice. Your DSO decides what your school accepts.</p>

            <SourceNote
              className="mt-14"
              sources={[
                { label: "SEVP: Form I-983 overview", href: SEVP.overview },
                { label: "SEVP: Students and the Form I-983", href: SEVP.students },
                { label: "SEVP: Employers and the Form I-983", href: SEVP.employers },
                { label: "SEVP: DSOs and the Form I-983", href: SEVP.dsos },
                { label: "SEVIS Help Hub: STEM OPT extension", href: SEVP.stem },
                { label: `ICE: Form I-983 (${I983_EDITION})`, href: SEVP.pdf },
              ]}
            />
          </div>

          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard title="Filed your STEM OPT I-765?" text="Enter your receipt number to track it." />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
