/**
 * Published early (2026-12-10), before the January 2027 bulletin, so the page can rank while people
 * search for February's dates. Facts checked 2026-12-10:
 * - Not out: the State Department's index (read in Chrome) lists December 2026 as current and
 *   "Coming Soon" for the next bulletin, which will be January 2027.
 * - Release timing: first Internet Archive captures (CDX API) of the February 2023 to 2026 bulletin
 *   pages: Jan 13, 2023; Jan 13, 2024 (a capture on Dec 14, 2023 was a 404); Jan 13, 2025; Jan 12, 2026.
 * - USCIS's chart for February 2026: archived filing-charts page of Jan 25, 2026 (Dates for Filing,
 *   family and employment).
 * - Past February moves: src/lib/visa-bulletin-outlook.ts over the stored bulletins (Feb 2023 to 2026).
 *
 * Updated 2026-12-24, when January 2027 came out: the outlook table starts from January's dates, and the
 * status, comparison dates and FAQs name January. The February facts above are unchanged.
 *
 * On release day (around January 12, 2027): run scripts/visa-bulletin-charts.py on the saved February
 * and January pages, follow docs/blog-content-plan.md ("Visa Bulletin release day"), take
 * "predictions" out of the titles, and add `out` to `bulletin` last (it emails the Visa Bulletin list).
 */
import cover from "@/assets/blog/february-2027-visa-bulletin.jpg";
import { pastMoveHead, pastMoveRows, outlookRows, heldEveryTime, type OutlookLine } from "@/lib/visa-bulletin-outlook";
import type { BlogPost, Block } from "../types";
import { WATCHED_JANUARY_2027 } from "./january-2027-visa-bulletin";

const TARGET = "2027-02";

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

const andList = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
const HELD = andList(heldEveryTime(WATCHED, TARGET));

const BASE = "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin";

const SRC = {
  index: { label: "U.S. Department of State: The Visa Bulletin", href: `${BASE}.html` },
  january: { label: "U.S. Department of State: Visa Bulletin for January 2027", href: `${BASE}/2027/visa-bulletin-for-january-2027.html` },
  feb2026: { label: "U.S. Department of State: Visa Bulletin for February 2026", href: `${BASE}/2026/visa-bulletin-for-february-2026.html` },
  feb2025: { label: "U.S. Department of State: Visa Bulletin for February 2025", href: `${BASE}/2025/visa-bulletin-for-february-2025.html` },
  feb2024: { label: "U.S. Department of State: Visa Bulletin for February 2024", href: `${BASE}/2024/visa-bulletin-for-february-2024.html` },
  feb2023: { label: "U.S. Department of State: Visa Bulletin for February 2023", href: `${BASE}/2023/visa-bulletin-for-february-2023.html` },
  charts: {
    label: "USCIS: Adjustment of status filing charts from the Visa Bulletin",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin",
  },
  archive: {
    label: "Internet Archive: first saved copies of the February 2023 to 2026 bulletins",
    href: `https://web.archive.org/web/*/${BASE}/2026/visa-bulletin-for-february-2026.html`,
  },
};

/** Where each line would land if February repeats a past February, from January's dates. */
const outlookBlocks: Block[] = [
  {
    kind: "table",
    caption: "Final action dates if February 2027 moves like past Februaries",
    head: ["Category", "January 2027", "February 2027 if repeated"],
    rows: outlookRows(WATCHED, TARGET),
    note: "How it's worked out: January 2027's date moved by the smallest and by the largest of the February moves in the table above, to the nearest day the bulletin uses (the 1st, 8th, 15th or 22nd). “No move” means the line held in at least one past February. “Current” means the largest move would pass February 1, 2027.",
  },
  "January's bulletin also warns that dates may have to move back in the coming months. This table can't show that, because none of these lines moved back in the last four Februaries. See [the warning on our January page](/blog/january-2027-visa-bulletin#coming-months).",
];

export const februaryVisaBulletin2027: BlogPost = {
  slug: "february-2027-visa-bulletin",
  title: "February 2027 Visa Bulletin predictions: what past Februaries show, and the release date",
  seoTitle: "February 2027 Visa Bulletin Predictions and Release Date",
  description:
    "February 2027 Visa Bulletin predictions from past bulletins: February is usually a quiet month. When it's expected out, and which dates to watch.",
  topic: "Visa Bulletin",
  bulletin: { month: "February 2027" },
  published: "2026-12-10",
  author: "surya",
  updated: "2026-12-24",
  cover: {
    src: cover,
    alt: "A woman at a desk by a frosted window studies a bar chart on her laptop beside a small desk calendar",
  },
  answer:
    "The February 2027 Visa Bulletin isn't out yet. The newest one is January 2027's, which we read on December 24, 2026. The last four February bulletins were all online by January 12 or 13, so expect February's around mid-January 2027. February is usually a quiet month: in February 2023 to 2026, most lines we watch held, and the ones that moved went forward one month or less, except F2A's three-month move in 2024.",
  takeaways: [
    "Not out yet. January 2027's bulletin is the newest one.",
    "The February 2023, 2024, 2025 and 2026 bulletins were online by January 13, 13, 13 and 12. Expect February 2027's around mid-January.",
    `February is quiet. ${HELD} held their final action dates in all four of the last Februaries.`,
    "The biggest February move we watch was F2A for most countries: three months in February 2024. EB-3 for most countries moved one month in 2024 and 2026.",
    "USCIS accepted the Dates for Filing chart for family and employment cases in February 2026.",
    "There are no official predictions, but January's bulletin warns that dates may have to move back in the coming months. Everything here is what past bulletins did, not a forecast.",
  ],
  sections: [
    {
      id: "status",
      heading: "Is the February 2027 Visa Bulletin out?",
      blocks: [
        "No. We checked the State Department's [Visa Bulletin page](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html) on December 24, 2026: December 2026 is the current bulletin and January 2027 is the upcoming one.",
        "While you wait, every January date and what moved is on our [January 2027 Visa Bulletin page](/blog/january-2027-visa-bulletin).",
        {
          kind: "callout",
          tone: "info",
          title: "We update this page the day it's published",
          text: "When the February 2027 bulletin appears, this page gets every February date, what moved since January, and which chart USCIS accepts. The address stays the same, so you can bookmark it.",
        },
      ],
    },
    {
      id: "release-date",
      heading: "When will the February 2027 Visa Bulletin come out?",
      blocks: [
        "The State Department doesn't announce release dates. The Internet Archive saves copies of public pages, and its first saved copy of each recent February bulletin shows a very steady pattern:",
        {
          kind: "table",
          caption: "When recent February bulletins were first saved online",
          head: ["Bulletin", "Online by", "Days before February 1"],
          rows: [
            ["February 2023", "Jan 13, 2023", "19"],
            ["February 2024", "Jan 13, 2024", "19"],
            ["February 2025", "Jan 13, 2025", "19"],
            ["February 2026", "Jan 12, 2026", "20"],
            ["February 2027", "Not out yet", "Not known yet"],
          ],
          note: "From the earliest copy in the Internet Archive's Wayback Machine. A bulletin can go online a little before the first saved copy, so these are the latest dates it could have appeared.",
        },
        "So the best guess is around January 12 or 13, 2027, though nothing guarantees it. After the bulletin is out, USCIS says it expects to name the chart people in the U.S. should use “within one week”.",
      ],
    },
    {
      id: "outlook",
      heading: "February 2027 predictions: what past Februaries show",
      blocks: [
        "Nobody outside the State Department knows February's dates. What can be checked is what each line did in past Februaries. This table shows how far each final action date moved from January to February in each of the last four years:",
        {
          kind: "table",
          caption: "How far each final action date moved in the last four February bulletins",
          head: ["Category", ...pastMoveHead(TARGET)],
          rows: pastMoveRows(WATCHED, TARGET),
          note: "Each move compares that February's bulletin with the January bulletin before it. “None” means the date held. Source: the State Department's Visa Bulletins for January 2023 to February 2026, which you can also read line by line in our [Visa Bulletin priority date checker](/visa-bulletin).",
        },
        [
          `**Most lines held.** ${HELD} didn't move in any of the four Februaries.`,
          "**EB-3 moved the most often.** EB-3 for most countries and EB-3 Philippines moved one month in February 2024 and again in February 2026. EB-3 India moved in 2024 and 2025.",
          "**EB-2 barely moved.** EB-2 India moved two weeks in February 2025 and EB-2 for most countries two weeks in February 2024. Nothing else in EB-2 moved.",
          "**Family dates were flat** except F2A for most countries, which moved three months in February 2024.",
          "**Dates for Filing** moved even less: only EB-3 (three months) and F2A (one month) in February 2026, and nothing in the three years before.",
        ],
        ...outlookBlocks,
        {
          kind: "callout",
          tone: "warning",
          title: "This is history, not a forecast",
          text: "These tables only repeat what earlier bulletins did. They know nothing about how many people are waiting now or how many visas are left, and those decide the real dates. A line that held every February can still move, or move back. Don't file, wait or change plans because of this page. Only the bulletin itself, and the chart USCIS accepts, count.",
        },
      ],
    },
    {
      id: "dates-now",
      heading: "The dates to compare against",
      blocks: [
        "January 2027's dates are the latest official ones. These are the categories people search for most:",
        {
          kind: "table",
          caption: "January 2027 dates for the most-watched categories",
          head: ["Category", "Final action", "Dates for filing"],
          rows: WATCHED_JANUARY_2027,
          note: "Dates are written as the bulletin writes them: 15AUG26 is August 15, 2026, and C means current. Most countries means every country except China (mainland born), India, Mexico and the Philippines. Source: [Visa Bulletin for January 2027](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-january-2027.html).",
        },
        "To check your own priority date, or to see every bulletin since 2023 for your category and country, use the [Visa Bulletin priority date checker](/visa-bulletin).",
      ],
    },
    {
      id: "which-chart",
      heading: "Which chart will USCIS use in February?",
      blocks: [
        "USCIS won't say until after the February bulletin is out. Each month it picks one chart for people filing Form I-485 from inside the U.S.: Dates for Filing when it expects more visas than applicants, or Final Action Dates when it doesn't.",
        {
          kind: "table",
          caption: "The chart USCIS chose in recent months",
          head: ["Month", "Family", "Employment"],
          rows: [
            ["February 2026", "Dates for Filing", "Dates for Filing"],
            ["October 2026", "Dates for Filing", "Dates for Filing"],
            ["November 2026", "Dates for Filing", "Dates for Filing"],
            ["December 2026", "Dates for Filing", "Dates for Filing"],
            ["January 2027", "Dates for Filing", "Dates for Filing"],
            ["February 2027", "Not announced yet", "Not announced yet"],
          ],
        },
        "One rule always applies: if your category is current on the Final Action chart, or its final action date is later than its filing date, you can use the Final Action chart that month instead.",
      ],
    },
    {
      id: "while-you-wait",
      heading: "What to do while you wait",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Find your priority date",
              text: "It's on the I-797 receipt or approval notice for your I-130 or I-140. See [what Form I-797 is](/answers/what-is-form-i-797).",
            },
            {
              title: "Know your row and column",
              text: "Your category (for example EB-2 or F2A) and your country of chargeability, which is usually your country of birth.",
            },
            {
              title: "Keep your pending cases in view",
              text: "If you already filed an I-485, a current final action date is what lets USCIS approve it. [Track your case](/sign-up) so you hear the day its status changes, and keep your address up to date with USCIS.",
            },
            {
              title: "Compare on release day",
              text: "If your priority date is earlier than the date in your row on the chart USCIS accepts, or the row says C (current), you can move ahead in February.",
            },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: "Is the February 2027 Visa Bulletin out?",
      a: "Not yet. On December 24, 2026 the newest bulletin was January 2027. We'll add every February date here the day it's out.",
    },
    {
      q: "When is the February 2027 Visa Bulletin coming out?",
      a: "The State Department doesn't announce a date. The February 2023, 2024 and 2025 bulletins were online by January 13 and February 2026's by January 12, so mid-January 2027 is likely.",
    },
    {
      q: "What are the predictions for the February 2027 Visa Bulletin?",
      a: "There are no official ones. In the last four Februaries, most lines we watch held their final action dates, and the moves that happened were small: one month or less, except F2A for most countries, which moved three months in February 2024. That's history, not a forecast.",
    },
    {
      q: "Will EB-2 India move in February 2027?",
      a: "No one outside the government knows. EB-2 India held in three of the last four Februaries and moved two weeks in February 2025. Its January 2027 date, the starting point, is March 1, 2014.",
    },
    {
      q: "Will USCIS use the Dates for Filing chart in February 2027?",
      a: "USCIS will say within about a week of the bulletin. It used Dates for Filing for both family and employment cases in February 2026, and in every month from October 2026 to January 2027.",
    },
  ],
  sources: [SRC.index, SRC.january, SRC.feb2026, SRC.feb2025, SRC.feb2024, SRC.feb2023, SRC.charts, SRC.archive],
  links: [
    { href: "/blog/march-2027-visa-bulletin", label: "March 2027 release status and historical movement" },
    { href: "/visa-bulletin", label: "Visa Bulletin priority date checker" },
    { href: "/blog/january-2027-visa-bulletin", label: "January 2027 Visa Bulletin: every date and what moved" },
    { href: "/blog/december-2026-visa-bulletin", label: "December 2026 Visa Bulletin: every date and what moved" },
    { href: "/green-card-wait-time-calculator", label: "Green card wait time estimate" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/forms/i-140", label: "Form I-140: petition for a worker" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
  ],
};
