import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleHelp, FileCheck2, ListChecks, LockKeyhole, ShieldCheck, Users } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { TrackCard } from "@/components/TrackCard";
import { IconHeading } from "@/components/ui/IconHeading";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero } from "@/components/ui/ToolHero";
import { USCIS_FEE_SCHEDULE } from "@/lib/content";
import { FORM_FACTS } from "@/lib/form-facts";
import { CATEGORIES, CATEGORY_INFO, I765_EDITION, categoryCode } from "@/lib/form-fill/i765";
import { PUBLIC_TOOLS } from "@/lib/public-tools";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, toolAppSchema, webPageSchema } from "@/lib/seo";
import { btnPrimary, card, container, panel, section, textLink } from "@/lib/ui";

const tool = PUBLIC_TOOLS.formFill;
/** Where the form fill itself lives. Signed-out visitors are sent to sign in (or sign up) and come back here. */
const START = "/dashboard/form-fill/i-765";
const facts = FORM_FACTS["i-765"];
const fee = (label: string) => facts.fees.find((f) => f.label.toLowerCase().startsWith(label))?.amount ?? "";

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const steps = [
  { title: "Answer plain questions", text: "One short screen at a time. Some answers fill in from your saved documents." },
  { title: "Check your answers", text: "See each answer next to the form item it fills." },
  { title: "Download and sign", text: "Print, sign and mail. Or copy the answers to file online." },
];

const privacy = ["Locked with your Documents passcode", "Your Social Security number is never saved", "Deleted after 90 days, or whenever you choose", "We never send anything to USCIS"];

const questions = [
  {
    q: "Is the Form I-765 form fill free?",
    a: `Yes, with a free account. USCIS's filing fee is separate: ${fee("filed on paper")} on paper or ${fee("filed online")} online for most people, and ${fee("with a pending form i-485")} for (c)(9) if you paid for your I-485 on or after April 1, 2024.`,
  },
  {
    q: "Does TrackMyUSCIS file Form I-765 for me?",
    a: "No. We fill in the official form. You sign it and mail it, or file online yourself.",
  },
  {
    q: "Can I file Form I-765 online instead?",
    a: `Yes, for some categories, including OPT and STEM OPT, for ${fee("filed online")} instead of ${fee("filed on paper")}. Copy your answers from the answers sheet.`,
  },
  {
    q: "Which edition of Form I-765 do you fill in?",
    a: `The ${I765_EDITION} edition, the one USCIS accepts now.`,
  },
  {
    q: "Which categories can I fill in?",
    a: "(c)(3)(B) OPT, (c)(3)(C) STEM OPT, (c)(9) pending green card and (c)(26) H-4 spouse. Not sure which is yours? Ask your school or an immigration lawyer.",
  },
  {
    q: "Is this legal advice?",
    a: "No. Only a licensed attorney or a DOJ-accredited representative can give immigration legal advice.",
  },
];

export default function I765FillPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: tool.name, description: tool.description, path: tool.path, dateModified: tool.updated }),
          toolAppSchema({
            name: "TrackMyUSCIS Form I-765 form fill",
            path: tool.path,
            description: tool.description,
            features: [
              `Fills in the official USCIS Form I-765, edition ${I765_EDITION}, from plain questions`,
              "Categories (c)(3)(B) OPT, (c)(3)(C) STEM OPT, (c)(9) pending green card and (c)(26) H-4 spouse",
              "Answers filled in from saved passport, I-94, I-20 and work permit",
              "An answers sheet by form item for filing online",
              "A list of what to send for each category",
            ],
          }),
          faqSchema(questions),
          breadcrumbSchema([
            { name: "Forms", path: "/forms" },
            { name: "Form I-765", path: "/forms/i-765" },
            { name: "Fill in online", path: tool.path },
          ]),
        ]}
      />
      <ToolHero
        back={{ href: "/forms/i-765", label: "Form I-765" }}
        title={tool.name}
        description={"Answer plain questions. Get the official form filled in, ready to sign. For OPT, STEM OPT, (c)(9) and H\u20114 spouses."}
        meta={<p>Edition {I765_EDITION} · Updated {longDate(tool.updated)}</p>}
        aside={
          <div className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">What you get</p>
            <ul className="mt-4 grid gap-3">
              {[
                "The official form, filled in",
                "An answers sheet for filing online",
                "What to send, and the fee",
              ].map((t) => (
                <li key={t} className="flex gap-3 text-body text-midnight">
                  <FileCheck2 aria-hidden className="mt-0.5 size-5 shrink-0 text-teal" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href={START} className={`${btnPrimary} mt-6 w-full`}>
              Fill in Form I-765
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <p className="mt-3 text-small text-slate">Free. Sign in to save your answers.</p>
          </div>
        }
      >
        <Stats
          items={[
            { label: "Price", value: "Free", note: "USCIS fee is separate" },
            { label: "Categories", value: String(CATEGORIES.length), note: "OPT, STEM OPT, (c)(9), (c)(26)", href: "#who" },
            { label: "Form edition", value: I765_EDITION, note: "Accepted by USCIS" },
            { label: "Social Security number", value: "Never saved", href: "#privacy" },
          ]}
        />
      </ToolHero>
      <SectionTabs
        label="Form I-765 form fill sections"
        items={[
          { id: "who", label: "Who it's for" },
          { id: "how", label: "How it works" },
          { id: "privacy", label: "Your answers" },
          { id: "faq", label: "Questions" },
        ]}
      />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <IconHeading id="who" icon={Users}>Who it&apos;s for</IconHeading>
            <p className="mt-3 max-w-2xl text-body text-slate">Pick yours on the first screen.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {CATEGORIES.map((c) => (
                <div key={c} className={panel}>
                  <p className="text-small font-semibold text-blue tabular-nums">{categoryCode(c)}</p>
                  <h3 className="mt-1 text-title text-midnight">{CATEGORY_INFO[c].label}</h3>
                  <p className="mt-2 text-small text-slate">{CATEGORY_INFO[c].hint}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 max-w-2xl text-small text-slate">
              Not sure which?{" "}
              <Link href="/lawyers" className="font-medium text-blue underline underline-offset-2">
                Ask a lawyer
              </Link>
            </p>
            <p className="mt-2 max-w-2xl text-small text-slate">
              STEM OPT? Your Form I-983 comes first.{" "}
              <Link href={PUBLIC_TOOLS.i983Fill.path} className="font-medium text-blue underline underline-offset-2">
                Fill it in here
              </Link>
            </p>

            <IconHeading id="how" icon={ListChecks} className="mt-14">How it works</IconHeading>
            <ol className="stagger mt-6 grid gap-4 md:grid-cols-3">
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

            <IconHeading id="privacy" icon={LockKeyhole} className="mt-14">Your answers stay private</IconHeading>
            <ul className={`mt-6 ${panel} grid gap-4`}>
              {privacy.map((t) => (
                <li key={t} className="flex gap-3 text-body text-midnight">
                  <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-teal" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-2xl text-small text-slate">
              We fill in the form. We don&apos;t give legal advice or file anything.{" "}
              <Link href="/privacy" className="font-medium text-blue underline underline-offset-2">
                Privacy Policy
              </Link>
            </p>

            <IconHeading id="faq" icon={CircleHelp} className="mt-14">Common questions</IconHeading>
            <Questions className="mt-6" items={questions} />

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href={START} className={btnPrimary}>
                Fill in Form I-765
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link href="/forms/i-765" className={textLink}>
                Form I-765 fee and documents
              </Link>
            </div>

            <SourceNote
              className="mt-14"
              sources={[
                { label: "USCIS: Form I-765, Application for Employment Authorization", href: "https://www.uscis.gov/i-765" },
                { label: "USCIS: Fee Schedule (Form G-1055)", href: USCIS_FEE_SCHEDULE },
                ...(facts.documents?.source ? [facts.documents.source] : []),
              ]}
            />
          </div>

          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard title="Filed your I-765?" text="Enter your receipt number to track it." />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
