import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { UnemploymentCounter } from "@/components/tools/UnemploymentCounter";
import { optUnemployment90Days } from "@/lib/blog/posts/opt-unemployment-90-days";
import { UNEMPLOYMENT_LIMIT } from "@/lib/more-tools";
import { PUBLIC_TOOLS, TOOLS_CHECKED } from "@/lib/public-tools";
import { pageMetadata } from "@/lib/seo";

const tool = PUBLIC_TOOLS.unemployment;

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const questions = [
  {
    q: "How many days can I be unemployed on OPT?",
    a: `${UNEMPLOYMENT_LIMIT.opt} days in total on post-completion OPT. With the STEM OPT extension, ${UNEMPLOYMENT_LIMIT.stem} days in total across both, including the days you used on regular OPT.`,
  },
  {
    q: "When does the unemployment count start?",
    a: "On your OPT start date, the start date on your work permit (EAD), even if the card arrives later.",
  },
  {
    q: "Do weekends count as unemployment days?",
    a: "Yes. SEVIS counts every day with no employer reported, including weekends and holidays between jobs.",
  },
  {
    q: "What counts as a job on OPT?",
    a: "At least 20 hours a week, related to your major. On STEM OPT the job must be with an E-Verify employer that signed your Form I-983 training plan.",
  },
  {
    q: "How do I stop the count?",
    a: "Report your job to your school's DSO (or in the SEVP portal) as soon as you start. The count only stops once SEVIS has your employer.",
  },
];

export default function OptUnemploymentCalculatorPage() {
  return (
    <ToolPage
      path={tool.path}
      name={tool.name}
      description={tool.description}
      lead="Enter your OPT start date and your jobs to count your unemployment days the way SEVIS does, and see how many are left."
      checked={TOOLS_CHECKED}
      basis="Rules from 8 CFR 214.2(f) and SEVP"
      short={{
        label: "The unemployment limit",
        items: [
          { term: "On OPT", value: `${UNEMPLOYMENT_LIMIT.opt} days in total`, note: "Counted from your OPT start date" },
          { term: "With STEM OPT", value: `${UNEMPLOYMENT_LIMIT.stem} days in total`, note: "Days used on regular OPT carry over" },
        ],
      }}
      stats={[
        { label: "OPT limit", value: `${UNEMPLOYMENT_LIMIT.opt} days`, note: "Post-completion OPT" },
        { label: "With STEM OPT", value: `${UNEMPLOYMENT_LIMIT.stem} days`, note: "Across both periods" },
        { label: "Counting starts", value: "OPT start", note: "The date on your EAD" },
        { label: "Weekends", value: "Count", note: "Every day with no job" },
      ]}
      tool={{
        heading: "Count your days",
        lead: "Add each job with its start and end dates. Leave the end empty if you still work there. Nothing you enter leaves this page.",
        node: <UnemploymentCounter />,
      }}
      rules={{
        heading: "How the days are counted",
        items: [
          { when: "Starts", rule: "On your OPT start date, the date on your EAD." },
          { when: "Counts", rule: "Every day with no employer on record, weekends and holidays included." },
          { when: "Doesn't reset", rule: "Changing jobs doesn't reset the count. With STEM OPT, the days you used on OPT carry over." },
          {
            when: "A job counts when",
            rule: "It's at least 20 hours a week and related to your major (E-Verify and an I-983 for STEM OPT).",
          },
          { when: "Stops when", rule: "Your school has your job in SEVIS. Report it as soon as you start." },
        ],
      }}
      questions={questions}
      sources={optUnemployment90Days.sources}
      disclaimer="General information, not legal advice. Your DSO sees your actual SEVIS count; ask them if you're close to the limit."
      track={{
        title: "Waiting on OPT or STEM OPT?",
        text: "Save your Form I-765 receipt number and we check its status with USCIS about once a day.",
      }}
    />
  );
}
