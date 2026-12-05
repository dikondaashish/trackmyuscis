import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { StemCheck } from "@/components/tools/StemCheck";
import { stemDegreeEligibleCipCode } from "@/lib/blog/posts/stem-degree-eligible-cip-code";
import { PUBLIC_TOOLS } from "@/lib/public-tools";
import { longDate, pageMetadata } from "@/lib/seo";
import { STEM_CIPS, STEM_LIST_CHECKED, STEM_LIST_UPDATED } from "@/lib/stem-cip";

const tool = PUBLIC_TOOLS.stem;

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const questions = [
  {
    q: "How do I know if my degree is STEM?",
    a: "Find the CIP code on your Form I-20, next to your major. If that code is on the DHS STEM Designated Degree Program List, the degree qualifies for the STEM OPT extension. The code counts, not the degree's name.",
  },
  {
    q: "Which fields are always STEM?",
    a: "Every code in Engineering (14), Biological and Biomedical Sciences (26), Mathematics and Statistics (27) and Physical Sciences (40), including codes added to those series later.",
  },
  {
    q: "Is computer science on the STEM list?",
    a: "Yes. Computer Science (11.0701) is on the list, along with many other computer and information sciences codes.",
  },
  {
    q: "Can an earlier degree qualify me for STEM OPT?",
    a: "Yes. The STEM degree can be the one your OPT is based on or an earlier U.S. degree from an accredited school, if you apply within 10 years of finishing it.",
  },
  {
    q: "When was the STEM list last updated?",
    a: `The DHS list says it was last updated on ${longDate(STEM_LIST_UPDATED)}. DHS publishes changes in the Federal Register.`,
  },
];

export default function StemCipCheckerPage() {
  return (
    <ToolPage
      path={tool.path}
      name={tool.name}
      description={tool.description}
      lead="Enter the CIP code from your Form I-20, or search by field, to see whether your degree is on the DHS STEM list for the 24-month STEM OPT extension."
      checked={STEM_LIST_CHECKED}
      basis={`DHS STEM Designated Degree Program List, updated ${longDate(STEM_LIST_UPDATED)}`}
      short={{
        label: "What makes a degree STEM",
        items: [
          { term: "The test", value: "Its CIP code is on the DHS STEM list", note: "The code on your I-20, not the degree's name" },
          { term: "Always STEM", value: "Engineering, biology, math, physical sciences", note: "CIP series 14, 26, 27 and 40" },
        ],
      }}
      stats={[
        { label: "Codes on the list", value: String(STEM_CIPS.length), note: "Plus every 14, 26, 27, 40 code" },
        { label: "List updated", value: longDate(STEM_LIST_UPDATED).replace(/ \d+,/, ""), note: "By DHS" },
        { label: "STEM OPT", value: "24 months", note: "On top of 12 months of OPT" },
        { label: "Where to look", value: "Form I-20", note: "Next to your major" },
      ]}
      tool={{
        heading: "Check your CIP code",
        lead: "Type the six digits with or without the dot, or search the list by field name.",
        node: <StemCheck />,
      }}
      rules={{
        heading: "STEM OPT eligibility at a glance",
        items: [
          {
            when: "STEM degree",
            rule: "A bachelor's, master's or doctorate whose CIP code is on the DHS STEM Designated Degree Program List.",
          },
          {
            when: "Earlier degree",
            rule: "Can qualify you if it's a U.S. STEM degree from an accredited school and you apply within 10 years of finishing it.",
          },
          { when: "Employer", rule: "Enrolled in E-Verify, with a Form I-983 training plan, at least 20 hours a week." },
          { when: "Apply", rule: "Up to 90 days before your OPT ends and before it ends, within 60 days of your DSO's recommendation." },
        ],
      }}
      questions={questions}
      sources={stemDegreeEligibleCipCode.sources}
      disclaimer="General information, not legal advice. Your DSO recommends the STEM extension; confirm your CIP code with them."
      track={{
        title: "Filed for STEM OPT?",
        text: "Save your Form I-765 receipt number and we check its status with USCIS about once a day.",
      }}
    />
  );
}
