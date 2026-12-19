/**
 * Every count here is from USCIS's own quarterly data files, imported 2026-12-19 into
 * src/lib/uscis-quarterly-data.json by scripts/uscis-quarterly-to-json.py (docs/uscis-quarterly-refresh.md):
 * - "Number of Service-wide Forms by Quarter, Form Status, and Processing Time", FY2026 Q1 to Q4 files
 *   (quarterly_all_forms_fy2026_q1_v1.xlsx under /document/reports/, q2 to q4 under /document/data/) and
 *   FY2025 Q4 for the pending count on September 30, 2025.
 * - "Form I-765 ... by Eligibility Category and Filing Type", same quarters (i765_application_for_employment_*).
 * Fiscal year 2026 = October 1, 2025 to September 30, 2026. Received, approved and denied are the four
 * quarters added up; pending is the count at the end of FY2025 Q4 and FY2026 Q4, each as its own file reports
 * it. "Share denied" is our arithmetic: denied / (approved + denied), rounded to the nearest percent; USCIS
 * publishes counts, not rates, and a decision in a quarter may be on a case filed earlier.
 * Row choice: the all-forms rows "Application for Naturalization", "Petition for Alien Relative (Immediate
 * Relative)" and "(All Other Relative)", "Application to Register Permanent Residence or Adjust Status (Family)"
 * and "(Employment)", "Application for Employment Authorization (Adjustment Of Status)", "Application for
 * Advance Parole Document for Aliens Inside the United States", "Petition for a Nonimmigrant Worker",
 * "Immigrant Petition for Alien Workers", "Petition to Remove Conditions on Residence", "Application To
 * Extend/Change Nonimmigrant Status", "Consideration of Deferred Action for Childhood Arrivals"; I-765 file
 * codes C03A, C03B, C03C, C26, C08.
 * Not claimed: reasons for any change (USCIS's files don't give them), forecasts.
 */
import cover from "@/assets/blog/uscis-fy2026-numbers.jpg";
import type { BlogPost } from "../types";

export const uscisFy2026Numbers: BlogPost = {
  slug: "uscis-fy2026-numbers",
  title: "USCIS's numbers for fiscal year 2026: what it approved, denied and left waiting",
  seoTitle: "USCIS FY2026 Data: Approvals, Denials and Backlog",
  description:
    "USCIS's own counts for fiscal year 2026 by form: cases filed, approved and denied, and how the backlog changed. N-400, I-485, I-130, I-765, H-1B and more.",
  topic: "Case status",
  published: "2026-12-19",
  author: "charlie",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A records room with tall shelves of case folders in uneven stacks, and an analyst comparing bar charts on a large screen",
  },
  answer:
    "USCIS's data files for fiscal year 2026 (October 2025 to September 2026) show the number of pending cases grew for most major forms. Pending citizenship applications rose 57% to 826,104, employment-based green card applications 64% to 274,071, and work permits for people with a pending green card 76% to 656,016. Asylum-based work permits were the big exception: pending fell 61%.",
  takeaways: [
    "**N-400:** 678,679 filed, 325,846 approved, 57,774 denied; pending up **57%** to 826,104.",
    "**Employment green cards (I-485):** pending up **64%** to 274,071. Family-based up 12% to 607,581.",
    "**Work permits with a pending green card:** pending up **76%**; 132,367 denied, about 37% of decisions.",
    "**Advance parole:** about as many denied as approved, including **112,401 denials** from July to September.",
    "**Post-completion OPT:** 182,283 filed, 4% of decisions denied; pending on September 30 up from 6,089 to 37,843.",
  ],
  sections: [
    {
      id: "how-to-read",
      heading: "Where these numbers come from",
      blocks: [
        "Each quarter USCIS posts how many cases of each form it received, approved and denied, and how many were waiting at the end of the quarter. With the July to September 2026 file out, fiscal year 2026 is complete. We added up the four quarters and compared the pending count on September 30, 2026 with the one a year earlier.",
        {
          kind: "callout",
          tone: "info",
          title: "Counts, not approval rates",
          text: "USCIS publishes counts. The \"share denied\" below is our arithmetic (denied divided by approved plus denied). A decision in a quarter can be on a case filed years earlier, and USCIS may revise earlier counts.",
        },
      ],
    },
    {
      id: "by-form",
      heading: "The main forms in fiscal year 2026",
      blocks: [
        {
          kind: "table",
          caption: "Fiscal year 2026 (October 1, 2025 to September 30, 2026)",
          head: ["Form", "Received", "Approved", "Denied", "Share denied", "Pending, Sep 30, 2025", "Pending, Sep 30, 2026"],
          rows: [
            ["N-400, citizenship", "678,679", "325,846", "57,774", "15%", "524,972", "826,104 (+57%)"],
            ["I-130, immediate relative", "532,395", "457,623", "65,055", "12%", "801,745", "838,447 (+5%)"],
            ["I-130, other relatives", "165,280", "54,880", "40,606", "43%", "1,555,603", "1,644,909 (+6%)"],
            ["I-485, family-based", "424,672", "300,254", "53,852", "15%", "543,486", "607,581 (+12%)"],
            ["I-485, employment-based", "255,699", "138,688", "11,862", "8%", "166,945", "274,071 (+64%)"],
            ["I-765, pending green card", "579,096", "222,681", "132,367", "37%", "373,007", "656,016 (+76%)"],
            ["I-131, advance parole", "389,522", "154,616", "154,754", "50%", "273,659", "418,097 (+53%)"],
            ["I-129, nonimmigrant worker", "597,006", "559,523", "92,453", "14%", "150,876", "157,978 (+5%)"],
            ["I-140, immigrant worker", "245,138", "176,486", "29,855", "14%", "180,439", "223,781 (+24%)"],
            ["I-751, removing conditions", "172,417", "59,979", "2,782", "4%", "263,655", "370,539 (+41%)"],
            ["I-539, extend or change status", "259,531", "179,599", "30,395", "14%", "87,172", "138,387 (+59%)"],
            ["I-821D, DACA", "289,973", "204,190", "2,554", "1%", "130,064", "213,586 (+64%)"],
          ],
          note: "Source: USCIS, Number of Service-wide Forms by Quarter, Form Status, and Processing Time, FY2025 Q4 and FY2026 Q1 to Q4. Share denied is our arithmetic.",
        },
        "Where USCIS received more cases than it decided, the pile grew. The N-400 is the clearest example: about 679,000 applications came in and about 384,000 were decided, so roughly 300,000 more were waiting at the end of the year.",
      ],
    },
    {
      id: "work-permits",
      heading: "Work permits by category",
      blocks: [
        "USCIS's separate I-765 file splits work permits by eligibility category:",
        {
          kind: "table",
          caption: "Form I-765 by category, fiscal year 2026",
          head: ["Category", "Received", "Approved", "Denied", "Share denied", "Pending, Sep 30, 2025", "Pending, Sep 30, 2026"],
          rows: [
            ["(c)(3)(B) post-completion OPT", "182,283", "146,242", "5,397", "4%", "6,089", "37,843"],
            ["(c)(3)(C) STEM OPT", "125,746", "97,450", "4,660", "5%", "38,407", "62,606 (+63%)"],
            ["(c)(3)(A) pre-completion OPT", "2,619", "874", "863", "50%", "1,153", "1,467"],
            ["(c)(26) H-4 spouse", "85,178", "65,370", "3,105", "5%", "33,851", "51,437 (+52%)"],
            ["(c)(8) pending asylum", "571,389", "676,937", "62,950", "9%", "225,764", "88,256 (-61%)"],
          ],
          note: "Source: USCIS, Form I-765 by Eligibility Category and Filing Type, FY2025 Q4 and FY2026 Q1 to Q4.",
        },
        "Both pending counts for post-completion OPT are on September 30, the same point in the student year, so the jump isn't a seasonal difference. USCIS's posted OPT processing time also rose, to 6.5 months in December 2026. See [OPT processing time in 2026](/blog/opt-processing-time-2026).",
      ],
    },
    {
      id: "notable",
      heading: "What stands out",
      blocks: [
        [
          "**Advance parole denials.** USCIS denied 154,754 advance parole applications in the year, more than it approved, and 112,401 of those denials came in July to September 2026 alone. The file doesn't give reasons. See [advance parole after Matter of Delcarmen-Lara](/blog/advance-parole-travel-delcarmen-lara).",
          "**Work permits for green card applicants.** 132,367 denials, about 37% of decisions, while the pending count rose 76%. If you're waiting on one, see [I-485 status check](/blog/i-485-status-check).",
          "**Relatives other than spouses, parents and minor children.** About 43% of I-130 decisions in those categories were denials, and over 1.6 million were waiting.",
          "**Asylum work permits** were the one large category where the pile shrank: USCIS decided more than it received.",
        ],
      ],
    },
    {
      id: "your-case",
      heading: "See the numbers for your own case",
      blocks: [
        "These national totals can hide big differences by category and office. When you [save your receipt number with us](/sign-up), your case page shows USCIS's quarterly counts for your exact form and category, your field office's numbers where USCIS publishes them, and the posted processing time. We check your case with USCIS every day and email you when it changes (with a plan).",
        "For the current wait at each office, see [USCIS processing times](/processing-times), and for what changed in the latest update, [USCIS processing times in December 2026](/blog/uscis-processing-times-december-2026).",
      ],
    },
  ],
  faq: [
    {
      q: "How many N-400 applications did USCIS approve in fiscal year 2026?",
      a: "325,846, with 57,774 denied and 678,679 received, from October 1, 2025 to September 30, 2026. Pending applications rose from 524,972 to 826,104.",
    },
    {
      q: "Did the USCIS backlog grow in 2026?",
      a: "For most major forms, yes. Pending N-400s rose 57%, employment-based I-485s 64%, family-based I-485s 12% and work permits for green card applicants 76% between September 30, 2025 and September 30, 2026.",
    },
    {
      q: "What share of OPT applications did USCIS deny in fiscal year 2026?",
      a: "For post-completion OPT, 5,397 denials against 146,242 approvals, about 4% of decisions. For STEM OPT, 4,660 denials against 97,450 approvals, about 5%.",
    },
    {
      q: "Where does this data come from?",
      a: "From USCIS's quarterly data files on its Immigration and Citizenship Data page: the all-forms file and the I-765 category file for each quarter of fiscal year 2026, plus the fourth quarter of fiscal year 2025.",
    },
    {
      q: "Does USCIS publish approval rates?",
      a: "No. It publishes counts of cases received, approved, denied and pending. Shares in this post are our own arithmetic from those counts.",
    },
  ],
  sources: [
    { label: "USCIS: Immigration and Citizenship Data", href: "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data" },
    {
      label: "USCIS: Number of Service-wide Forms by Quarter, Form Status, and Processing Time, FY2026 Q4 (XLSX)",
      href: "https://www.uscis.gov/sites/default/files/document/data/quarterly_all_forms_fy2026_q4_v1.xlsx",
    },
    {
      label: "USCIS: Form I-765 by Eligibility Category and Filing Type, FY2026 Q4 (XLSX)",
      href: "https://www.uscis.gov/sites/default/files/document/data/i765_application_for_employment_fy2026_q4_v1.xlsx",
    },
  ],
  links: [
    { href: "/processing-times", label: "USCIS processing times by form and office" },
    { href: "/field-office-data", label: "USCIS numbers by field office" },
    { href: "/blog/uscis-processing-times-december-2026", label: "USCIS processing times in December 2026" },
    { href: "/answers/how-long-does-uscis-take", label: "How long does USCIS take?" },
  ],
};
