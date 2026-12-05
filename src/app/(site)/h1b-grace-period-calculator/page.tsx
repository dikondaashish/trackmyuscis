import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { GracePeriodCalculator } from "@/components/tools/GracePeriodCalculator";
import { h1bLayoffGracePeriod } from "@/lib/blog/posts/h1b-layoff-60-day-grace-period";
import { PUBLIC_TOOLS, TOOLS_CHECKED } from "@/lib/public-tools";
import { pageMetadata } from "@/lib/seo";

const tool = PUBLIC_TOOLS.grace;

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const questions = [
  {
    q: "How long is the H-1B grace period?",
    a: "Up to 60 consecutive days after your job ends, or until the date on your I-94 if that comes first. It applies to H-1B, L-1, O-1, E and TN workers and their dependents.",
  },
  {
    q: "When does the 60-day clock start?",
    a: "USCIS has said it starts the day after employment ends, which is usually decided by the last day you were paid. Ask your employer for that date in writing.",
  },
  {
    q: "Can I work during the grace period?",
    a: "No, unless you're authorized some other way. Once a new employer properly files an H-1B petition for you, you can start the new job under portability.",
  },
  {
    q: "What do I need to do before the 60 days end?",
    a: "Have a new employer file an H-1B petition, file to change to another status (such as H-4, F-1 or B-2), file for a green card if you're eligible, or leave the United States.",
  },
  {
    q: "Can I get the grace period more than once?",
    a: "Once during each authorized validity period. USCIS has said a new approved petition with a new validity period can make you eligible again.",
  },
];

export default function GracePeriodCalculatorPage() {
  return (
    <ToolPage
      path={tool.path}
      name={tool.name}
      description={tool.description}
      lead="Lost your H-1B, L-1 or O-1 job? Enter the last day of the job to see the last day of your grace period and what has to happen before it."
      checked={TOOLS_CHECKED}
      basis="Rules from 8 CFR 214.1(l)(2) and USCIS"
      short={{
        label: "The grace period",
        items: [
          { term: "How long", value: "Up to 60 days after your job ends", note: "Or until your I-94 date, if that's sooner" },
          { term: "During it", value: "You stay in status but can't work", note: "Your H-4 spouse and children are covered too" },
        ],
      }}
      stats={[
        { label: "Grace period", value: "60 days", note: "Consecutive, from the day after" },
        { label: "Cut short by", value: "Your I-94", note: "Whichever date comes first" },
        { label: "How often", value: "Once", note: "Per approved validity period" },
        { label: "Work during it", value: "No", note: "Until a new petition is filed" },
      ]}
      tool={{
        heading: "Find your last day",
        lead: "Your answer updates as you type. Add your I-94 date if it's within the next two months.",
        node: <GracePeriodCalculator />,
      }}
      rules={{
        heading: "Grace period rules at a glance",
        items: [
          { when: "Who gets it", rule: "Workers in H-1B, H-1B1, L-1, O-1, E-1, E-2, E-3 and TN status, and their dependents." },
          {
            when: "How long",
            rule: "Up to 60 consecutive days, or until the end of the authorized stay on your I-94, whichever is shorter.",
          },
          { when: "Starts", rule: "The day after employment ends, usually the day after your last paid day." },
          { when: "During it", rule: "You're still treated as in status, but you can't work unless otherwise authorized." },
          {
            when: "To stay longer",
            rule: "Before it ends: a new H-1B petition, a change of status, a green card application or a compelling-circumstances work permit.",
          },
        ],
      }}
      questions={questions}
      sources={h1bLayoffGracePeriod.sources}
      disclaimer="General information, not legal advice. Your exact dates depend on your I-94 and your last paid day; an immigration lawyer can confirm them."
      track={{
        title: "New petition filed?",
        text: "Save the new employer's receipt number and we check its status with USCIS about once a day.",
      }}
    />
  );
}
