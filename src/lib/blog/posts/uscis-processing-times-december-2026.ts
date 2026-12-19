/**
 * Every number here comes from two saved reads of USCIS's processing times tool (egov.uscis.gov/processing-times):
 * - src/lib/processing-times-data/2026-12-08.json: USCIS data published November 20, 2026 (May to October 2026).
 * - src/lib/processing-times-data/2026-12-19.json: USCIS data published December 15, 2026 (June to November 2026),
 *   read in Chrome on 2026-12-19, each value checked against the page text (docs/processing-times-refresh.md).
 * Comparison worked out 2026-12-19 over the same 242 lines (form, category and office): 138 longer, 42 shorter,
 * 62 unchanged; no unit changed. By form: I-765 8/3/5, I-129 7/2/6, I-131 0/0/2, I-751 0/0/1, I-90 0/0/2,
 * I-140 6/1/1, I-130 6/5/1, I-485 34/30/32, N-400 77/1/12 (longer/shorter/same). N-400 median across 90 offices
 * 14.5 to 15 months; family I-485 median 16 both times.
 * The I-130 times at the National Benefits Center are adoption cases only (USCIS's note), so only field office
 * I-130 times are quoted.
 * Rule: USCIS figures only, no forecasts.
 */
import cover from "@/assets/blog/uscis-processing-times-december-2026.jpg";
import type { BlogPost } from "../types";

export const uscisProcessingTimesDecember2026: BlogPost = {
  slug: "uscis-processing-times-december-2026",
  title: "USCIS processing times in December 2026: what got slower and what got faster",
  seoTitle: "USCIS Processing Times December 2026: What Changed",
  description:
    "USCIS updated its processing times on December 15, 2026. Of 242 times we track, 138 got longer and 42 shorter. N-400, OPT, H-1B, I-485 and I-130 changes.",
  topic: "Case status",
  published: "2026-12-19",
  author: "kiran",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A couple holding a receipt envelope looks at a wall board of horizontal bars, most a little longer with up arrows, next to a winter calendar",
  },
  answer:
    "USCIS updated its processing times on December 15, 2026, using cases finished from June to November 2026. Of the 242 times we track across nine forms, 138 got longer, 42 got shorter and 62 stayed the same. The N-400 got slower at 77 of 90 field offices, OPT went from 6 to 6.5 months, and H-1B petitions rose by about a month.",
  takeaways: [
    "**138 of 242 times got longer**, 42 got shorter and 62 didn't change.",
    "**N-400:** longer at 77 of 90 field offices; the middle office went from 14.5 to 15 months.",
    "**OPT and STEM OPT:** 6 to **6.5 months**. **H-1B:** 6, 12 and 16 months by type, each up 0.5 to 1 month.",
    "**Family I-485:** about as many offices got faster as slower; Santa Ana fell 5.5 months.",
    "**I-130 for married children and siblings** jumped at field offices, to 138.5 and 181 months.",
  ],
  sections: [
    {
      id: "summary",
      heading: "The update in numbers",
      blocks: [
        "USCIS posts one time per form, category and office: how long it took to finish 80% of those cases over the past six months. It refreshes them about once a month. We compared the times published on November 20 (cases finished May to October) with the ones published on December 15 (June to November).",
        {
          kind: "table",
          caption: "How the times changed, by form",
          head: ["Form", "Longer", "Shorter", "Same"],
          rows: [
            ["N-400 (citizenship)", "77", "1", "12"],
            ["I-485 (green card)", "34", "30", "32"],
            ["I-765 (work permit)", "8", "3", "5"],
            ["I-129 (H-1B, L-1, O-1, TN)", "7", "2", "6"],
            ["I-130 (relative petition)", "6", "5", "1"],
            ["I-140 (immigrant worker)", "6", "1", "1"],
            ["I-131, I-751, I-90", "0", "0", "5"],
            ["All 242", "138", "42", "62"],
          ],
          note: "Each row counts form, category and office combinations. USCIS data published November 20 and December 15, 2026.",
        },
      ],
    },
    {
      id: "work",
      heading: "Work permits and work visas",
      blocks: [
        {
          kind: "table",
          caption: "Selected times, 80% of cases finished within",
          head: ["Case", "November 20", "December 15"],
          rows: [
            ["I-765 OPT and STEM OPT, (c)(3)", "6 months", "6.5 months"],
            ["I-765 H-4 spouse, filed with the H-4 extension, (c)(26)", "7 months", "7.5 months"],
            ["I-765 H-4 spouse, filed alone, (c)(26)", "18.5 months", "18.5 months"],
            ["I-765 pending green card, (c)(9), Service Center Operations", "12.5 months", "11.5 months"],
            ["I-765 pending green card, (c)(9), National Benefits Center", "16 months", "16 months"],
            ["I-129 H-1B change of status", "5 months", "6 months"],
            ["I-129 H-1B extension of stay", "11.5 months", "12 months"],
            ["I-129 H-1B, visa issued abroad", "15 months", "16 months"],
            ["I-129 L-1 and blanket L", "5.5 months", "5 months"],
            ["I-129 O-1", "16 months", "17 months"],
            ["I-129 TN", "5 months", "5.5 months"],
          ],
          note: "Service Center Operations unless shown. Premium processing, where offered, is separate: it sets a deadline for USCIS's first action.",
        },
        "For students, 6.5 months is a little longer than the 180 days a timely STEM OPT filing lets you keep working. See [STEM OPT pending past 180 days](/blog/stem-opt-pending-180-days) and [OPT processing time in 2026](/blog/opt-processing-time-2026).",
      ],
    },
    {
      id: "green-card",
      heading: "Green cards and employment-based petitions",
      blocks: [
        {
          kind: "table",
          caption: "Selected times, 80% of cases finished within",
          head: ["Case", "November 20", "December 15"],
          rows: [
            ["I-485 employment-based, all field offices", "10.5 months", "11 months"],
            ["I-485 family-based, middle of 90 field offices", "16 months", "16 months"],
            ["I-485 based on asylum", "36 months", "36.5 months"],
            ["I-140 EB-1A (E11)", "36 months", "36 months"],
            ["I-140 EB-2 with a national interest waiver", "32 months", "32.5 months"],
            ["I-140 EB-2 advanced degree (E21)", "3.5 months", "4 months"],
            ["I-140 EB-3 skilled worker or professional", "4.5 months", "5 months"],
            ["I-751 removing conditions", "35 months", "35 months"],
            ["I-131 advance parole", "16 months", "16 months"],
          ],
          note: "Service Center Operations for I-140 and I-131; field offices for I-485 and I-751.",
        },
        "Family-based I-485 times moved in both directions: 29 field offices got slower, 30 got faster and 31 didn't change. The biggest drops were Santa Ana, CA (30 to 24.5 months), Honolulu, HI (24 to 19.5), San Jose, CA (27 to 24) and Seattle, WA (38.5 to 35.5, still the longest). The biggest rises were Boise, ID (19 to 23) and Yakima, WA (27 to 29). Find your office on the [I-485 processing time page](/processing-times/i-485).",
      ],
    },
    {
      id: "n-400",
      heading: "Citizenship: slower almost everywhere",
      blocks: [
        "The N-400 time went up at 77 of 90 field offices and down at one (Anchorage, AK, 18.5 to 18 months). Across all offices it now runs from 12 months (Burlington, VT; Charleston, SC; Montgomery, AL; San Juan, PR) to 20.5 months (Lawrence, MA).",
        {
          kind: "table",
          caption: "N-400: the biggest rises",
          head: ["Field office", "November 20", "December 15"],
          rows: [
            ["Spokane, WA", "13 months", "19 months"],
            ["Pittsburgh, PA", "12 months", "15 months"],
            ["Imperial, CA", "15.5 months", "18 months"],
            ["Kendall, FL", "13 months", "15 months"],
            ["Yakima, WA", "15.5 months", "17.5 months"],
          ],
          note: "USCIS data published November 20 and December 15, 2026. Every office is on our N-400 page.",
        },
        "Filing soon? The form changed too: see [the new N-400 form](/blog/new-n-400-form-social-media). Every office's current time is on the [N-400 processing time page](/processing-times/n-400).",
      ],
    },
    {
      id: "family",
      heading: "Relative petitions at field offices",
      blocks: [
        {
          kind: "table",
          caption: "Form I-130 at field offices, 80% of cases finished within",
          head: ["Petition", "November 20", "December 15"],
          rows: [
            ["U.S. citizen for a spouse, parent or child under 21", "29.5 months", "27.5 months"],
            ["Permanent resident for a spouse or child under 21", "36 months", "39.5 months"],
            ["Permanent resident for an unmarried son or daughter 21 or older", "61 months", "61.5 months"],
            ["U.S. citizen for an unmarried son or daughter 21 or older", "75 months", "77 months"],
            ["U.S. citizen for a married son or daughter", "119 months", "138.5 months"],
            ["U.S. citizen for a brother or sister", "164 months", "181 months"],
          ],
          note: "USCIS's I-130 times at the National Benefits Center cover adoption cases only, so they aren't shown.",
        },
        "For the preference categories, the petition is only the first wait. The Visa Bulletin decides when a visa number is available. See the [Visa Bulletin checker](/visa-bulletin).",
      ],
    },
    {
      id: "your-case",
      heading: "What it means for your case",
      blocks: [
        [
          "**It's not a promise.** The time is how long it took to finish 80% of cases over six months. One case in five took longer.",
          "**The case inquiry date moved too.** Each time comes with a receipt date: if USCIS received your case before it, you can ask USCIS about it. Enter your receipt date on your form's processing time page to check.",
          "**Next update:** USCIS refreshes these about once a month. We read the tool again each time and update every page.",
        ],
        "[Save your receipt number with us](/sign-up) and we check it with USCIS every day, email you when the status changes (with a plan) and show how long cases like yours are taking.",
      ],
    },
  ],
  faq: [
    {
      q: "When did USCIS last update its processing times?",
      a: "On December 15, 2026, using cases completed from June to November 2026. The previous update was published on November 20, 2026.",
    },
    {
      q: "Did USCIS processing times get longer in December 2026?",
      a: "Mostly. Of the 242 times we track across nine forms, 138 got longer, 42 got shorter and 62 stayed the same.",
    },
    {
      q: "What is the OPT processing time now?",
      a: "6.5 months for 80% of F-1 student work permits, category (c)(3), up from 6 months, in data published December 15, 2026.",
    },
    {
      q: "How long does the N-400 take now?",
      a: "It depends on the field office: from 12 to 20.5 months in data published December 15, 2026. It got longer at 77 of 90 offices.",
    },
    {
      q: "What does the processing time mean?",
      a: "It's how long USCIS took to finish 80% of cases of that type at that office over the past six months. It isn't a deadline, and some cases take longer.",
    },
  ],
  sources: [
    { label: "USCIS: Check Case Processing Times", href: "https://egov.uscis.gov/processing-times/" },
  ],
  links: [
    { href: "/processing-times", label: "USCIS processing times by form and office" },
    { href: "/processing-times/n-400", label: "N-400 processing time by field office" },
    { href: "/processing-times/i-765", label: "I-765 processing time by category" },
    { href: "/answers/how-long-does-uscis-take", label: "How long does USCIS take?" },
  ],
};
