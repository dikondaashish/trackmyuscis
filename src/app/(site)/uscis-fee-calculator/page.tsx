import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { FeeCalculator, type FeeForm } from "@/components/tools/FeeCalculator";
import { FORMS } from "@/lib/content";
import { FEE_SCHEDULE_EDITION, FORM_FACTS, FORM_FACTS_CHECKED, feeSentence } from "@/lib/form-facts";
import { PUBLIC_TOOLS } from "@/lib/public-tools";
import { pageMetadata } from "@/lib/seo";

const tool = PUBLIC_TOOLS.fees;

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const forms: FeeForm[] = FORMS.flatMap((f) => {
  const facts = FORM_FACTS[f.slug];
  return facts ? [{ slug: f.slug, form: f.form, label: f.label, fees: facts.fees, note: facts.feeNote }] : [];
});

const SOURCES = [
  { label: `USCIS: Fee Schedule (Form G-1055), edition ${FEE_SCHEDULE_EDITION}`, href: "https://www.uscis.gov/g-1055" },
  { label: "USCIS: Filing fees", href: "https://www.uscis.gov/forms/filing-fees" },
];

const questions = [
  {
    q: "How much does it cost to file for a green card?",
    a: `Form I-485 is ${feeSentence("i-485")}. A family green card usually also needs Form I-130 (${feeSentence("i-130")}). Each form is paid separately.`,
  },
  {
    q: "Is it cheaper to file online?",
    a: "Usually, yes. For most forms that can be filed online, the online fee is $50 lower than the paper fee.",
  },
  {
    q: "How much is Form N-400 for citizenship?",
    a: `${feeSentence("n-400")}. A reduced fee is available on paper for household income at or below 400% of the Federal Poverty Guidelines.`,
  },
  {
    q: "Where do these fees come from?",
    a: `From the USCIS Fee Schedule (Form G-1055), edition ${FEE_SCHEDULE_EDITION}. Fees change, so check the form's page before you pay.`,
  },
];

export default function UscisFeeCalculatorPage() {
  return (
    <ToolPage
      path={tool.path}
      name={tool.name}
      description={tool.description}
      lead="Pick the forms you're filing and how you'll file each one to see the total USCIS filing fee."
      checked={FORM_FACTS_CHECKED}
      basis={`From the USCIS Fee Schedule, edition ${FEE_SCHEDULE_EDITION}`}
      short={{
        label: "Common fees",
        items: [
          { term: "Green card (I-485)", value: feeSentence("i-485") ?? "See the Fee Schedule" },
          { term: "Citizenship (N-400)", value: feeSentence("n-400") ?? "See the Fee Schedule" },
        ],
      }}
      stats={[
        { label: "Forms covered", value: String(forms.length), note: "The most common ones" },
        { label: "Filing online", value: "Usually $50 less", note: "Where it's allowed" },
        { label: "Fee Schedule", value: FEE_SCHEDULE_EDITION, note: "Form G-1055 edition" },
        { label: "Paid", value: "Per form", note: "Each form separately" },
      ]}
      tool={{
        heading: "Add up your fees",
        lead: "Tick each form you're filing, then pick how you'll file it. Some forms add fees on top: tick them if they apply.",
        node: <FeeCalculator forms={forms} edition={FEE_SCHEDULE_EDITION} />,
      }}
      rules={{
        heading: "Paying USCIS fees",
        items: [
          { when: "Each form", rule: "Has its own fee. Pay each one separately, even when you mail them together." },
          { when: "Online or paper", rule: "Many forms cost less online. Some fee options (like a reduced N-400 fee) are paper only." },
          { when: "Added fees", rule: "Some petitions add fees, such as the Asylum Program Fee on Forms I-129 and I-140." },
          {
            when: "No fee",
            rule: "Some applicants pay nothing, such as refugees for certain forms. The Fee Schedule lists each exception.",
          },
        ],
      }}
      questions={questions}
      sources={SOURCES}
      disclaimer="General information, not legal advice. Fees change; check the amount on the form's USCIS page before you pay."
      track={{ title: "Already filed?", text: "Save your receipt number and we check its status with USCIS about once a day." }}
    />
  );
}
