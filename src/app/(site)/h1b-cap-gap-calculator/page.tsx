import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { CapGapCalculator } from "@/components/tools/CapGapCalculator";
import { h1bCapGapOpt } from "@/lib/blog/posts/h1b-cap-gap-opt";
import { PUBLIC_TOOLS, TOOLS_CHECKED } from "@/lib/public-tools";
import { pageMetadata } from "@/lib/seo";

const tool = PUBLIC_TOOLS.capGap;

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const questions = [
  {
    q: "What is the H-1B cap-gap?",
    a: "If you're on OPT or STEM OPT and an employer files an H-1B cap petition for you asking for a change of status, your F-1 status and work permission are extended automatically while it's pending and, once approved, until the H-1B starts. That fills the gap between OPT ending and the usual October 1 start date.",
  },
  {
    q: "When does the cap-gap end?",
    a: "On the H-1B start date on the approval, or April 1 of the fiscal year the H-1B is for, whichever comes first. For most people that's October 1. It ends sooner if the petition is denied, withdrawn, revoked or rejected.",
  },
  {
    q: "Can I keep working during the cap-gap?",
    a: "Yes, if the petition was filed while your OPT or STEM OPT was still valid. If it was filed in the 60 days after your OPT ended, your F-1 status is extended but you can't work until the H-1B starts.",
  },
  {
    q: "Do I need to apply for the cap-gap?",
    a: "No. It's automatic once a qualifying petition is filed. Your school's DSO gives you an updated Form I-20 as proof of the extension.",
  },
  {
    q: "Can I travel during the cap-gap?",
    a: "Not while the petition is pending: leaving the U.S. abandons the change of status. After approval you can generally travel and return in F-1 status before the H-1B start date.",
  },
];

export default function CapGapCalculatorPage() {
  return (
    <ToolPage
      path={tool.path}
      name={tool.name}
      description={tool.description}
      lead="Enter your OPT end date and your H-1B start date to see whether the cap-gap lets you keep working after OPT, and until when."
      checked={TOOLS_CHECKED}
      basis="Rules from USCIS's cap-gap page"
      short={{
        label: "How long the cap-gap lasts",
        items: [
          { term: "Until", value: "Your H-1B start date, usually October 1", note: "Or April 1 of that fiscal year, if that's earlier" },
          {
            term: "Keep working if",
            value: "The petition was filed while your OPT was valid",
            note: "Filed in the 60 days after OPT: stay, but no work",
          },
        ],
      }}
      stats={[
        { label: "Usual H-1B start", value: "Oct 1", note: "The first day of the fiscal year" },
        { label: "Filing opens", value: "Apr 1", note: "For selected registrations" },
        { label: "After OPT ends", value: "60 days", note: "To file and keep your status" },
        { label: "Form to file", value: "None", note: "It's automatic; ask your DSO for an I-20" },
      ]}
      tool={{
        heading: "Check your cap-gap dates",
        lead: "Your answer updates as you type. Leave the filing date empty if the petition isn't filed yet.",
        node: <CapGapCalculator />,
      }}
      rules={{
        heading: "Cap-gap rules at a glance",
        items: [
          {
            when: "Who qualifies",
            rule: "F-1 students on OPT or STEM OPT whose employer files a cap-subject H-1B petition, based on a selected registration, asking for a change of status.",
          },
          { when: "Filed while OPT is valid", rule: "Your F-1 status and work permission continue until the H-1B starts." },
          { when: "Filed in the 60 days after OPT", rule: "Your F-1 status continues, but you can't work until the H-1B starts." },
          {
            when: "Ends",
            rule: "On the H-1B start date or April 1 of that fiscal year, whichever is earlier, or when the petition is denied, withdrawn, revoked or rejected.",
          },
          {
            when: "If it's denied",
            rule: "You have 60 days from the notice to leave or change status, unless the reason was a status violation or fraud.",
          },
          {
            when: "Doesn't apply to",
            rule: "Cap-exempt petitions (such as many universities) and petitions for consular processing abroad.",
          },
        ],
      }}
      questions={questions}
      sources={h1bCapGapOpt.sources}
      disclaimer="General information, not legal advice. Your DSO confirms the cap-gap extension on your I-20; check with them and your employer's lawyer."
      track={{
        title: "H-1B petition filed?",
        text: "Save its receipt number and we check the status with USCIS about once a day, so a denial or RFE never sits unseen.",
      }}
    />
  );
}
