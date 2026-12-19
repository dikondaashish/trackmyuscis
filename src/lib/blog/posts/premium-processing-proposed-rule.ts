/**
 * Facts read 2026-12-19:
 * - Federal Register 2026-25482, DHS proposed rule "Amending the Premium Processing Timeframe", 91 FR 82691
 *   (December 15, 2026), RIN 1615-AD25, docket USCIS-2026-0562 (federalregister.gov plain text, read: summary,
 *   executive summary, sections IV.A to IV.D in part, and the proposed text of 8 CFR 106.4): comments due
 *   February 16, 2027; proposed 106.4(f)(2) starts every timeframe only when all prerequisites for adjudication,
 *   forms and fees are received (today only 106.4(e)(17)-(21), the classifications added under the 2020 USCIS
 *   Stabilization Act, wait for prerequisites; (e)(1)-(16) start at receipt of form and fee); proposed (f)(1) and
 *   (f)(3) add "a notice scheduling a biometric services appointment" and "a notice to appear for an interview"
 *   as actions that stop the clock, with a new timeframe once biometrics are submitted or the interview is
 *   complete; the clock is measured to when USCIS "orders" an action, not when the notice is issued (printed and
 *   mailed or posted online); (e)(11) and (12): E11 and E12 I-140s 30 business days instead of 15; (f)(5): USCIS
 *   may keep the fee, not act within the timeframe "and not notify the person who filed the request" when it
 *   opens an investigation or audit, the request relates to a federal investigation or prosecution (or another
 *   agency asks for a pause), or relates to a civil action by the U.S.; applies after an official inquiry is
 *   opened, needs no formal charges, and holds even if the investigation finds nothing. DHS's estimate: 16,914
 *   E11 and 4,935 E12 I-140s a year, about 68% and 82% of them with premium processing (FY 2021-2025).
 * - USCIS "How Do I Request Premium Processing?" (last updated 11/10/2026): 15 business days for most
 *   classifications, 30 for Form I-765 and for I-539 changes to F, M or J status once all prerequisites are met,
 *   45 for I-140 E13 and NIW; refund if USCIS doesn't act in time.
 * - Federal Register search 2026-12-19: no final rule for RIN 1615-AD25.
 * Not claimed: any effective date, how USCIS will apply a final rule to cases already pending, fee amounts.
 */
import cover from "@/assets/blog/premium-processing-proposed-rule.jpg";
import type { BlogPost } from "../types";

export const premiumProcessingProposedRule: BlogPost = {
  slug: "premium-processing-proposed-rule",
  title: "DHS proposes premium processing changes: a later start, more pauses and 30 days for EB-1A",
  seoTitle: "Premium Processing Changes Proposed (December 2026)",
  description:
    "DHS proposed new premium processing rules: the clock would wait for every prerequisite, pause for biometrics or an interview, and EB-1A would get 30 days.",
  topic: "Employment-based",
  published: "2026-12-19",
  author: "karthik",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "An attorney and an engineer at a desk with a thick petition folder, a desk calendar with business days highlighted and a paused stopwatch",
  },
  answer:
    "On December 15, 2026, DHS proposed changing how USCIS premium processing works (91 FR 82691). The clock would start only once USCIS has every prerequisite, would stop for a biometrics appointment or an interview as well as an RFE, and EB-1A and EB-1B petitions would get 30 business days instead of 15. It's only a proposal: comments are open until February 16, 2027, and today's premium processing rules still apply.",
  takeaways: [
    "**Nothing has changed yet.** It's a proposed rule. Comments close **February 16, 2027**, and there's no final rule.",
    "The clock would start only when USCIS has **all prerequisites**, for every premium category, not just the newer ones.",
    "A notice for **biometrics or an interview** would stop the clock. A new full clock would start once that's done.",
    "**EB-1A (E11) and EB-1B (E12)** I-140s would go from **15 to 30 business days**.",
    "USCIS could **keep the fee and miss the deadline** when it opens an investigation or audit, without telling you.",
  ],
  sections: [
    {
      id: "today",
      heading: "How premium processing works today",
      blocks: [
        "Premium processing is a promise: pay the extra fee with Form I-907 and USCIS takes action on the case within a set number of business days, or refunds the fee. \"Action\" means an approval, a denial, a request for evidence (RFE) or a notice of intent to deny. More in [what premium processing is](/answers/what-is-uscis-premium-processing).",
        {
          kind: "table",
          caption: "Premium processing timeframes today",
          head: ["Request", "USCIS takes action within"],
          rows: [
            ["Most I-129 petitions (H-1B, L-1, O-1, TN and others) and most I-140 petitions, including EB-1A and EB-1B", "15 business days"],
            ["Form I-765 work permits that offer premium, such as OPT and STEM OPT", "30 business days"],
            ["Form I-539 changes to F, M or J status", "30 business days, once all prerequisites are met"],
            ["Form I-140 EB-1C (multinational managers) and EB-2 with a national interest waiver", "45 business days"],
          ],
          note: "Source: USCIS, How Do I Request Premium Processing? (last updated November 10, 2026).",
        },
        "For the older categories, the clock starts when USCIS receives the form and the fee. For the categories Congress added in 2020 (they include EB-1C and NIW I-140s and the I-539 and I-765 requests on the list), it already waits until USCIS has all prerequisites for adjudication. An RFE or a notice of intent to deny stops the clock, and a new one starts when USCIS gets your response.",
      ],
    },
    {
      id: "proposal",
      heading: "What DHS proposed",
      blocks: [
        {
          kind: "table",
          caption: "The proposal at a glance",
          head: ["", "Today", "Under the proposal"],
          rows: [
            ["When the clock starts", "Older categories: when USCIS receives the form and fee", "Every category: when USCIS has all prerequisites, the form and the fee"],
            ["What stops the clock", "Approval, denial, RFE or notice of intent to deny", "Those, plus a notice scheduling biometrics or an interview"],
            ["When a new clock starts", "When USCIS gets your RFE or NOID response", "Also when biometrics are taken or the interview is done"],
            ["When an action counts", "When the notice is issued (mailed or posted online)", "When the officer orders it"],
            ["EB-1A (E11) and EB-1B (E12) I-140s", "15 business days", "30 business days"],
            ["Keeping the fee", "Refund if USCIS misses the deadline", "USCIS may keep it and skip the deadline in some investigations"],
          ],
          note: "Source: DHS, Amending the Premium Processing Timeframe, 91 FR 82691 (December 15, 2026), docket USCIS-2026-0562.",
        },
        "DHS says the goal is to make sure anyone granted a benefit through premium processing isn't a threat to national security or public safety, to give officers enough time, and to run the program more efficiently.",
      ],
    },
    {
      id: "prerequisites",
      heading: "A later start: \"all prerequisites for adjudication\"",
      blocks: [
        "DHS would use the meaning it already uses for the newer categories. Prerequisites include at least a complete, signed form filled out as the instructions say, the evidence the regulations or instructions require at filing, and what USCIS needs from biometrics, interviews and background checks.",
        "DHS says this only covers what the regulations, form instructions, USCIS's premium processing announcement or another official statement clearly require at filing. If what you sent is complete but USCIS still wants more, the clock has already started, and the RFE stops it as it does today.",
        "For H-1B, L-1, O-1, TN and most I-140 petitions, this is the part that's new. For OPT and STEM OPT premium requests, the clock already waits for prerequisites, so the bigger change there is the next one.",
      ],
    },
    {
      id: "biometrics-interview",
      heading: "More pauses: biometrics and interview notices",
      blocks: [
        "Under the proposal, if USCIS decides it needs you at a biometrics appointment or an interview, the notice stops the clock, just like an RFE. A brand-new full timeframe (15, 30 or 45 business days) starts once your biometrics are taken or the interview is over.",
        "DHS also wants to count the clock up to the day an officer **orders** an approval, denial or notice, not the day it's printed and mailed or posted to your account. It says those can be days apart. So a case could meet the deadline even though the notice reaches you a few days later.",
        {
          kind: "callout",
          tone: "info",
          title: "What this means for your wait",
          text: "Premium processing would still get your case looked at quickly, but the total time from filing to a decision could be longer, because more steps would pause the clock and each pause starts a full new one.",
        },
      ],
    },
    {
      id: "eb1",
      heading: "EB-1A and EB-1B: 30 business days instead of 15",
      blocks: [
        "Petitions for people with extraordinary ability (EB-1A, E11) and for outstanding professors and researchers (EB-1B, E12) would get 30 business days. DHS says these petitions can come with hundreds of documents and that meeting 15 days strains its resources. It considered 45 days, the timeframe for EB-1C and NIW, and chose 30.",
        "DHS estimates about 16,914 E11 and 4,935 E12 petitions a year, and that about 68% of E11 and 82% of E12 petitioners ask for premium processing (fiscal years 2021 to 2025). More on the category in [EB-1A criteria, processing time and premium](/blog/eb1a-criteria).",
      ],
    },
    {
      id: "fee",
      heading: "When USCIS could keep the fee and skip the deadline",
      blocks: [
        "Today USCIS refunds the premium fee when it misses the deadline. The proposal lets USCIS keep the fee, not act within the timeframe, and not notify you, if:",
        [
          "USCIS opens an administrative or criminal investigation or audit into the applicant, petitioner or beneficiary, for fraud or misrepresentation, criminal activity, or public safety, national security or integrity concerns.",
          "The request is related to a federal administrative or criminal investigation or prosecution, or another federal agency asks USCIS to pause it because of one.",
          "The request is related to a civil action by the United States against the applicant, petitioner or beneficiary.",
        ],
        "It applies once USCIS opens an official inquiry or hears from another agency that a case is open. No formal charges are needed, and USCIS could keep the fee even if the investigation finds nothing and whatever the decision is.",
      ],
    },
    {
      id: "what-to-do",
      heading: "What to do now",
      blocks: [
        [
          "**If you're filing now,** today's rules apply: the timeframes in the first table, and a refund if USCIS misses one.",
          "**Plan for a longer total wait if the rule becomes final,** especially if your case may need biometrics or an interview.",
          "**To comment,** use docket USCIS-2026-0562 on regulations.gov before February 16, 2027. DHS says the most useful comments point to a specific part of the rule and give reasons and data.",
          "**Watch for a final rule.** It will set an effective date and may say how it treats cases already filed. We'll update this page when it's published.",
        ],
        "Whatever the clock does, [save your receipt number with us](/sign-up). We check it with USCIS every day and email you when the status changes (with a plan), so you see an RFE, a biometrics notice or an approval as soon as USCIS posts it.",
      ],
    },
  ],
  faq: [
    {
      q: "Has premium processing changed?",
      a: "Not yet. DHS published a proposed rule on December 15, 2026. Comments are open until February 16, 2027, and the current timeframes and refund rule still apply until a final rule takes effect.",
    },
    {
      q: "Would EB-1A premium processing take longer?",
      a: "Yes, under the proposal. EB-1A (E11) and EB-1B (E12) I-140 petitions would get 30 business days instead of 15.",
    },
    {
      q: "Would a biometrics appointment stop the premium processing clock?",
      a: "Under the proposal, yes. A notice scheduling biometrics or an interview would stop the clock, and a new full timeframe would start once the biometrics are taken or the interview is done.",
    },
    {
      q: "Would OPT premium processing change?",
      a: "OPT and STEM OPT premium requests already wait for all prerequisites before the 30-business-day clock starts. The proposal would add biometrics and interview notices as reasons the clock stops and restarts.",
    },
    {
      q: "Can USCIS keep my premium fee if it misses the deadline?",
      a: "Today it refunds the fee. Under the proposal, it could keep the fee and skip the deadline if it opens an investigation or audit, or the case is tied to a federal investigation or a civil action by the United States.",
    },
  ],
  sources: [
    {
      label: "Federal Register: Amending the Premium Processing Timeframe, proposed rule (91 FR 82691, December 15, 2026)",
      href: "https://www.federalregister.gov/documents/2026/12/15/2026-25482/amending-the-premium-processing-timeframe",
    },
    { label: "Regulations.gov: docket USCIS-2026-0562", href: "https://www.regulations.gov/docket/USCIS-2026-0562" },
    { label: "USCIS: How Do I Request Premium Processing?", href: "https://www.uscis.gov/forms/all-forms/how-do-i-request-premium-processing" },
  ],
  links: [
    { href: "/answers/what-is-uscis-premium-processing", label: "What is USCIS premium processing?" },
    { href: "/blog/eb1a-criteria", label: "EB-1A criteria, processing time and premium" },
    { href: "/blog/opt-premium-processing-2026", label: "OPT premium processing in 2026" },
    { href: "/processing-times/i-129", label: "Form I-129 processing times" },
  ],
};
