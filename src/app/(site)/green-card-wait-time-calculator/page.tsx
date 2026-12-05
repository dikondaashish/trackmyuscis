import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { GreenCardWait } from "@/components/tools/GreenCardWait";
import { BULLETIN_SOURCES } from "@/components/VisaBulletinTables";
import { PUBLIC_TOOLS } from "@/lib/public-tools";
import { pageMetadata } from "@/lib/seo";
import { cutoffAt, cutoffText, monthName, VB_CHECKED, VB_FIRST, VB_LATEST } from "@/lib/visa-bulletin";

const tool = PUBLIC_TOOLS.wait;

export const metadata: Metadata = pageMetadata({ title: tool.seoTitle, description: tool.description, path: tool.path });

const latest = monthName(VB_LATEST);
const since = VB_FIRST.slice(0, 4);

const questions = [
  {
    q: "How long is the green card wait?",
    a: "It depends on your category and country. Immediate relatives of U.S. citizens don't wait in line. In the preference categories, you wait until your priority date is earlier than the cut-off in the Visa Bulletin, which can take months or many years.",
  },
  {
    q: "How is this estimate worked out?",
    a: `From how far your priority date is behind the newest final action date, and how fast that date moved since January ${since} and over the last 2 years. The two speeds give the range.`,
  },
  {
    q: "Can the wait get longer?",
    a: "Yes. Cut-off dates can stand still or move back (retrogress), especially near the end of the fiscal year in September. The estimate only uses past movement.",
  },
  {
    q: "Which chart decides when I can get my green card?",
    a: "The Final Action Dates chart decides when a green card can be approved. USCIS sometimes lets you file your I-485 earlier using the Dates for Filing chart.",
  },
];

export default function GreenCardWaitPage() {
  return (
    <ToolPage
      path={tool.path}
      name={tool.name}
      description={tool.description}
      lead={`Enter your category, country and priority date for a rough wait, based on how fast your line in the Visa Bulletin has moved since ${since}.`}
      checked={VB_CHECKED}
      basis={`From the ${latest} Visa Bulletin and every bulletin since January ${since}`}
      short={{
        label: `In the ${latest} bulletin`,
        items: [
          { term: "EB-2, India", value: cutoffText(cutoffAt("final", "EB2", "india")), note: "Final action date" },
          { term: "EB-3, all other countries", value: cutoffText(cutoffAt("final", "EB3", "row")), note: "Final action date" },
        ],
      }}
      stats={[
        { label: "Newest bulletin", value: latest.split(" ")[0], note: latest.split(" ")[1] },
        { label: "History used", value: `Since ${since}`, note: "Every monthly bulletin" },
        { label: "Chart", value: "Final action", note: "When a green card can be approved" },
        { label: "Result", value: "A range", note: "Not a promise" },
      ]}
      tool={{
        heading: "Estimate your wait",
        lead: "Pick your category and country, then enter the priority date on your I-797 approval notice.",
        node: <GreenCardWait />,
      }}
      rules={{
        heading: "How the wait works",
        items: [
          {
            when: "Priority date",
            rule: "Your place in line: usually the date PERM was filed, or the I-140 or I-130 if there was no PERM.",
          },
          { when: "Current", rule: "Your date is current when it's earlier than the cut-off for your category and country." },
          { when: "Immediate relatives", rule: "Spouses, unmarried children under 21 and parents of U.S. citizens don't wait in line." },
          {
            when: "Country limits",
            rule: "India, China, Mexico and the Philippines often have earlier cut-offs because of per-country limits.",
          },
          { when: "Moving back", rule: "Cut-offs can retrogress when demand is high, so a wait can grow." },
        ],
      }}
      questions={questions}
      sources={BULLETIN_SOURCES}
      disclaimer="An estimate from past Visa Bulletins, not a prediction or legal advice. The State Department sets the dates each month."
      track={{
        title: "Waiting on an I-140 or I-485?",
        text: "Save its receipt number and we check its status with USCIS about once a day.",
      }}
    />
  );
}
