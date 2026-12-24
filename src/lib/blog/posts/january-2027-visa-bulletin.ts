/**
 * Published early on 2026-11-24, filled in on 2026-12-24.
 * Facts read 2026-12-24 (travel.state.gov in Chrome, because it blocks automated reads):
 * - Visa Bulletin index: December 2026 is current, January 2027 is listed as the upcoming bulletin.
 *   On 2026-12-18 the same place still said "Coming Soon".
 * - Visa Bulletin for January 2027 (Number 22, Volume XI, dated "CA/VO: December 17, 2026"): all four
 *   charts from scripts/visa-bulletin-charts.py, demand "received by December 17th", note B (dates
 *   were advanced, retrogression may be necessary), note C (religious workers to March 19, 2027).
 * - What moved: compared cell by cell with the December 2026 bulletin by the same script.
 * - USCIS filing-charts page (updated 12/23/2026): Dates for Filing for family and employment in January.
 * Still from 2026-11-24: first Wayback Machine captures of the January 2024, 2025 and 2026 bulletins, the
 * December 2025 and January 2026 charts, and USCIS's chart choice for January 2026.
 *
 * The past-January moves are worked out from the bulletin data by src/lib/visa-bulletin-outlook.ts.
 * The sentences around that table were written from its rows. The February post reuses WATCHED_JANUARY_2027.
 *
 * Left to do: add `out: "<today>"` to `bulletin` below. That emails the Visa Bulletin list within the
 * hour of the deploy, with `answer` as the body, so set it only once the page is right.
 */
import cover from "@/assets/blog/january-2027-visa-bulletin.jpg";
import { cutoffAt, moveShort } from "@/lib/visa-bulletin";
import { pastMoveHead, pastMoveRows, type OutlookLine } from "@/lib/visa-bulletin-outlook";
import type { BlogPost } from "../types";
import { BULLETIN_COLS } from "./november-2026-visa-bulletin";

/** The bulletin this page covers. */
const TARGET = "2027-01";

/** The January 2027 charts, exactly as the bulletin prints them. */
export const JANUARY_2027 = {
  employmentFinal: [
    ["EB-1", "C", "01OCT23", "01JUN23", "C", "C"],
    ["EB-2", "01JAN26", "01APR22", "01MAR14", "01JAN26", "01JAN26"],
    ["EB-3", "15AUG24", "22JUN23", "22MAY14", "15AUG24", "15NOV23"],
    ["Other workers", "01JUN22", "01OCT19", "22MAY14", "01JUN22", "01JAN22"],
    ["EB-4", "15DEC22", "15DEC22", "15DEC22", "15DEC22", "15DEC22"],
    ["EB-5 unreserved", "C", "01JUN17", "01MAY24", "C", "C"],
    ["EB-5 set-asides", "C", "C", "C", "C", "C"],
  ],
  employmentFiling: [
    ["EB-1", "C", "01JUL24", "01JUL24", "C", "C"],
    ["EB-2", "15AUG26", "01JAN23", "15JAN15", "15AUG26", "15AUG26"],
    ["EB-3", "01NOV24", "01APR24", "15JAN15", "01NOV24", "01JAN24"],
    ["Other workers", "01SEP22", "01OCT20", "15JAN15", "01SEP22", "01JUN22"],
    ["EB-4", "01JAN25", "01JAN25", "01JAN25", "01JAN25", "01JAN25"],
    ["EB-5 unreserved", "C", "01MAR21", "01MAY25", "C", "C"],
    ["EB-5 set-asides", "C", "C", "C", "C", "C"],
  ],
  familyFinal: [
    ["F1", "22JAN21", "22JAN21", "22JAN21", "22SEP08", "01NOV13"],
    ["F2A", "22DEC26", "22DEC26", "22DEC26", "22JUN26", "22DEC26"],
    ["F2B", "22AUG20", "22AUG20", "22AUG20", "15MAY10", "01OCT13"],
    ["F3", "22OCT15", "22OCT15", "22OCT15", "15JUL02", "01AUG06"],
    ["F4", "22OCT12", "22OCT12", "15FEB07", "22APR01", "15MAY09"],
  ],
  familyFiling: [
    ["F1", "01FEB21", "01FEB21", "01FEB21", "01JUN09", "22APR15"],
    ["F2A", "C", "C", "C", "C", "C"],
    ["F2B", "01SEP20", "01SEP20", "01SEP20", "22JUN11", "01JAN15"],
    ["F3", "01NOV15", "01NOV15", "01NOV15", "15JUL03", "01JAN07"],
    ["F4", "01NOV12", "01NOV12", "15AUG07", "30APR01", "15NOV09"],
  ],
};

/** January 2027 dates (final action, dates for filing) for the categories people search for most. Shared with the February post. */
export const WATCHED_JANUARY_2027 = [
  ["EB-1 India", "01JUN23", "01JUL24"],
  ["EB-1 China", "01OCT23", "01JUL24"],
  ["EB-2 India", "01MAR14", "15JAN15"],
  ["EB-2 China", "01APR22", "01JAN23"],
  ["EB-2 most countries", "01JAN26", "15AUG26"],
  ["EB-3 India", "22MAY14", "15JAN15"],
  ["EB-3 China", "22JUN23", "01APR24"],
  ["EB-3 most countries", "15AUG24", "01NOV24"],
  ["EB-3 Philippines", "15NOV23", "01JAN24"],
  ["F2A most countries", "22DEC26", "C"],
  ["F4 most countries", "22OCT12", "01NOV12"],
  ["F4 India", "15FEB07", "15AUG07"],
  ["F4 Mexico", "22APR01", "30APR01"],
  ["F4 Philippines", "15MAY09", "15NOV09"],
];

/** The lines in WATCHED_JANUARY_2027, as the bulletin's rows and columns. */
const WATCHED: OutlookLine[] = [
  { label: "EB-1 India", category: "EB1", country: "india" },
  { label: "EB-1 China", category: "EB1", country: "china" },
  { label: "EB-2 India", category: "EB2", country: "india" },
  { label: "EB-2 China", category: "EB2", country: "china" },
  { label: "EB-2 most countries", category: "EB2", country: "row" },
  { label: "EB-3 India", category: "EB3", country: "india" },
  { label: "EB-3 China", category: "EB3", country: "china" },
  { label: "EB-3 most countries", category: "EB3", country: "row" },
  { label: "EB-3 Philippines", category: "EB3", country: "philippines" },
  { label: "F2A most countries", category: "F2A", country: "row" },
  { label: "F4 most countries", category: "F4", country: "row" },
  { label: "F4 India", category: "F4", country: "india" },
  { label: "F4 Mexico", category: "F4", country: "mexico" },
  { label: "F4 Philippines", category: "F4", country: "philippines" },
];

/** Each line's move in the last three January bulletins, then in this one. */
const januaryMoves = pastMoveRows(WATCHED, TARGET).map((row, i) => {
  const { category, country } = WATCHED[i];
  return [...row, moveShort(cutoffAt("final", category, country, "2026-12"), cutoffAt("final", category, country, TARGET)) ?? "No date"];
});

const BASE = "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin";

const SRC = {
  january: { label: "U.S. Department of State: Visa Bulletin for January 2027", href: `${BASE}/2027/visa-bulletin-for-january-2027.html` },
  index: { label: "U.S. Department of State: The Visa Bulletin", href: `${BASE}.html` },
  december: { label: "U.S. Department of State: Visa Bulletin for December 2026", href: `${BASE}/2027/visa-bulletin-for-december-2026.html` },
  jan2026: { label: "U.S. Department of State: Visa Bulletin for January 2026", href: `${BASE}/2026/visa-bulletin-for-january-2026.html` },
  dec2025: { label: "U.S. Department of State: Visa Bulletin for December 2025", href: `${BASE}/2026/visa-bulletin-for-december-2025.html` },
  jan2025: { label: "U.S. Department of State: Visa Bulletin for January 2025", href: `${BASE}/2025/visa-bulletin-for-january-2025.html` },
  jan2024: { label: "U.S. Department of State: Visa Bulletin for January 2024", href: `${BASE}/2024/visa-bulletin-for-january-2024.html` },
  charts: {
    label: "USCIS: Adjustment of status filing charts from the Visa Bulletin",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin",
  },
  archive: {
    label: "Internet Archive: first saved copies of the January 2024, 2025 and 2026 bulletins",
    href: `https://web.archive.org/web/*/${BASE}/2026/visa-bulletin-for-january-2026.html`,
  },
};

export const januaryVisaBulletin2027: BlogPost = {
  slug: "january-2027-visa-bulletin",
  title: "January 2027 Visa Bulletin: every date, what moved and which chart to use",
  seoTitle: "January 2027 Visa Bulletin: Dates and What Moved",
  description:
    "The January 2027 Visa Bulletin is out. See every final action and filing date, what moved since December, and the chart USCIS accepts.",
  topic: "Visa Bulletin",
  bulletin: { month: "January 2027" },
  published: "2026-11-24",
  author: "surya",
  updated: "2026-12-24",
  cover: {
    src: cover,
    alt: "A couple by a snowy window study a chart of date blocks on a laptop as a wall calendar page turns",
  },
  answer:
    "The January 2027 Visa Bulletin is out, and most employment-based final action dates moved forward. EB-2 and EB-3 India each moved four months, EB-2 for most countries nine months, and EB-3 China 17 months. In family categories, F2A moved one month and the other final action dates held. USCIS accepts the Dates for Filing chart for all family and employment green card applications filed in January.",
  takeaways: [
    "EB-2 India's final action date is March 1, 2014 and EB-3 India's is May 22, 2014. Both moved four months.",
    "EB-2 for most countries moved nine months to January 1, 2026. EB-3 for most countries moved two months to August 15, 2024.",
    "Biggest final action move: EB-3 China, 17 months to June 22, 2023.",
    "Filing dates for EB-1, EB-2 and EB-3 India and China didn't move.",
    "Family: F2A final action moved one month to December 22, 2026 (June 22, 2026 for Mexico). F1, F2B, F3 and F4 final action dates held.",
    "No date moved back, but the bulletin warns that dates may have to move back in the coming months.",
    "USCIS uses the **Dates for Filing** chart for both family and employment cases in January 2027.",
  ],
  sections: [
    {
      id: "status",
      heading: "Is the January 2027 Visa Bulletin out?",
      blocks: [
        "Yes. The State Department's [Visa Bulletin page](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html) listed January 2027 as the upcoming bulletin when we checked on December 24, 2026. The [bulletin itself](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-january-2027.html) is dated December 17, 2026. Its dates apply from January 1 to January 31, 2027.",
        "Until December 31, the [December 2026 dates](/blog/december-2026-visa-bulletin) still apply.",
      ],
    },
    {
      id: "what-moved",
      heading: "What moved since December",
      blocks: [
        "We compared every cell of the four January charts with December's. These are all the dates that changed. Anything not in these tables is the same as last month.",
        {
          kind: "table",
          caption: "Every employment-based date that changed from December 2026 to January 2027",
          head: ["Category", "Chart", "December 2026", "January 2027", "Change"],
          rows: [
            ["EB-1 China", "Final action", "Aug 1, 2023", "Oct 1, 2023", "+2 months"],
            ["EB-1 India", "Final action", "Feb 1, 2023", "Jun 1, 2023", "+4 months"],
            ["EB-2, most countries, Mexico, Philippines", "Final action", "Apr 1, 2025", "Jan 1, 2026", "+9 months"],
            ["EB-2 China", "Final action", "Oct 1, 2021", "Apr 1, 2022", "+6 months"],
            ["EB-2 India", "Final action", "Nov 1, 2013", "Mar 1, 2014", "+4 months"],
            ["EB-3, most countries, Mexico", "Final action", "Jun 15, 2024", "Aug 15, 2024", "+2 months"],
            ["EB-3 China", "Final action", "Jan 22, 2022", "Jun 22, 2023", "+17 months"],
            ["EB-3 India", "Final action", "Jan 22, 2014", "May 22, 2014", "+4 months"],
            ["EB-3 Philippines", "Final action", "Aug 15, 2023", "Nov 15, 2023", "+3 months"],
            ["Other workers, India", "Final action", "Jan 22, 2014", "May 22, 2014", "+4 months"],
            ["EB-5 unreserved, China", "Final action", "Jan 1, 2017", "Jun 1, 2017", "+5 months"],
            ["EB-5 unreserved, India", "Final action", "Dec 1, 2023", "May 1, 2024", "+5 months"],
            ["EB-2, most countries, Mexico, Philippines", "Dates for filing", "Mar 15, 2026", "Aug 15, 2026", "+5 months"],
            ["EB-3, most countries, Mexico", "Dates for filing", "Aug 1, 2024", "Nov 1, 2024", "+3 months"],
            ["Other workers, most countries, Mexico", "Dates for filing", "Jul 1, 2022", "Sep 1, 2022", "+2 months"],
            ["EB-5 unreserved, India", "Dates for filing", "May 1, 2024", "May 1, 2025", "+1 year"],
          ],
        },
        {
          kind: "table",
          caption: "Every family date that changed from December 2026 to January 2027",
          head: ["Category", "Chart", "December 2026", "January 2027", "Change"],
          rows: [
            ["F2A, most countries, China, India, Philippines", "Final action", "Nov 22, 2026", "Dec 22, 2026", "+1 month"],
            ["F2A Mexico", "Final action", "May 22, 2026", "Jun 22, 2026", "+1 month"],
            ["F1 Mexico", "Dates for filing", "Dec 1, 2008", "Jun 1, 2009", "+6 months"],
            ["F2B Mexico", "Dates for filing", "Mar 22, 2011", "Jun 22, 2011", "+3 months"],
            ["F2B Philippines", "Dates for filing", "Oct 1, 2014", "Jan 1, 2015", "+3 months"],
            ["F3 Mexico", "Dates for filing", "Dec 1, 2002", "Jul 15, 2003", "+7½ months"],
            ["F3 Philippines", "Dates for filing", "Oct 22, 2006", "Jan 1, 2007", "+71 days"],
          ],
          note: "Sources: the [December 2026](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-december-2026.html) and [January 2027](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-january-2027.html) Visa Bulletins.",
        },
        [
          "**Employment:** EB-1, EB-2 and EB-3 final action dates moved forward for every country that has a date. EB-4 didn't move on either chart.",
          "**India and China filing dates:** EB-1, EB-2 and EB-3 held. If you're waiting to file Form I-485 in one of those lines, nothing changed for you this month.",
          "**Family:** F4 didn't move on either chart. F2A stays current on the Dates for Filing chart.",
          "**No date moved back.**",
        ],
      ],
    },
    {
      id: "coming-months",
      heading: "The bulletin's warning about the months ahead",
      blocks: [
        {
          kind: "callout",
          tone: "warning",
          title: "Dates may have to move back",
          text: "Note B in the January bulletin says fewer immigrant visas have been issued because of recent government actions, including two presidential proclamations. The State Department moved dates forward in recent months so that this year's visas can be used. It adds that “retrogression may be necessary in the upcoming months” to stay within the yearly limits, and that a category can become unavailable before the fiscal year ends.",
        },
        "Retrogression means a date moves back. If that happens after you file, your application usually waits until your date is current again. You don't lose your place in line.",
      ],
    },
    {
      id: "which-chart",
      heading: "Which chart USCIS uses in January",
      blocks: [
        "USCIS's filing-charts page, updated December 23, 2026, says that for January you must use the **Dates for Filing** chart for all family-sponsored categories and all employment-based categories. That is the chart to check if you're filing Form I-485 from inside the U.S.",
        {
          kind: "table",
          caption: "The chart USCIS chose in recent months",
          head: ["Month", "Family", "Employment"],
          rows: [
            ["January 2026", "Dates for Filing", "Dates for Filing"],
            ["October 2026", "Dates for Filing", "Dates for Filing"],
            ["November 2026", "Dates for Filing", "Dates for Filing"],
            ["December 2026", "Dates for Filing", "Dates for Filing"],
            ["January 2027", "Dates for Filing", "Dates for Filing"],
          ],
          note: "Source: USCIS, [Adjustment of status filing charts from the Visa Bulletin](https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin).",
        },
        "One rule always applies: if your category is current on the Final Action chart, or its final action date is later than its filing date, you can use the Final Action chart that month instead.",
      ],
    },
    {
      id: "dates-now",
      heading: "Every January 2027 date",
      blocks: [
        "Start with **Dates for Filing**, the chart USCIS accepts in January for people filing in the U.S. If your priority date is earlier than the date in your row, or the row says C, you can file in January.",
        {
          kind: "table",
          caption: "Dates for Filing, employment-based, January 2027",
          head: BULLETIN_COLS,
          rows: JANUARY_2027.employmentFiling,
          note: "Dates are written as the bulletin writes them: 15AUG26 is August 15, 2026, and C means current. Source: [Visa Bulletin for January 2027](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-january-2027.html).",
        },
        {
          kind: "table",
          caption: "Dates for Filing, family-sponsored, January 2027",
          head: BULLETIN_COLS,
          rows: JANUARY_2027.familyFiling,
        },
        "The Final Action Dates chart decides when a green card can actually be approved, and when interviews are scheduled for people applying from abroad:",
        {
          kind: "table",
          caption: "Final Action Dates, employment-based, January 2027",
          head: BULLETIN_COLS,
          rows: JANUARY_2027.employmentFinal,
        },
        {
          kind: "table",
          caption: "Final Action Dates, family-sponsored, January 2027",
          head: BULLETIN_COLS,
          rows: JANUARY_2027.familyFinal,
          note: "F1: unmarried adult children of U.S. citizens. F2A: spouses and children of permanent residents. F2B: unmarried adult children of permanent residents. F3: married children of U.S. citizens. F4: brothers and sisters of adult U.S. citizens.",
        },
        "To check your own priority date, or to see every bulletin since 2023 for your category and country, use the [Visa Bulletin priority date checker](/visa-bulletin).",
      ],
    },
    {
      id: "your-category",
      heading: "The most-watched categories",
      blocks: [
        {
          kind: "table",
          caption: "January 2027 dates for the most-watched categories",
          head: ["Category", "Final action", "Dates for filing"],
          rows: WATCHED_JANUARY_2027,
          note: "Most countries means every country except China (mainland born), India, Mexico and the Philippines.",
        },
      ],
    },
    {
      id: "religious-workers",
      heading: "Religious workers: extended to March 19",
      blocks: [
        "The EB-4 category for certain religious workers (SR) was due to end in December. The January bulletin says a law signed on December 12, 2026 extends it through March 19, 2027. It uses the same dates as the rest of EB-4.",
      ],
    },
    {
      id: "outlook",
      heading: "How January compared with past Januaries",
      blocks: [
        "This table shows how far each final action date moved from December to January in each of the last four years.",
        {
          kind: "table",
          caption: "How far each final action date moved in the last four January bulletins",
          head: ["Category", ...pastMoveHead(TARGET), "Jan 2027"],
          rows: januaryMoves,
          note: "Each move is the date in that January's bulletin compared with the December bulletin before it. “None” means the date held. Source: the State Department's Visa Bulletins for December 2023 to January 2027.",
        },
        [
          "**EB-2** moved further than in any of the last three Januaries, for India, China and most countries. EB-2 India moved four months, after two months each time before.",
          "**EB-3 India and EB-3 China** also moved further than in any of those three.",
          "**EB-3 for most countries and the Philippines** moved further than in 2025 and 2026, but less than the eight months of January 2024.",
          "**F2A** for most countries moved one month, after holding in January 2025 and 2026.",
          "**F4** held for every country. F4 Philippines had moved in each of the last three Januaries.",
        ],
        "This is history. It doesn't tell you what February will do.",
      ],
    },
    {
      id: "last-january",
      heading: "What happened last January",
      blocks: [
        "For a closer look at one year, here are the final action dates in the December 2025 and January 2026 bulletins:",
        {
          kind: "table",
          caption: "Final action dates, December 2025 to January 2026",
          head: ["Category", "December 2025", "January 2026", "Change"],
          rows: [
            ["Family, most countries", "No change", "No change", "Held"],
            ["EB-1 China", "Jan 22, 2023", "Feb 1, 2023", "+10 days"],
            ["EB-1 India", "Mar 15, 2022", "Feb 1, 2023", "+10½ months"],
            ["EB-2 most countries", "Feb 1, 2024", "Apr 1, 2024", "+2 months"],
            ["EB-2 China", "Jun 1, 2021", "Sep 1, 2021", "+3 months"],
            ["EB-2 India", "May 15, 2013", "Jul 15, 2013", "+2 months"],
            ["EB-3 most countries", "Apr 15, 2023", "Apr 22, 2023", "+1 week"],
            ["EB-3 China", "Apr 1, 2021", "May 1, 2021", "+1 month"],
            ["EB-3 India", "Sep 22, 2013", "Nov 15, 2013", "+54 days"],
            ["EB-4", "Sep 1, 2020", "Jan 1, 2021", "+4 months"],
            ["EB-5 unreserved, India", "Jul 1, 2021", "May 1, 2022", "+10 months"],
            ["F2B Mexico", "May 15, 2008", "Nov 15, 2008", "+6 months"],
            ["F3 Philippines", "Nov 1, 2004", "Mar 1, 2005", "+4 months"],
          ],
          note: "Sources: the [December 2025](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2026/visa-bulletin-for-december-2025.html) and [January 2026](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2026/visa-bulletin-for-january-2026.html) Visa Bulletins.",
        },
        [
          "**Family:** every final action date for most countries, China and India stayed where it was. Only Mexico and the Philippines moved, in a few categories.",
          "**Employment:** every EB-1 to EB-4 line with a date moved forward, from one week (EB-3 for most countries) to more than ten months (EB-1 India).",
          "**Dates for Filing:** EB-2 for most countries moved three months, to October 15, 2024. EB-1 China and India both moved to August 1, 2023. EB-3 didn't move. In family, F2A moved one month for every country.",
          "**USCIS** used the Dates for Filing chart for both family and employment cases in January 2026.",
        ],
      ],
    },
    {
      id: "release-date",
      heading: "When did it come out?",
      blocks: [
        "The bulletin is dated December 17, but the State Department's page still said “Coming soon” when we checked on December 18. It was there when we checked on December 24. Past January bulletins were online a little earlier:",
        {
          kind: "table",
          caption: "When recent January bulletins were online",
          head: ["Bulletin", "Online by", "Days before January 1"],
          rows: [
            ["January 2024", "Dec 16, 2023", "16"],
            ["January 2025", "Dec 9, 2024", "23"],
            ["January 2026", "Dec 18, 2025", "14"],
            ["January 2027", "Dec 24, 2026", "8"],
          ],
          note: "2024 to 2026: the earliest copy in the Internet Archive's Wayback Machine. 2027: the day we first saw it. Each bulletin can have gone online a little before.",
        },
      ],
    },
    {
      id: "predictions",
      heading: "Are there official predictions for February?",
      blocks: [
        "No. The State Department doesn't publish dates in advance. The January bulletin only gives the [general warning above](#coming-months) that dates may have to move back. Our [February 2027 page](/blog/february-2027-visa-bulletin) shows what each line did in past Februaries, as history rather than a forecast.",
        "What decides the dates, including the yearly and per-country limits, is explained on our [December 2026 page](/blog/december-2026-visa-bulletin#predictions).",
      ],
    },
    {
      id: "release-day",
      heading: "How to check your own date",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Find your priority date",
              text: "It's on the I-797 receipt or approval notice for your I-130 or I-140. See [what Form I-797 is](/answers/what-is-form-i-797).",
            },
            {
              title: "Find your row and column",
              text: "Your category (for example EB-2 or F4) and your country of chargeability, which is usually your country of birth.",
            },
            {
              title: "Use the Dates for Filing chart",
              text: "That's the chart USCIS accepts in January 2027 if you're filing Form I-485 from inside the U.S.",
            },
            {
              title: "Compare the dates",
              text: "If your priority date is earlier than the date in your row, or the row says C (current), you can move ahead in January.",
            },
          ],
        },
        "If your date is current and you are in the U.S., you can file [Form I-485](/forms/i-485) in January. If you already filed, a current final action date means your green card can be approved, so keep your address up to date with USCIS.",
      ],
    },
  ],
  faq: [
    {
      q: "Is the January 2027 Visa Bulletin out?",
      a: "Yes. The bulletin is dated December 17, 2026, and the State Department listed it as the upcoming bulletin when we checked on December 24. Its dates apply for all of January 2027.",
    },
    {
      q: "What moved in the January 2027 Visa Bulletin?",
      a: "Most employment-based final action dates moved forward: EB-1 for India and China, EB-2 and EB-3 for every country, and EB-5 unreserved for China and India. In family categories, F2A final action moved one month, and some filing dates moved for Mexico and the Philippines. No date moved back.",
    },
    {
      q: "Which chart does USCIS use in January 2027?",
      a: "Dates for Filing, for all family-sponsored and all employment-based categories. USCIS's filing-charts page, updated December 23, 2026, says so.",
    },
    {
      q: "Did EB-2 India move in January 2027?",
      a: "Yes. EB-2 India's final action date moved four months, from November 1, 2013 to March 1, 2014. Its filing date is still January 15, 2015.",
    },
    {
      q: "Did EB-3 India move in January 2027?",
      a: "Yes. EB-3 India's final action date moved four months, from January 22, 2014 to May 22, 2014. Its filing date is still January 15, 2015.",
    },
    {
      q: "Is F2A current in January 2027?",
      a: "On the Dates for Filing chart, yes, for every country. On the Final Action chart the date is December 22, 2026 for most countries, China, India and the Philippines, and June 22, 2026 for Mexico.",
    },
    {
      q: "Will dates move back after January 2027?",
      a: "The bulletin says dates may have to move back in the coming months to stay within the yearly limits. It doesn't say which categories or when.",
    },
  ],
  sources: [SRC.january, SRC.charts, SRC.index, SRC.december, SRC.jan2026, SRC.dec2025, SRC.jan2025, SRC.jan2024, SRC.archive],
  links: [
    { href: "/visa-bulletin", label: "Visa Bulletin priority date checker" },
    { href: "/green-card-wait-time-calculator", label: "Green card wait time estimate" },
    { href: "/blog/february-2027-visa-bulletin", label: "February 2027 Visa Bulletin: release date and what past Februaries show" },
    { href: "/blog/december-2026-visa-bulletin", label: "December 2026 Visa Bulletin: every date and what moved" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/forms/i-140", label: "Form I-140: petition for a worker" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
  ],
};
