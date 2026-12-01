/**
 * Facts read 2026-12-01 in Chrome (travel.state.gov blocks automated reads):
 * - "NVC Timeframes": as of 30-Nov-26, creating cases received from USCIS on 2-Nov-26, reviewing
 *   documents submitted on 17-Sep-26, answering inquiries received on 21-Nov-26. Updated weekly. Covers
 *   immediate relative, employment preference and family preference cases only. The one-year contact
 *   requirement under INA 203(g).
 * - "Step 2: Begin National Visa Center (NVC) Processing": the Welcome Letter, CEAC, the twelve steps,
 *   visa limits and priority dates.
 * Also read: USCIS "Consular processing" (updated 07/20/2023): when to contact NVC, the visa packet,
 * the USCIS Immigrant Fee, the green card within 90 days of arrival.
 * The NVC dates change every week: when updating this post, reread the timeframes page and change
 * NVC_AS_OF and the three dates together.
 * Demand: "national visa center case status" and "nvc case status" 10K–100K a month.
 */
import cover from "@/assets/blog/nvc-case-status.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const NVC_AS_OF = "November 30, 2026";

export const nvcCaseStatus: BlogPost = {
  slug: "nvc-case-status",
  title: "NVC case status: how to check it and how long the National Visa Center takes",
  seoTitle: "NVC Case Status: Check It and Current Timeframes",
  description:
    "Check your National Visa Center case status in CEAC with your case number and invoice ID, see NVC's current timeframes, and learn each step to the interview.",
  topic: "Green card",
  published: "2026-12-01",
  author: "kiran",
  updated: "2026-12-01",
  cover: {
    src: cover,
    alt: "A father and daughter at a table sort papers into a folder beside a laptop showing a checklist with some items ticked",
  },
  answer: `To check your National Visa Center (NVC) case status, log in to the State Department's Consular Electronic Application Center (CEAC) with the case number and invoice ID from your NVC Welcome Letter. As of ${NVC_AS_OF}, NVC was creating cases it received from USCIS on November 2, 2026 and reviewing documents submitted on September 17, 2026. Your USCIS receipt number doesn't work in CEAC.`,
  takeaways: [
    "NVC status is checked in CEAC, not in USCIS Case Status Online.",
    "You log in with the **case number** and **invoice ID** from your NVC Welcome Letter.",
    `Case creation: as of ${NVC_AS_OF}, NVC was working on cases received from USCIS on November 2, 2026.`,
    `Document review: as of ${NVC_AS_OF}, NVC was reviewing documents submitted on September 17, 2026.`,
    "If you don't respond to NVC within one year of a notice that a visa is available, your petition can be terminated.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your NVC case status",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Wait for the Welcome Letter",
              text: "After USCIS approves the petition, it sends the case to NVC. NVC creates the case and sends a Welcome Letter by email or mail with your Case Number and Invoice ID.",
            },
            {
              title: "Log in to CEAC",
              text: "Use those two numbers at the [Consular Electronic Application Center](https://ceac.state.gov). The State Department says CEAC shows your most current case status and a list of any documents you still need to submit.",
            },
            {
              title: "Keep the letter",
              text: "NVC says to keep the Welcome Letter in a safe place, because you need its numbers to log in throughout the whole visa process.",
            },
            {
              title: "Before the case reaches NVC",
              text: "Until USCIS approves the petition, follow it with your USCIS receipt number. See [I-130 case status](/blog/i-130-case-status) or [I-140 status](/blog/i-140-status-check).",
            },
          ],
        },
      ],
    },
    {
      id: "timeframes",
      heading: "How long NVC takes right now",
      blocks: [
        "NVC doesn't publish a number of days. It publishes which date it has reached in each queue, and updates the page once a week.",
        {
          kind: "table",
          caption: `NVC timeframes as of ${NVC_AS_OF}`,
          head: ["Queue", "NVC is working on", "What it means for you"],
          rows: [
            ["Case creation", "Cases received from USCIS on November 2, 2026", "If USCIS sent your approved petition after that date, your Welcome Letter isn't due yet"],
            ["Case review", "Documents submitted on September 17, 2026", "If you submitted your documents after that date, NVC hasn't reviewed them yet"],
            ["Public inquiry form", "Inquiries received on November 21, 2026", "If you wrote after that date, wait for the answer before writing again"],
          ],
          note: "Source: U.S. Department of State, [NVC timeframes](https://travel.state.gov/content/travel/en/us-visas/immigrate/nvc-timeframes.html). These apply to immediate relative, employment preference and family preference cases. They don't apply to diversity visas, special immigrant visas, K fiancé visas or adoption cases.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Don't send duplicate inquiries",
          text: "NVC asks you to write again only if you haven't had a reply within its published timeframe. It says duplicate inquiries slow down its responses.",
        },
      ],
    },
    {
      id: "steps",
      heading: "The steps from approval to interview",
      blocks: [
        "The State Department lays out the immigrant visa process in twelve steps. NVC handles the middle ones.",
        {
          kind: "table",
          caption: "The immigrant visa process",
          head: ["Step", "What happens"],
          rows: [
            ["1", "Submit a petition (to USCIS)"],
            ["2", "NVC processing begins: case created, Welcome Letter sent"],
            ["3", "Pay fees"],
            ["4 and 5", "Affidavit of Support and financial documents"],
            ["6", "Online visa application (DS-260)"],
            ["7 to 9", "Collect, scan and submit civil documents"],
            ["10 and 11", "Prepare for and attend the interview at the embassy or consulate"],
            ["12", "After the interview"],
          ],
          note: "Source: U.S. Department of State, [Immigrant visa process](https://travel.state.gov/content/travel/en/us-visas/immigrate/the-immigrant-visa-process/step-1-submit-a-petition/step-2-begin-nvc-processing.html).",
        },
        "NVC reviews your case once you've paid all fees and submitted the Affidavit of Support, the financial documents, the DS-260 and your civil documents. It checks that everything needed to schedule the interview is there. Interviews then depend on the appointments the embassy or consulate offers, and NVC says it can't predict when a case will be scheduled.",
      ],
    },
    {
      id: "priority-date",
      heading: "Why some cases wait at NVC for years",
      blocks: [
        "In categories with yearly limits, an approved petition doesn't mean a visa is available. The State Department says availability depends on your priority date, the date your petition was filed, and on how many people are ahead of you in your category and country.",
        [
          "**Check the Visa Bulletin each month.** NVC tries to contact everyone when their visa number becomes available, but you can check yourself. See the [December 2026 Visa Bulletin](/blog/december-2026-visa-bulletin).",
          "**If your date is current and NVC hasn't contacted you,** the State Department asks you to let NVC know.",
          "**Immediate relatives of U.S. citizens** (spouses, unmarried children under 21 and parents) aren't subject to these yearly limits.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "The one-year rule",
          text: "Under section 203(g) of the Immigration and Nationality Act, a petition is terminated if the applicant doesn't apply for an immigrant visa within one year of being notified that a visa is available. NVC says that if you don't respond to its notices within one year, you risk losing the petition and its benefits, such as your priority date.",
        },
      ],
    },
    {
      id: "contact",
      heading: "When to contact NVC",
      blocks: [
        "USCIS says you don't need to contact NVC about your petition; it will contact you for what it needs. You should contact it if:",
        ["You change your address.", "You were under 21 and have now turned 21.", "Your marital status changes."],
        "These changes can affect your eligibility or visa availability. Use NVC's public inquiry form, which is linked from its timeframes page.",
      ],
    },
    {
      id: "after-visa",
      heading: "After the visa is issued",
      blocks: [
        [
          "**The visa packet.** If the consular officer gives you a sealed packet, USCIS says not to open it. You hand it to the Customs and Border Protection officer when you arrive.",
          "**The USCIS Immigrant Fee.** USCIS uses it to process your packet and produce your green card. It encourages you to pay online after you receive the packet and before you travel.",
          "**The green card.** It's mailed after you arrive. If it hasn't come within 90 days of your arrival, USCIS says to call 800-375-5283 or report it online. See [New Card Is Being Produced](/blog/new-card-is-being-produced).",
        ],
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my NVC case status?",
      a: "Log in to the Consular Electronic Application Center (CEAC) at ceac.state.gov with the case number and invoice ID from your NVC Welcome Letter.",
    },
    {
      q: "How long does NVC take to create a case?",
      a: `NVC publishes the date it has reached, not a number of days. As of ${NVC_AS_OF}, it was working on cases received from USCIS on November 2, 2026.`,
    },
    {
      q: "How long does NVC take to review documents?",
      a: `As of ${NVC_AS_OF}, NVC was reviewing documents submitted on September 17, 2026. It updates this date every week.`,
    },
    {
      q: "Can I use my USCIS receipt number to check NVC status?",
      a: "No. CEAC uses the NVC case number and invoice ID from your Welcome Letter. The USCIS receipt number works only in USCIS Case Status Online.",
    },
    {
      q: "I haven't received my NVC Welcome Letter. What should I do?",
      a: "Compare the date USCIS approved your petition with NVC's case creation date. If NVC has passed that date and you've heard nothing, use NVC's public inquiry form.",
    },
    {
      q: "What happens if I don't respond to NVC?",
      a: "If you don't respond to NVC's notices within one year of being told a visa is available, your petition can be terminated and you lose its benefits, including your priority date.",
    },
  ],
  sources: [STATUS_SRC.nvcTimeframes, STATUS_SRC.nvcProcessing, STATUS_SRC.ceac, STATUS_SRC.consular],
  links: [
    { href: "/blog/i-130-case-status", label: "I-130 case status: check a family petition" },
    { href: "/blog/december-2026-visa-bulletin", label: "December 2026 Visa Bulletin: every date and what moved" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
    { href: "/blog/i-140-status-check", label: "I-140 status: how to check it" },
  ],
};
