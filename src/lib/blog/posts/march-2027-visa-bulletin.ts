import cover from "@/assets/blog/february-2027-visa-bulletin.jpg";
import { pastMoveHead, pastMoveRows, type OutlookLine } from "@/lib/visa-bulletin-outlook";
import type { BlogPost } from "../types";

const lines: OutlookLine[] = [
  { label: "EB-1 India", category: "EB1", country: "india" },
  { label: "EB-2 India", category: "EB2", country: "india" },
  { label: "EB-3 India", category: "EB3", country: "india" },
  { label: "EB-2 China", category: "EB2", country: "china" },
  { label: "EB-3 Philippines", category: "EB3", country: "philippines" },
  { label: "F4 India", category: "F4", country: "india" },
];

export const marchVisaBulletin2027: BlogPost = {
  slug: "march-2027-visa-bulletin",
  title: "March 2027 Visa Bulletin release status and what moved in past March bulletins",
  seoTitle: "March 2027 Visa Bulletin | Release Status and History",
  description: "Check March 2027 release status and compare four years of February-to-March changes for India, China and the Philippines on both Visa Bulletin charts.",
  topic: "Visa Bulletin",
  bulletin: { month: "March 2027" },
  published: "2026-12-18",
  updated: "2026-12-18",
  author: "team",
  cover: { src: cover, ogSlug: "february-2027-visa-bulletin", alt: "A reader comparing a chart with a calendar" },
  answer: "At our December 18, 2026 check, the State Department listed December 2026 as current and had not published the March 2027 Visa Bulletin. The tables below compare February with March in each year from 2023 through 2026. They show past movement only.",
  takeaways: [
    "For a March change, the starting point is February of the same year. A move since December would span three bulletins.",
    "Choose your category and country first. Compare the same chart across months.",
    "Keep the official State Department bulletin and the USCIS chart selection separate when checking adjustment filing dates.",
  ],
  sections: [
    { id: "release", heading: "When will the March 2027 bulletin come out?", blocks: [
      "We have no confirmed release day. Check the State Department’s upcoming bulletin section. For the months before March, see our [January release update](/blog/january-2027-visa-bulletin) and [February comparison](/blog/february-2027-visa-bulletin).",
      "If you are waiting on EB-2 or EB-3 India, [compare the two categories](/visa-bulletin#india) in the same month. An older cut-off in one category does not establish how long a person will wait.",
    ] },
    ...(["final", "filing"] as const).map(chart => ({
      id: chart,
      heading: chart === "final" ? "Final action dates in the last four March bulletins" : "Dates for filing in the same four months",
      blocks: [
        chart === "final"
          ? "Read across a row to see how the final action cut-off changed from February. A positive move means the printed date advanced. A negative move means it went backward."
          : "Filing dates can move independently. For adjustment of status, check the USCIS chart choice for the month and the type of case before using this table.",
        { kind: "table" as const, caption: chart === "final" ? "Change in final action cut-offs since February" : "Change in filing cut-offs since February",
          head: ["Category", ...pastMoveHead("2027-03")], rows: pastMoveRows(lines, "2027-03", chart),
          note: "None means no movement. No date means at least one month lacked a dated cut-off. Historical changes cannot predict a March 2027 cut-off." },
      ],
    })),
    { id: "example", heading: "How to check your priority date when the bulletin arrives", blocks: [
      "Imagine a published cut-off of May 1 and a priority date of April 30 in the same year. April 30 is earlier and meets that date test. May 1 itself is equal, so it does not. This example uses invented dates.",
      "When March is published, look up the official row and column. For adjustment filing, separately confirm which chart USCIS allows that month. If a table says Current or Unavailable, there is no numeric cut-off to subtract.",
    ] },
  ],
  faq: [
    { q: "Is there an official prediction for March 2027?", a: "The historical changes shown here are comparisons of published bulletins. Only the State Department’s March bulletin can confirm March cut-offs." },
    { q: "Can a filing date move while the final action date stays the same?", a: "Yes. Each chart has a different purpose. Read them separately and verify which chart USCIS designates for adjustment filings." },
    { q: "Does a two-month advance mean my wait drops by two months?", a: "No. The change measures the distance between two cut-off dates. It does not measure time to an individual decision." },
  ],
  sources: [
    { label: "State Department Visa Bulletin and historical archive", href: "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html" },
    { label: "USCIS adjustment filing charts", href: "https://www.uscis.gov/visabulletininfo" },
  ],
  links: [
    { href: "/visa-bulletin#check", label: "Check my priority date" },
    { href: "/visa-bulletin#india", label: "Compare EB-2 and EB-3 India" },
    { href: "/blog/february-2027-visa-bulletin", label: "February 2027 Visa Bulletin" },
  ],
};
