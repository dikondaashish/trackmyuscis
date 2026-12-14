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
  {
    title: "Answer plain questions",
    text: "Choose your category, then answer one short screen at a time. We fill in what we can from documents you saved, like your passport, I-94 and I-20, and you check each answer.",
  },
  {
    title: "Check your answers",
    text: "Every answer is listed next to the form item it fills, so you can see exactly what goes where and change anything before you download.",
  },
  {
    title: "Download, sign and mail",
    text: "Get the official 7-page Form I-765 with your answers typed in, and a list of what to send for your category. Sign it by hand and mail it, or use the answers sheet to file online.",
  },
];

const privacy = [
  "Your answers are saved behind your Documents passcode, the same lock that protects your saved documents.",
  "Your Social Security number is typed only on the download screen and goes into that one file. We never save it.",
  "Saved answers are deleted 90 days after you last change them, or whenever you choose \"Delete my answers\".",
  "We never send anything to USCIS. You decide what to file, and you sign it yourself.",
];

const questions = [
  {
    q: "Is the Form I-765 form fill free?",
    a: `Yes. Filling in the form is free with a free TrackMyUSCIS account, which saves your answers between visits. USCIS's own filing fee is separate: ${fee("filed on paper")} on paper or ${fee("filed online")} online for most applicants, and ${fee("with a pending form i-485")} for a (c)(9) work permit when your Form I-485 was filed with a fee on or after April 1, 2024. Check your category on the USCIS Fee Schedule before you pay.`,
  },
  {
    q: "Does TrackMyUSCIS file Form I-765 for me?",
    a: "No. We type your answers into the official form. You print it, sign it by hand and mail it to USCIS yourself, or file online with your own USCIS account.",
  },
  {
    q: "Can I file Form I-765 online instead?",
    a: `USCIS lets some categories, including OPT and STEM OPT, file Form I-765 online through a USCIS online account, for ${fee("filed online")} instead of ${fee("filed on paper")} on paper. Download the answers sheet: it lists every answer by form item, so you can copy them in as you go.`,
  },
  {
    q: "Which edition of Form I-765 do you fill in?",
    a: `The edition dated ${I765_EDITION}, the one USCIS accepts now. The edition date is printed at the bottom of every page, and USCIS rejects forms on an edition it no longer accepts.`,
  },
  {
    q: "Which categories can I fill in?",
    a: "Four for now: (c)(3)(B) post-completion OPT, (c)(3)(C) STEM OPT extension, (c)(9) work permit with a pending green card application, and (c)(26) H-4 spouse of an H-1B worker. If your category is different, or you aren't sure which one is yours, ask your school's international student office (for OPT) or an immigration lawyer.",
  },
  {
    q: "Is this legal advice?",
    a: "No. The form fill types your own answers into the official form and shows USCIS's own instructions. Only a licensed attorney or a DOJ-accredited representative can give immigration legal advice.",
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
        description={"Answer plain questions and download the official USCIS Form I-765 with your answers typed in, ready to sign and mail. For OPT, STEM OPT, a pending green card application and H\u20114 spouses."}
        meta={<p>Edition {I765_EDITION} · Updated {longDate(tool.updated)}</p>}
        aside={
          <div className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">What you get</p>
            <ul className="mt-4 grid gap-3">
              {[
                "The official Form I-765, filled in and ready to sign",
                "An answers sheet for filing online",
                "What to send and the fee for your category",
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
            <p className="mt-3 text-small text-slate">Free. You&apos;ll sign in or create a free account so your answers are saved.</p>
          </div>
        }
      >
        <Stats
          items={[
            { label: "Price", value: "Free", note: "USCIS's filing fee is separate" },
            { label: "Categories", value: String(CATEGORIES.length), note: "OPT, STEM OPT, (c)(9), (c)(26)", href: "#who" },
            { label: "Form edition", value: I765_EDITION, note: "The edition USCIS accepts" },
            { label: "Social Security number", value: "Never saved", note: "Typed only when you download", href: "#privacy" },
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
            <p className="mt-3 max-w-2xl text-body text-slate">
              We fill in Form I-765 for four eligibility categories. You choose yours on the first screen; we never pick it for you.
            </p>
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
              Another category, or not sure which is yours? Read the{" "}
              <Link href="/forms/i-765" className="font-medium text-blue underline underline-offset-2">
                Form I-765 guide
              </Link>{" "}
              for the fee and documents, and ask your school&apos;s international student office or{" "}
              <Link href="/lawyers" className="font-medium text-blue underline underline-offset-2">
                an immigration lawyer
              </Link>
              .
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

            <IconHeading id="privacy" icon={LockKeyhole} className="mt-14">Your answers stay yours</IconHeading>
            <ul className={`mt-6 ${panel} grid gap-4`}>
              {privacy.map((t) => (
                <li key={t} className="flex gap-3 text-body text-midnight">
                  <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-teal" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-2xl text-small text-slate">
              We fill in the form from your answers. We don&apos;t give legal advice and we don&apos;t file anything for you. The blank form is free on
              uscis.gov. Read our{" "}
              <Link href="/privacy" className="font-medium text-blue underline underline-offset-2">
                Privacy Policy
              </Link>{" "}
              for the details.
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
              <TrackCard title="Filed your I-765?" text="Enter your receipt number to see which office has it, then save it to follow its status." />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
