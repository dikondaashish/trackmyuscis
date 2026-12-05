import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { SixYearCalculator } from "@/components/tools/SixYearCalculator";
import { h1bExtension } from "@/lib/blog/posts/h1b-extension-6-year-limit";
import { H1B_RULES } from "@/lib/h1b-dates";
import { PUBLIC_TOOLS, TOOLS_CHECKED } from "@/lib/public-tools";
import { pageMetadata } from "@/lib/seo";

const tool = PUBLIC_TOOLS.sixYears;

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const REG = {
  label: "8 CFR 214.2(h)(13)(iii): limits on H-1B admission",
  href: "https://www.ecfr.gov/current/title-8/section-214.2#p-214.2(h)(13)(iii)",
};

const questions = [
  {
    q: "How long can I stay on H-1B?",
    a: "Six years in total, usually as up to 3 years and an extension of up to 3 more. Time in L-1 status counts toward the same six years.",
  },
  {
    q: "Does time outside the U.S. count toward the six years?",
    a: "No. Time spent outside the U.S. on trips of more than 24 hours can be added back (recaptured). Your employer asks for it in the extension petition, with proof such as passport stamps, I-94 records or tickets, and USCIS can grant all, part or none of it.",
  },
  {
    q: "Can I extend past six years?",
    a: `Yes, in two ways. If PERM or an I-140 was filed for you at least ${H1B_RULES.ac21Days} days before the extension would start, you can extend in steps of up to 1 year. If your I-140 is approved and your priority date isn't current, you can extend in steps of up to 3 years.`,
  },
  {
    q: "What happens after I reach six years?",
    a: "Without a green card case that qualifies, you need to spend a full year living outside the U.S. before you can get a new six years in H-1B or L status.",
  },
  {
    q: "Can I keep working while my extension is pending?",
    a: `If your employer files the extension before your current approval ends, you can keep working for them for up to ${H1B_RULES.pendingWorkDays} days after it ends while USCIS decides.`,
  },
];

export default function SixYearCalculatorPage() {
  return (
    <ToolPage
      path={tool.path}
      name={tool.name}
      description={tool.description}
      lead="Enter your first day in H-1B status to see when your six years end, with time outside the U.S. added back, and whether your green card case lets you go past them."
      checked={TOOLS_CHECKED}
      basis="Rules from 8 CFR 214.2(h)(13) and USCIS"
      short={{
        label: "The H-1B time limit",
        items: [
          { term: "Limit", value: "6 years in H-1B and L-1 together", note: "Trips outside the U.S. can be added back" },
          { term: "Past six years", value: "With PERM or an I-140 filed a year before", note: "Or 3-year steps with an approved I-140" },
        ],
      }}
      stats={[
        { label: "Time limit", value: "6 years", note: "H-1B and L-1 time together" },
        { label: "PERM or I-140", value: "365 days", note: "Before the six years end" },
        { label: "With approved I-140", value: "3-year steps", note: "While the visa isn't available" },
        { label: "Work while pending", value: `${H1B_RULES.pendingWorkDays} days`, note: "Same employer, filed on time" },
      ]}
      tool={{
        heading: "Find your max-out date",
        lead: "Your answer updates as you type. Add days outside the U.S. and any PERM or I-140 date to see your options.",
        node: <SixYearCalculator />,
      }}
      rules={{
        heading: "The six-year rules at a glance",
        items: [
          { when: "The limit", rule: "Six years in H-1B status, counting time in L status too." },
          { when: "Time outside the U.S.", rule: "Trips of more than 24 hours can be recaptured. Your employer requests it, with proof." },
          { when: "1-year extensions", rule: "When PERM or an I-140 was filed at least 365 days before the extension takes effect." },
          {
            when: "3-year extensions",
            rule: "With an approved EB-1, EB-2 or EB-3 petition and no visa available because of the per-country limit.",
          },
          { when: "A new six years", rule: "After living outside the U.S. for the immediate prior year." },
        ],
      }}
      questions={questions}
      sources={[REG, ...h1bExtension.sources]}
      disclaimer="General information, not legal advice. Your employer's immigration lawyer counts your time from your I-94 records and approvals."
      track={{
        title: "Extension filed?",
        text: "Save the I-129 or I-140 receipt number and we check its status with USCIS about once a day.",
      }}
    />
  );
}
