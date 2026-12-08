/**
 * Published early on 2026-11-24, filled in on 2026-12-01.
 * Facts read 2026-12-01 in Chrome (travel.state.gov blocks automated reads):
 * - Visa Bulletin index: December 2026 is the current bulletin, the upcoming one is "Coming Soon".
 * - Visa Bulletin for December 2026 (Number 21, Volume XI, dated "CA/VO: November 13, 2026"): all four
 *   charts read from the page's tables, demand "received by November 13th", notes C (religious
 *   workers) and D (SIVs). No note about coming months.
 * - USCIS filing-charts page (updated 11/27/2026): Dates for Filing for family and employment in December.
 * - What moved: compared cell by cell with NOVEMBER_2026.
 * Still from 2026-11-24: November 2025 and December 2025 bulletins, the index showing "Coming soon".
 *
 * The January post reuses WATCHED_DECEMBER_2026. When January's bulletin is out, follow
 * docs/blog-content-plan.md ("Visa Bulletin release day").
 */
import cover from "@/assets/blog/december-2026-visa-bulletin.jpg";
import type { BlogPost } from "../types";
import { BULLETIN_COLS } from "./november-2026-visa-bulletin";

const BASE = "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin";
const DECEMBER_URL = `${BASE}/2027/visa-bulletin-for-december-2026.html`;

const SRC = {
  december: { label: "U.S. Department of State: Visa Bulletin for December 2026", href: DECEMBER_URL },
  index: { label: "U.S. Department of State: The Visa Bulletin", href: `${BASE}.html` },
  november: { label: "U.S. Department of State: Visa Bulletin for November 2026", href: `${BASE}/2027/visa-bulletin-for-november-2026.html` },
  dec2025: { label: "U.S. Department of State: Visa Bulletin for December 2025", href: `${BASE}/2026/visa-bulletin-for-december-2025.html` },
  nov2025: { label: "U.S. Department of State: Visa Bulletin for November 2025", href: `${BASE}/2026/visa-bulletin-for-november-2025.html` },
  charts: {
    label: "USCIS: Adjustment of status filing charts from the Visa Bulletin",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin",
  },
};

/** The December 2026 charts, exactly as the bulletin prints them. */
export const DECEMBER_2026 = {
  employmentFinal: [
    ["EB-1", "C", "01AUG23", "01FEB23", "C", "C"],
    ["EB-2", "01APR25", "01OCT21", "01NOV13", "01APR25", "01APR25"],
    ["EB-3", "15JUN24", "22JAN22", "22JAN14", "15JUN24", "15AUG23"],
    ["Other workers", "01JUN22", "01OCT19", "22JAN14", "01JUN22", "01JAN22"],
    ["EB-4", "15DEC22", "15DEC22", "15DEC22", "15DEC22", "15DEC22"],
    ["EB-5 unreserved", "C", "01JAN17", "01DEC23", "C", "C"],
    ["EB-5 set-asides", "C", "C", "C", "C", "C"],
  ],
  employmentFiling: [
    ["EB-1", "C", "01JUL24", "01JUL24", "C", "C"],
    ["EB-2", "15MAR26", "01JAN23", "15JAN15", "15MAR26", "15MAR26"],
    ["EB-3", "01AUG24", "01APR24", "15JAN15", "01AUG24", "01JAN24"],
    ["Other workers", "01JUL22", "01OCT20", "15JAN15", "01JUL22", "01JUN22"],
    ["EB-4", "01JAN25", "01JAN25", "01JAN25", "01JAN25", "01JAN25"],
    ["EB-5 unreserved", "C", "01MAR21", "01MAY24", "C", "C"],
    ["EB-5 set-asides", "C", "C", "C", "C", "C"],
  ],
  familyFinal: [
    ["F1", "22JAN21", "22JAN21", "22JAN21", "22SEP08", "01NOV13"],
    ["F2A", "22NOV26", "22NOV26", "22NOV26", "22MAY26", "22NOV26"],
    ["F2B", "22AUG20", "22AUG20", "22AUG20", "15MAY10", "01OCT13"],
    ["F3", "22OCT15", "22OCT15", "22OCT15", "15JUL02", "01AUG06"],
    ["F4", "22OCT12", "22OCT12", "15FEB07", "22APR01", "15MAY09"],
  ],
  familyFiling: [
    ["F1", "01FEB21", "01FEB21", "01FEB21", "01DEC08", "22APR15"],
    ["F2A", "C", "C", "C", "C", "C"],
    ["F2B", "01SEP20", "01SEP20", "01SEP20", "22MAR11", "01OCT14"],
    ["F3", "01NOV15", "01NOV15", "01NOV15", "01DEC02", "22OCT06"],
    ["F4", "01NOV12", "01NOV12", "15AUG07", "30APR01", "15NOV09"],
  ],
};

/** December 2026 dates (final action, dates for filing) for the categories people search for most. Shared with the January post. */
export const WATCHED_DECEMBER_2026 = [
  ["EB-1 India", "01FEB23", "01JUL24"],
  ["EB-1 China", "01AUG23", "01JUL24"],
  ["EB-2 India", "01NOV13", "15JAN15"],
  ["EB-2 China", "01OCT21", "01JAN23"],
  ["EB-2 most countries", "01APR25", "15MAR26"],
  ["EB-3 India", "22JAN14", "15JAN15"],
  ["EB-3 China", "22JAN22", "01APR24"],
  ["EB-3 most countries", "15JUN24", "01AUG24"],
  ["EB-3 Philippines", "15AUG23", "01JAN24"],
  ["F2A most countries", "22NOV26", "C"],
  ["F4 most countries", "22OCT12", "01NOV12"],
  ["F4 India", "15FEB07", "15AUG07"],
  ["F4 Mexico", "22APR01", "30APR01"],
  ["F4 Philippines", "15MAY09", "15NOV09"],
];

export const decemberVisaBulletin2026: BlogPost = {
  slug: "december-2026-visa-bulletin",
  title: "December 2026 Visa Bulletin: every date, what moved and which chart to use",
  seoTitle: "December 2026 Visa Bulletin: Dates and What Moved",
  description:
    "The December 2026 Visa Bulletin is out. See every final action and filing date, the few dates that moved since November, and the chart USCIS accepts.",
  topic: "Visa Bulletin",
  bulletin: { month: "December 2026", out: "2026-11-24" },
  published: "2026-11-24",
  author: "karthik",
  updated: "2026-12-01",
  cover: {
    src: cover,
    alt: "A woman at a kitchen table checks a chart of dates on her laptop while a wall calendar page turns and an update envelope arrives",
  },
  answer:
    "The December 2026 Visa Bulletin is out, and almost nothing moved. Every employment-based date is the same as November except EB-5 unreserved for China, which moved one month. In family categories, F2A moved one month, and F3 and F4 moved for Mexico, India and the Philippines. USCIS accepts the Dates for Filing chart for all family and employment green card applications filed in December.",
  takeaways: [
    "Employment: EB-1, EB-2, EB-3, other workers and EB-4 didn't move for any country, on either chart.",
    "EB-2 India stays at November 1, 2013 and EB-3 India at January 22, 2014 (final action).",
    "Family: F2A final action moved one month to November 22, 2026 (May 22, 2026 for Mexico).",
    "Biggest moves: F4 Philippines and F3 Mexico final action dates each moved forward one year.",
    "USCIS uses the **Dates for Filing** chart for both family and employment cases in December 2026.",
  ],
  sections: [
    {
      id: "status",
      heading: "Is the December 2026 Visa Bulletin out?",
      blocks: [
        "Yes. The State Department's [Visa Bulletin page](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html) lists December 2026 as the current bulletin. The [bulletin itself](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-december-2026.html) is dated November 13, 2026, although the State Department's page still showed “Coming soon” when we checked on November 24. Its dates apply for the whole month of December.",
        "The January 2027 bulletin isn't out yet: the same page shows it as “Coming soon”. We follow it on our [January 2027 Visa Bulletin page](/blog/january-2027-visa-bulletin).",
      ],
    },
    {
      id: "what-moved",
      heading: "What moved since November",
      blocks: [
        "We compared every cell of the four December charts with November's. These are all the dates that changed. Anything not in this table is the same as last month.",
        {
          kind: "table",
          caption: "Every date that changed from November 2026 to December 2026",
          head: ["Category", "Chart", "November 2026", "December 2026", "Change"],
          rows: [
            ["F2A, most countries, China, India, Philippines", "Final action", "Oct 22, 2026", "Nov 22, 2026", "+1 month"],
            ["F2A Mexico", "Final action", "Apr 22, 2026", "May 22, 2026", "+1 month"],
            ["F3 Mexico", "Final action", "Jul 15, 2001", "Jul 15, 2002", "+1 year"],
            ["F3 Philippines", "Final action", "Jul 22, 2006", "Aug 1, 2006", "+10 days"],
            ["F4 India", "Final action", "Dec 15, 2006", "Feb 15, 2007", "+2 months"],
            ["F4 Philippines", "Final action", "May 15, 2008", "May 15, 2009", "+1 year"],
            ["F4 India", "Dates for filing", "Feb 1, 2007", "Aug 15, 2007", "+6½ months"],
            ["F4 Philippines", "Dates for filing", "Mar 22, 2009", "Nov 15, 2009", "+almost 8 months"],
            ["EB-5 unreserved, China", "Final action", "Dec 1, 2016", "Jan 1, 2017", "+1 month"],
          ],
          note: "Sources: the [November 2026](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-november-2026.html) and [December 2026](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-december-2026.html) Visa Bulletins.",
        },
        [
          "**Employment:** nothing moved except EB-5 unreserved for China. EB-1, EB-2, EB-3, other workers and EB-4 are the same as November for every country, on both charts.",
          "**Family:** F1 and F2B didn't move. F2A moved one month on the Final Action chart and stays current on the Dates for Filing chart. F3 and F4 moved only for Mexico, India and the Philippines.",
          "**No date moved backward.**",
        ],
      ],
    },
    {
      id: "which-chart",
      heading: "Which chart USCIS uses in December",
      blocks: [
        "USCIS's filing-charts page, updated November 27, 2026, says that for December you must use the **Dates for Filing** chart for all family-sponsored categories and all employment-based categories. That is the chart to check if you're filing Form I-485 from inside the U.S.",
        {
          kind: "table",
          caption: "The chart USCIS chose in recent months",
          head: ["Month", "Family", "Employment"],
          rows: [
            ["December 2025", "Dates for Filing", "Dates for Filing"],
            ["October 2026", "Dates for Filing", "Dates for Filing"],
            ["November 2026", "Dates for Filing", "Dates for Filing"],
            ["December 2026", "Dates for Filing", "Dates for Filing"],
          ],
          note: "Source: USCIS, [Adjustment of status filing charts from the Visa Bulletin](https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin).",
        },
        "One rule always applies: if your category is current on the Final Action chart, or its final action date is later than its filing date, you can use the Final Action chart that month instead.",
      ],
    },
    {
      id: "dates-now",
      heading: "Every December 2026 date",
      blocks: [
        "Start with **Dates for Filing**, the chart USCIS accepts this month for people filing in the U.S. If your priority date is earlier than the date in your row, or the row says C, you can file in December.",
        {
          kind: "table",
          caption: "Dates for Filing, employment-based, December 2026",
          head: BULLETIN_COLS,
          rows: DECEMBER_2026.employmentFiling,
          note: "Dates are written as the bulletin writes them: 15MAR26 is March 15, 2026, and C means current. Source: [Visa Bulletin for December 2026](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-december-2026.html).",
        },
        {
          kind: "table",
          caption: "Dates for Filing, family-sponsored, December 2026",
          head: BULLETIN_COLS,
          rows: DECEMBER_2026.familyFiling,
        },
        "The Final Action Dates chart decides when a green card can actually be approved, and when interviews are scheduled for people applying from abroad:",
        {
          kind: "table",
          caption: "Final Action Dates, employment-based, December 2026",
          head: BULLETIN_COLS,
          rows: DECEMBER_2026.employmentFinal,
        },
        {
          kind: "table",
          caption: "Final Action Dates, family-sponsored, December 2026",
          head: BULLETIN_COLS,
          rows: DECEMBER_2026.familyFinal,
          note: "F1: unmarried adult children of U.S. citizens. F2A: spouses and children of permanent residents. F2B: unmarried adult children of permanent residents. F3: married children of U.S. citizens. F4: brothers and sisters of adult U.S. citizens.",
        },
        "November's charts, for comparison, are in our [November 2026 Visa Bulletin breakdown](/blog/november-2026-visa-bulletin).",
      ],
    },
    {
      id: "your-category",
      heading: "The most-watched categories",
      blocks: [
        "These are the categories people search for most, with both December dates side by side.",
        {
          kind: "table",
          caption: "December 2026 dates for the most-watched categories",
          head: ["Category", "Final action", "Dates for filing"],
          rows: WATCHED_DECEMBER_2026,
          note: "Most countries means every country except China (mainland born), India, Mexico and the Philippines, which have their own lines because demand from them is higher.",
        },
      ],
    },
    {
      id: "religious-workers",
      heading: "A deadline for religious workers on December 10",
      blocks: [
        {
          kind: "callout",
          tone: "warning",
          title: "EB-4 non-minister religious workers (SR)",
          text: "The December bulletin says the law extends this category through December 11, 2026, and that no SR visas may be issued overseas, or final action taken on adjustment of status cases, after midnight December 10, 2026. If Congress doesn't extend it, the bulletin says the category will likely become “Unavailable” on December 11. If it is extended, it follows the EB-4 dates.",
        },
      ],
    },
    {
      id: "last-december",
      heading: "How this compares with last December",
      blocks: [
        "For comparison, this is what the same month looked like a year ago. These are the final action dates in the November 2025 and December 2025 bulletins:",
        {
          kind: "table",
          caption: "Final action dates, November 2025 to December 2025",
          head: ["Category", "November 2025", "December 2025", "Change"],
          rows: [
            ["Family, most countries", "No change", "No change", "Held"],
            ["EB-1 China", "Dec 22, 2022", "Jan 22, 2023", "+1 month"],
            ["EB-1 India", "Feb 15, 2022", "Mar 15, 2022", "+1 month"],
            ["EB-2 most countries", "Dec 1, 2023", "Feb 1, 2024", "+2 months"],
            ["EB-2 China", "Apr 1, 2021", "Jun 1, 2021", "+2 months"],
            ["EB-2 India", "Apr 1, 2013", "May 15, 2013", "+6 weeks"],
            ["EB-3 most countries", "Apr 1, 2023", "Apr 15, 2023", "+2 weeks"],
            ["EB-3 China", "Mar 1, 2021", "Apr 1, 2021", "+1 month"],
            ["EB-3 India", "Aug 22, 2013", "Sep 22, 2013", "+1 month"],
            ["EB-4", "Jul 1, 2020", "Sep 1, 2020", "+2 months"],
            ["F2B Mexico", "Dec 15, 2007", "May 15, 2008", "+5 months"],
            ["F4 Philippines", "Mar 22, 2006", "Jul 15, 2006", "+4 months"],
          ],
          note: "Sources: the [November 2025](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2026/visa-bulletin-for-november-2025.html) and [December 2025](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2026/visa-bulletin-for-december-2025.html) Visa Bulletins.",
        },
        [
          "**Family:** every final action date for most countries stayed where it was. Mexico and the Philippines moved in a few categories.",
          "**Employment:** most lines moved forward by one week to two months, including EB-2 India by six weeks.",
          "**Dates for Filing:** every employment date held. In family, only F2A moved, by one month.",
          "**USCIS** used the Dates for Filing chart for both family and employment cases in December 2025.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "This December was much quieter",
          text: "Last December most employment lines moved forward. This December only one employment date moved. Each month depends on how many people are waiting in each line and how many visas are left, so one year doesn't tell you about the next.",
        },
      ],
    },
    {
      id: "predictions",
      heading: "Are there official predictions for January?",
      blocks: [
        "No. The State Department doesn't publish forecasts for upcoming bulletins. When it expects big changes, it sometimes adds a note to the bulletin itself. The December 2026 bulletin has no notes about how dates will move in the months ahead.",
        "Predictions you see online are guesses, and a wrong guess can push someone to rush a filing that gets rejected, or to wait when they didn't need to. We don't guess. Our [January 2027 page](/blog/january-2027-visa-bulletin#outlook) shows what each line did in the last three Januaries and the range a repeat would give, as history rather than a forecast.",
        "What does decide the dates is set out in law and in the bulletin:",
        [
          "**Yearly limits:** at least 226,000 family preference green cards and at least 140,000 employment preference green cards each fiscal year.",
          "**Per-country limit:** no single country can use more than 7% of those preference green cards, which is 25,620 a year. China (mainland born), India, Mexico and the Philippines hit that limit, which is why they have their own columns.",
          "**Demand:** each month the State Department counts the qualified applicants reported by consulates and USCIS. The December 2026 dates counted demand received by November 13.",
          "**The fiscal year:** fiscal year 2027 started on October 1, 2026, with a new year of visa numbers. December is its third bulletin.",
        ],
      ],
    },
    {
      id: "read-it",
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
              text: "That's the chart USCIS accepts in December 2026 if you're filing Form I-485 from inside the U.S.",
            },
            {
              title: "Compare the dates",
              text: "If your priority date is earlier than the date in your row, or the row says C (current), you can move ahead in December.",
            },
          ],
        },
      ],
    },
    {
      id: "if-current",
      heading: "If your date is current in December",
      blocks: [
        [
          "**In the U.S.:** you can file Form I-485 once your date is current on the chart USCIS accepts, as long as your petition allows it. See [Form I-485](/forms/i-485). If your I-140 isn't approved yet, you may be able to file both together, which our [I-140 status guide](/blog/i-140-status-check) explains.",
          "**Applying from abroad:** the National Visa Center uses the Dates for Filing chart to ask for your documents and the Final Action chart to schedule your interview. You'll hear from it directly.",
          "**Already filed:** if your final action date is current, your green card can be approved. Keep your address up to date with USCIS so notices reach you.",
        ],
      ],
    },
  ],
  faq: [
    {
      q: "Is the December 2026 Visa Bulletin out?",
      a: "Yes. The State Department lists December 2026 as the current Visa Bulletin. The bulletin is dated November 13, 2026 and its dates apply for all of December.",
    },
    {
      q: "What moved in the December 2026 Visa Bulletin?",
      a: "Very little. In employment categories only EB-5 unreserved for China moved, by one month. In family categories F2A moved one month, F3 moved for Mexico and the Philippines, and F4 moved for India and the Philippines. No date moved backward.",
    },
    {
      q: "Did EB-2 India move in December 2026?",
      a: "No. EB-2 India's final action date is still November 1, 2013 and its filing date is still January 15, 2015, the same as in October and November 2026.",
    },
    {
      q: "Did EB-3 India move in December 2026?",
      a: "No. EB-3 India's final action date is still January 22, 2014 and its filing date is still January 15, 2015.",
    },
    {
      q: "Which chart does USCIS use in December 2026?",
      a: "Dates for Filing, for all family-sponsored and all employment-based categories. USCIS's filing-charts page, updated November 27, 2026, says so.",
    },
    {
      q: "Is F2A current in December 2026?",
      a: "On the Dates for Filing chart, yes, for every country. On the Final Action chart the date is November 22, 2026 for most countries, China, India and the Philippines, and May 22, 2026 for Mexico.",
    },
    {
      q: "What do “C” and “U” mean in the Visa Bulletin?",
      a: "C means current: anyone who qualifies can move ahead, whatever their priority date. U means unauthorized: no visas can be issued in that category that month.",
    },
    {
      q: "Are there official predictions for the January 2027 Visa Bulletin?",
      a: "No. The State Department doesn't publish forecasts, and the December 2026 bulletin has no notes about how dates will move in coming months.",
    },
    {
      q: "What happens if my date moves back after I file?",
      a: "That's called retrogression. Your pending application usually waits until your date is current again. You don't lose your place in line.",
    },
  ],
  sources: [SRC.december, SRC.charts, SRC.index, SRC.november, SRC.dec2025, SRC.nov2025],
  links: [
    { href: "/green-card-wait-time-calculator", label: "Green card wait time estimate" },
    { href: "/blog/january-2027-visa-bulletin", label: "January 2027 Visa Bulletin: release date and what to watch" },
    { href: "/blog/november-2026-visa-bulletin", label: "November 2026 Visa Bulletin: what moved and which chart to use" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/forms/i-140", label: "Form I-140: petition for a worker" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
  ],
};
