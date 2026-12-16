import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleHelp, FileCheck2, ListChecks, LockKeyhole, ShieldCheck, Split } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { TrackCard } from "@/components/TrackCard";
import { IconHeading } from "@/components/ui/IconHeading";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero } from "@/components/ui/ToolHero";
import { I983_EDITION, I983_STEPS } from "@/lib/form-fill/i983";
import { PUBLIC_TOOLS } from "@/lib/public-tools";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, toolAppSchema, webPageSchema } from "@/lib/seo";
import { btnPrimary, card, container, panel, section, textLink } from "@/lib/ui";

/**
 * The public page for the I-983 form fill (docs/i983-plan.md, phase 5). The form fill itself is
 * in the dashboard; signed-out visitors sign in or sign up and come back to it.
 */

const tool = PUBLIC_TOOLS.i983Fill;
const START = "/dashboard/form-fill/i-983";

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const ways = [
  { title: "Your employer, online", text: "Send your supervisor a link. They fill in Sections 3 to 6 and can sign online, no account needed. They see only your name and their part." },
  { title: "Your employer, on paper", text: "Download the form with your part filled in. Your employer fills in Sections 3 to 6 by hand and signs." },
];

const steps = [
  { title: "Answer plain questions", text: "One short screen at a time. Some answers fill in from your I-20 and work permit." },
  { title: "Your employer adds their part", text: "Sections 3 to 6, with the training plan you agree together. Each box has a hint and an example." },
  { title: "Sign and download", text: "Sign by hand, or online if your DSO accepts it. Give it to your DSO." },
  { title: "Write your evaluations", text: "At 12 months and at the end. We can email you a week before each is due." },
];

const privacy = [
  "Locked with your Documents passcode",
  "Your employer sees only your name and their part",
  "Kept until 90 days after STEM OPT ends, or delete any time",
  "We never send anything to your school or the government",
];

const questions = [
  { q: "Is the Form I-983 form fill free?", a: "Yes, with a free account. Your employer doesn't need one." },
  { q: "Do you send the form to my DSO?", a: "No. We fill in the official form. You and your employer sign it, and you give it to your DSO." },
  { q: "What does my employer see?", a: "Your name, their sections and the training plan. Never your SEVIS ID, work permit number or school details." },
  { q: "Can I fill in my employer's part?", a: "No. SEVP says students can't complete Sections 3 to 6. Your employer does, online with your link or by hand." },
  { q: "Will you write the training plan?", a: "No. Your employer writes it, with you. Each box has a short example." },
  { q: "Can we sign online?", a: "Yes, if your DSO accepts e-signatures. You and your employer type your names, and can draw a signature too. Signing by hand works as well." },
  { q: "Which edition of Form I-983 do you fill in?", a: `ICE's ${I983_EDITION} edition, the current one.` },
  { q: "Is this legal advice?", a: "No. Only a licensed attorney or a DOJ-accredited representative can give immigration legal advice." },
];

export default function I983FillPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: tool.name, description: tool.description, path: tool.path, dateModified: tool.updated }),
          toolAppSchema({
            name: "TrackMyUSCIS Form I-983 form fill",
            path: tool.path,
            description: tool.description,
            features: [
              `Fills in the official ICE Form I-983, edition ${I983_EDITION}, from plain questions`,
              "A hint, an example and a fits-on-the-form count for each training plan box",
              "A link for the employer to complete Sections 3 to 6 without an account",
              "The 12-month and final self-evaluations, with optional email reminders for them and the 6-month reports",
              "Optional online signing for the student and the employer official, with a signature record page",
              "Answers filled in from a saved I-20 and work permit",
            ],
          }),
          faqSchema(questions),
          breadcrumbSchema([
            { name: "Forms", path: "/forms" },
            { name: "Form I-983", path: "/forms/i-983" },
            { name: "Fill in online", path: tool.path },
          ]),
        ]}
      />
      <ToolHero
        back={{ href: "/forms/i-983", label: "Form I-983" }}
        title={tool.name}
        description="Answer plain questions. Invite your employer for their part. Get the official form filled in, ready to sign."
        meta={
          <p>
            Edition {I983_EDITION} · Updated {longDate(tool.updated!)}
          </p>
        }
        aside={
          <div className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">What you get</p>
            <ul className="mt-4 grid gap-3">
              {["The official form, filled in", "Help with each training plan box", "A link for your employer", "Sign by hand or online"].map((t) => (
                <li key={t} className="flex gap-3 text-body text-midnight">
                  <FileCheck2 aria-hidden className="mt-0.5 size-5 shrink-0 text-teal" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href={START} className={`${btnPrimary} mt-6 w-full`}>
              Fill in Form I-983
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <p className="mt-3 text-small text-slate">Free. Sign in to save your answers.</p>
          </div>
        }
      >
        <Stats
          items={[
            { label: "Price", value: "Free" },
            { label: "Screens", value: String(I983_STEPS.length), note: "One short screen at a time", href: "#how" },
            { label: "Form edition", value: I983_EDITION, note: "From ICE" },
            { label: "Employer account", value: "Not needed", href: "#ways" },
          ]}
        />
      </ToolHero>
      <SectionTabs
        label="Form I-983 form fill sections"
        items={[
          { id: "ways", label: "Two ways" },
          { id: "how", label: "How it works" },
          { id: "privacy", label: "Your answers" },
          { id: "faq", label: "Questions" },
        ]}
      />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <IconHeading id="ways" icon={Split}>
              Two ways to do it
            </IconHeading>
            <p className="mt-3 max-w-2xl text-body text-slate">Switch any time.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {ways.map((w) => (
                <div key={w.title} className={panel}>
                  <h3 className="text-title text-midnight">{w.title}</h3>
                  <p className="mt-2 text-small text-slate">{w.text}</p>
                </div>
              ))}
            </div>

            <IconHeading id="how" icon={ListChecks} className="mt-14">
              How it works
            </IconHeading>
            <ol className="stagger mt-6 grid gap-4 md:grid-cols-2">
              {steps.map((s, i) => (
                <li key={s.title} className={panel}>
                  <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-teal text-small font-semibold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-title text-midnight">{s.title}</h3>
                  <p className="mt-2 text-small text-slate">{s.text}</p>
                </li>
              ))}
            </ol>

            <IconHeading id="privacy" icon={LockKeyhole} className="mt-14">
              Your answers stay private
            </IconHeading>
            <ul className={`mt-6 ${panel} grid gap-4`}>
              {privacy.map((t) => (
                <li key={t} className="flex gap-3 text-body text-midnight">
                  <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-teal" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-2xl text-small text-slate">
              We fill in the form. We don&apos;t give legal advice or send anything.{" "}
              <Link href="/privacy" className="font-medium text-blue underline underline-offset-2">
                Privacy Policy
              </Link>
            </p>

            <IconHeading id="faq" icon={CircleHelp} className="mt-14">
              Common questions
            </IconHeading>
            <Questions className="mt-6" items={questions} />

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href={START} className={btnPrimary}>
                Fill in Form I-983
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link href="/forms/i-983" className={textLink}>
                Who fills what, and when it&apos;s due
              </Link>
            </div>

            <SourceNote
              className="mt-14"
              sources={[
                { label: `ICE: Form I-983 (${I983_EDITION})`, href: "https://www.ice.gov/doclib/sevis/pdf/i983.pdf" },
                { label: "SEVP: Form I-983 overview", href: "https://studyinthestates.dhs.gov/students/form-i-983-overview" },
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
