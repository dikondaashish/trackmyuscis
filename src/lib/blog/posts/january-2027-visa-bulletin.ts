/**
 * Published before the January 2027 bulletin so the page can rank while people wait for it.
 * Rechecked 2026-12-07 in Chrome: the State Department index lists December 2026 as current and shows
 * "Coming Soon" for the next bulletin. USCIS's filing-charts page (updated 11/27/2026, read 2026-12-01)
 * names Dates for Filing for December. The comparison dates below are December's.
 *
 * The "outlook" section (added 2026-12-07) answers the searches for "predictions", which were most of
 * this page's clicks. Its tables are worked out from the bulletin data by src/lib/visa-bulletin-outlook.ts:
 * each line's move in the last three Januaries and where a repeat would put December's date. It is
 * shown as arithmetic with a range, never as a guess. The sentences under the tables were written from
 * those rows, so reread them if the list of lines changes.
 * Facts checked 2026-11-24:
 * - Not out: USCIS's filing-charts page still named November 2026, and the Internet Archive had no
 *   copy of a December 2026 or January 2027 bulletin page. The State Department index said
 *   "Coming soon" for December the same day (see the December post).
 * - Release timing: first Wayback Machine captures of the January 2024, 2025 and 2026 bulletins.
 * - December 2025 and January 2026 bulletins: every chart read from the Internet Archive's saved
 *   copies of the travel.state.gov pages (travel.state.gov blocks automated reads).
 * - USCIS's chart choice for January 2026: the archived filing-charts page of January 10, 2026.
 *
 * On release day: run `python3 scripts/visa-bulletin-charts.py <saved January page> <saved December page>`
 * for the charts and what moved, add them here, rewrite `answer`, `takeaways`, the status section and
 * FAQ 1–3, bump `updated`, and add the USCIS chart choice once USCIS posts it. Keep the slug.
 * Turn the outlook section into "how January compared with past Januaries" (its rows stay December's,
 * because the target is fixed below), and take "predictions" out of the titles and description.
 * Last, add `out: "<today>"` to `bulletin` below: that is what emails the Visa Bulletin list, within the
 * hour of the deploy, with `answer` as the body. So set it only once the page is right.
 */
import cover from "@/assets/blog/january-2027-visa-bulletin.jpg";
import { heldEveryTime, outlookRows, pastMoveHead, pastMoveRows, recordRows, type OutlookLine } from "@/lib/visa-bulletin-outlook";
import type { BlogPost } from "../types";
import { WATCHED_DECEMBER_2026 } from "./december-2026-visa-bulletin";

/** The bulletin this page waits for. The outlook is worked out from the one before it. */
const TARGET = "2027-01";

/** The lines in WATCHED_DECEMBER_2026, as the bulletin's rows and columns. */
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
/** The watched lines whose Dates for Filing held in every one of the last three Januaries. */
const FILING_HELD = andList(heldEveryTime(WATCHED, TARGET, "filing"));

const BASE = "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin";

const SRC = {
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
  title: "January 2027 Visa Bulletin predictions: what past Januaries show, and the release date",
  seoTitle: "January 2027 Visa Bulletin Predictions and Release Date",
  description:
    "January 2027 Visa Bulletin predictions from past bulletins: where EB-2, EB-3 and family dates land if January moves as before, and when it's expected.",
  topic: "Visa Bulletin",
  bulletin: { month: "January 2027" },
  published: "2026-11-24",
  author: "surya",
  updated: "2026-12-07",
  cover: {
    src: cover,
    alt: "A couple by a snowy window study a chart of date blocks on a laptop as a wall calendar page turns",
  },
  answer:
    "The January 2027 Visa Bulletin hasn't been published yet. On December 7, 2026 the State Department still listed it as “coming soon”. The last three January bulletins were online by December 9 to 18. There are no official predictions, so this page shows what the last three Januaries would give: EB-2 India moved two months each time, which would take it from November 1, 2013 to January 1, 2014. Until the bulletin appears, December's are the latest official dates. We'll add every January date here the day it's out.",
  takeaways: [
    "Not out yet: on December 7, 2026, the newest bulletin was December's and the next one was listed as “Coming soon”.",
    "The January 2024, 2025 and 2026 bulletins were online by December 16, December 9 and December 18.",
    "Last January, employment dates moved forward in most lines, EB-2 India by two months, while family dates for most countries held. That's history, not a forecast.",
    "USCIS names the chart to use within about a week of each bulletin. It chose Dates for Filing in January 2026 and in October, November and December 2026.",
    "Every EB-2 and EB-3 line we watch moved forward in each of the last three Januaries. EB-2 India moved two months every time; a repeat would put it at January 1, 2014.",
    "Family dates mostly hold in January: F2A and F4 for most countries held in two of the last three.",
    "There are no official predictions for January 2027. The ranges here are arithmetic from past bulletins, not a forecast.",
  ],
  sections: [
    {
      id: "status",
      heading: "Is the January 2027 Visa Bulletin out?",
      blocks: [
        "Not yet. We checked the State Department's [Visa Bulletin page](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html) on December 7, 2026. It lists December 2026 as the current bulletin and shows “Coming soon” for the next one. Every December date is on our [December 2026 Visa Bulletin page](/blog/december-2026-visa-bulletin).",
        {
          kind: "callout",
          tone: "info",
          title: "We update this page the day it's published",
          text: "When the January 2027 bulletin appears, this page will get every January date, what moved since December, and which chart USCIS accepts. The address stays the same, so you can bookmark it.",
        },
      ],
    },
    {
      id: "outlook",
      heading: "January 2027 predictions: what past Januaries point to",
      blocks: [
        "The State Department publishes no forecast, so nobody outside it knows January's dates. What can be checked is what each line did before. This table takes December's final action date for the categories people search for most and works out where it lands if January 2027 moves by the smallest or the largest of its moves in the January 2024, 2025 and 2026 bulletins.",
        {
          kind: "table",
          caption: "Final action dates if January 2027 moves like January 2024, 2025 or 2026",
          head: ["Category", "December 2026", "January 2027 if repeated"],
          rows: outlookRows(WATCHED, TARGET),
          note: "How it's worked out: the last column moves December 2026's date by the smallest and by the largest of the three January moves in the next table, to the nearest day the bulletin uses (the 1st, 8th, 15th or 22nd). One date means all three Januaries moved the same amount. “No move” means the line held in at least one of them. “Current” means the largest move would pass January 1, 2027.",
        },
        "These are the three moves behind each range.",
        {
          kind: "table",
          caption: "How far each final action date moved in the last three January bulletins",
          head: ["Category", ...pastMoveHead(TARGET)],
          rows: pastMoveRows(WATCHED, TARGET),
          note: "Each move is the date in that January's bulletin compared with the December bulletin before it. “None” means the date held. Source: the State Department's Visa Bulletins for December 2023 to January 2026, which you can also read line by line in our [Visa Bulletin priority date checker](/visa-bulletin).",
        },
        [
          "**EB-2 India** moved two months in each of the last three Januaries. A fourth time would take it from November 1, 2013 to January 1, 2014.",
          "**Every EB-2 and EB-3 line in the tables** moved forward in all three Januaries. How far varied a lot: EB-3 for most countries moved one week in January 2026 and eight months in January 2024.",
          "**EB-1 India and EB-1 China** held in January 2025. EB-1 India's range is too wide to use: January 2024 was a jump of 3 years and 8 months, while the date was recovering from a pull-back to 2012 in August 2023.",
          "**Family dates** mostly hold in January. F2A and F4 for most countries held in two of the three, and F4 Mexico held in all three. F4 Philippines is the exception: it moved every time.",
          `**Dates for Filing** moved less. ${FILING_HELD} held on that chart in all three Januaries.`,
        ],
        "One month a year is a small sample, so here is each line's record over the last twelve bulletins. A line that moved last January may have held for most of the year, and three of these moved back at least once in 2026.",
        {
          kind: "table",
          caption: "Bulletins in which each final action date moved, January to December 2026",
          head: ["Category", "Forward", "Held", "Back", "No date", "Over the year"],
          rows: recordRows(WATCHED, TARGET),
          note: "Counts are bulletins out of twelve, and “Over the year” is the change from the December 2025 bulletin to December 2026's. “No date” counts bulletins where the line was current (C) or had no visas available (U) that month or the month before, so the move can't be measured in days: EB-2 India was unavailable from July to September 2026, and EB-2 for most countries was current from April to September 2026.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "This is arithmetic, not a forecast",
          text: "The tables only repeat what earlier bulletins did. They know nothing about how many people are waiting now or how many visas are left, and those decide the real dates. A line can hold or move back whatever it did last January. Don't file, wait or change plans because of a range here. Only the bulletin itself, and the chart USCIS accepts, count.",
        },
        "To check your own priority date against December's dates, or to see every bulletin since 2023 for your category and country, use the [Visa Bulletin priority date checker](/visa-bulletin).",
      ],
    },
    {
      id: "release-date",
      heading: "When will it be released?",
      blocks: [
        "The State Department doesn't announce a release date in advance. The best guide is when past January bulletins appeared. The Internet Archive saves copies of public pages, and its first saved copy of each recent January bulletin shows it was online by mid-December:",
        {
          kind: "table",
          caption: "When recent January bulletins were first saved online",
          head: ["Bulletin", "Online by", "Days before January 1"],
          rows: [
            ["January 2024", "Dec 16, 2023", "16"],
            ["January 2025", "Dec 9, 2024", "23"],
            ["January 2026", "Dec 18, 2025", "14"],
            ["January 2027", "Not out on Dec 7, 2026", "Not known yet"],
          ],
          note: "From the earliest copy in the Internet Archive's Wayback Machine. A bulletin can go online a little before the first saved copy, so these dates are the latest it could have appeared.",
        },
        "The State Department hasn't said when January's will appear.",
        "After a bulletin is out, USCIS takes a little longer to say which chart people in the U.S. should use. Its filing-charts page says it expects to name the chart “within one week” of the bulletin's publication.",
        {
          kind: "callout",
          tone: "tip",
          title: "How to tell when it's out",
          text: "The official [Visa Bulletin page](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html) lists the current bulletin and the upcoming one. When January 2027 is published, it appears there as the upcoming bulletin. Bookmark that page, or this one.",
        },
      ],
    },
    {
      id: "dates-now",
      heading: "The dates to compare against",
      blocks: [
        "December 2026 is the latest official bulletin, so January's dates will be compared with these. They are December's dates for the categories people search for most:",
        {
          kind: "table",
          caption: "December 2026 dates for the most-watched categories",
          head: ["Category", "Final action", "Dates for filing"],
          rows: WATCHED_DECEMBER_2026,
          note: "Dates are written as the bulletin writes them: 15MAR26 is March 15, 2026, and C means current. Most countries means every country except China (mainland born), India, Mexico and the Philippines. Source: [Visa Bulletin for December 2026](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-december-2026.html).",
        },
        "Every December chart, and the few dates that changed from November, is in our [December 2026 Visa Bulletin breakdown](/blog/december-2026-visa-bulletin).",
      ],
    },
    {
      id: "last-january",
      heading: "What happened last January",
      blocks: [
        "The most recent January is worth a closer look, including the categories that aren't in the table above. Here are the final action dates in the December 2025 and January 2026 bulletins:",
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
        {
          kind: "callout",
          tone: "warning",
          title: "Last year isn't a forecast",
          text: "Each month depends on how many people are waiting in each line and how many visas are left. Those numbers change every year, so a category that moved last January can hold or even move back this time.",
        },
      ],
    },
    {
      id: "predictions",
      heading: "Are there official predictions?",
      blocks: [
        "No. The State Department doesn't publish forecasts for upcoming bulletins. When it expects big changes it sometimes adds a note to a bulletin, and December's bulletin is the place such a note about January would appear. The December 2026 bulletin has no notes about how dates will move in the months ahead, and neither did the January 2026 bulletin a year ago.",
        "Predictions you see online are guesses, and one exact date is the least reliable kind. We don't guess. The [table above](#outlook) only shows what each line did in past Januaries and what a repeat would give, so you can see the whole range and how thin the history is. A wrong guess can push someone to rush a filing that gets rejected, or to wait when they didn't need to, so treat any prediction as background and wait for the bulletin.",
        "What decides the dates, including the yearly and per-country limits, is explained on our [December 2026 page](/blog/december-2026-visa-bulletin#predictions).",
      ],
    },
    {
      id: "which-chart",
      heading: "Which chart will USCIS use in January?",
      blocks: [
        "USCIS won't say until after the January bulletin is published. Each month it picks one chart for people filing Form I-485 from inside the U.S.: Dates for Filing when it expects more visas than applicants, or Final Action Dates when it doesn't.",
        {
          kind: "table",
          caption: "The chart USCIS chose in recent months",
          head: ["Month", "Family", "Employment"],
          rows: [
            ["January 2026", "Dates for Filing", "Dates for Filing"],
            ["October 2026", "Dates for Filing", "Dates for Filing"],
            ["November 2026", "Dates for Filing", "Dates for Filing"],
            ["December 2026", "Dates for Filing", "Dates for Filing"],
            ["January 2027", "Not announced yet", "Not announced yet"],
          ],
        },
        "One rule always applies: if your category is current on the Final Action chart, or its final action date is later than its filing date, you can use the Final Action chart that month instead.",
      ],
    },
    {
      id: "release-day",
      heading: "What to do the day it comes out",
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
              title: "Check the chart USCIS accepts",
              text: "If USCIS hasn't named January's chart yet, watch its [filing-charts page](https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin). It usually updates within a week.",
            },
            {
              title: "Compare the dates",
              text: "If your priority date is earlier than the date in your row, or the row says C (current), you can move ahead in January.",
            },
          ],
        },
        "If your date becomes current and you are in the U.S., you can file [Form I-485](/forms/i-485) once it is current on the chart USCIS accepts. If you already filed, a current final action date means your green card can be approved, so keep your address up to date with USCIS.",
      ],
    },
  ],
  faq: [
    {
      q: "Is the January 2027 Visa Bulletin out?",
      a: "Not yet. On December 7, 2026 the newest bulletin was December 2026, and the State Department listed the next one as “Coming soon”. We'll update this page the day January's is out.",
    },
    {
      q: "When is the January 2027 Visa Bulletin coming out?",
      a: "The State Department doesn't announce a date. The January 2024, 2025 and 2026 bulletins were online by December 16, December 9 and December 18, about two to three weeks before January began.",
    },
    {
      q: "Is the December 2026 Visa Bulletin out?",
      a: "Yes. It's the current bulletin. Very little moved from November, and USCIS accepts the Dates for Filing chart for December. Every date is on our December 2026 Visa Bulletin page.",
    },
    {
      q: "What are the predictions for the January 2027 Visa Bulletin?",
      a: "There are no official ones: the State Department doesn't publish forecasts, and the December 2026 bulletin has no notes about coming months. Past bulletins show that every EB-2 and EB-3 line we watch moved forward in each of the last three Januaries, while F2A and F4 for most countries held in two of them. That is history, not a forecast.",
    },
    {
      q: "Will EB-2 India move in January 2027?",
      a: "No one outside the government knows. EB-2 India's final action date is November 1, 2013 in the December 2026 bulletin, the same as in October and November. It moved two months in each of the last three Januaries, and a repeat would put it at January 1, 2014. It also moved back once in 2026 and was unavailable from July to September, so that isn't a forecast.",
    },
    {
      q: "Will USCIS use the Dates for Filing chart in January 2027?",
      a: "USCIS will say within about a week of the bulletin. It used Dates for Filing for both family and employment cases in January 2026, and in October, November and December 2026.",
    },
  ],
  sources: [SRC.index, SRC.december, SRC.jan2026, SRC.dec2025, SRC.jan2025, SRC.jan2024, SRC.charts, SRC.archive],
  links: [
    { href: "/visa-bulletin", label: "Visa Bulletin priority date checker" },
    { href: "/green-card-wait-time-calculator", label: "Green card wait time estimate" },
    { href: "/blog/december-2026-visa-bulletin", label: "December 2026 Visa Bulletin: every date and what moved" },
    { href: "/blog/november-2026-visa-bulletin", label: "November 2026 Visa Bulletin: what moved and which chart to use" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/forms/i-140", label: "Form I-140: petition for a worker" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
  ],
};
