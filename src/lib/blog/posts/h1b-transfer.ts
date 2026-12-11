/**
 * Facts read 2026-12-01: USCIS H-1B specialty occupations page, "Changing Employers or Employment
 * Terms with the Same Employer (Portability)" (start when the petition is properly filed or on the
 * requested start date, whichever is later; conditions; what happens on approval and denial; the
 * 60-day period; cap-exempt to cap-subject moves; concurrent employment; changes with the same
 * employer) and its alerts about the $100,000 payment. USCIS premium processing page (15 business
 * days for most I-129 classifications, H-1B listed). Form I-129 page (December 1, 2026 filing-location
 * change; the fee isn't on the page).
 * Processing times: saved USCIS data published November 20, 2026, checked November 24.
 * "Transfer" is the everyday word; USCIS calls it changing employers, or portability.
 * Demand: "h1b transfer" 1K–10K a month.
 */
import cover from "@/assets/blog/h1b-transfer.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const h1bTransfer: BlogPost = {
  slug: "h1b-transfer",
  title: "H-1B transfer: when you can start the new job and what can go wrong",
  seoTitle: "H-1B Transfer: When Can You Start the New Job?",
  description:
    "Changing H-1B employers? You can start once the new employer properly files the petition. The conditions, what happens if it's denied, and how long it takes.",
  topic: "Employment-based",
  published: "2026-12-01",
  author: "karthik",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A woman holding a folder shakes hands with a manager in a bright office, with a box of belongings on a chair and a laptop on the desk",
  },
  answer:
    "You can start working for a new H-1B employer as soon as they properly file a non-frivolous Form I-129 petition for you, or on the start date requested in that petition, whichever is later. You don't have to wait for approval. USCIS calls this portability. It applies only if you haven't worked without authorization since your last admission and the petition is filed before your authorized stay expires.",
  takeaways: [
    "Start date: the day the new petition is properly filed, or the requested start date, whichever is later.",
    "You must not have worked without authorization since your last admission to the U.S.",
    "The new petition must be filed before your period of authorized stay expires.",
    "If the new petition is denied, your right to work for the new employer ends with the denial.",
    "Moving from a cap-exempt employer to a cap-subject one means going through the H-1B cap.",
  ],
  sections: [
    {
      id: "when-to-start",
      heading: "When you can start the new job",
      blocks: [
        "There's no form called an H-1B transfer. The new employer files its own Form I-129 petition for you, and USCIS's portability rule lets you move before that petition is decided.",
        {
          kind: "table",
          caption: "H-1B portability, as USCIS describes it",
          head: ["Question", "What USCIS says"],
          rows: [
            ["When can I start?", "As soon as the new employer properly files a non-frivolous Form I-129, or on the requested start date, whichever is later"],
            ["What must be true?", "You haven't been employed without authorization since your last admission, and the petition is filed before your H-1B period of authorized stay expires"],
            ["How long can I work on it?", "Until USCIS makes a decision on the petition"],
            ["If it's approved", "You keep working for the new employer for the period on the new approval"],
            ["If it's denied", "Your authorization to work based on portability ends with the denial"],
          ],
          note: "Source: USCIS, [H-1B specialty occupations](https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations).",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Ask for the receipt notice",
          text: "The rule turns on the petition being properly filed. The new employer gets a receipt notice (Form I-797C) with a receipt number once USCIS accepts it. Ask for a copy before your first day, and use the number to follow the case. See [how to check your H-1B case status](/blog/h1b-case-status).",
        },
      ],
    },
    {
      id: "timeline",
      heading: "How long the petition takes",
      blocks: [
        "**New wage levels from February 9, 2027.** The new employer files a fresh Labor Condition Application, and DOL's final rule raises the prevailing wage levels for LCAs filed on or after that date, transfers included. See [the new H-1B wage levels](/blog/h1b-prevailing-wage-levels-2027).",
        {
          kind: "table",
          caption: "H-1B petition processing times (Form I-129)",
          head: ["Type of H-1B petition", "80% of cases finished within"],
          rows: [
            ["Extension of stay in the U.S.", "11.5 months"],
            ["Change of status in the U.S.", "5 months"],
            ["Visa to be issued abroad", "15 months"],
            ["With premium processing", "Action within 15 business days"],
          ],
          note: "USCIS data published November 20, 2026, checked November 24, at Service Center Operations. Ask the employer's attorney which type your petition is. See our [I-129 processing time page](/processing-times/i-129).",
        },
        "Premium processing is requested by the employer with Form I-907. USCIS lists H-1B among the classifications that get action within 15 business days. The fee is on USCIS's [fee schedule](https://www.uscis.gov/g-1055). More on [how premium processing works](/answers/what-is-uscis-premium-processing).",
      ],
    },
    {
      id: "if-denied",
      heading: "If the new petition is denied",
      blocks: [
        "This is the main risk of starting before approval. USCIS says:",
        [
          "**Your work authorization with the new employer ends** when the petition is denied.",
          "**You may go back to your previous employer** if your earlier period of authorized employment is still valid. In practice that depends on the old employer still having a job for you and not having withdrawn its petition.",
          "**The 60-day period may help.** USCIS says that if you stop working for your previous employer, you may have up to 60 consecutive days, or until your authorized validity period ends if that's sooner, to find new employment, change status or leave. See [the H-1B 60-day grace period](/blog/h1b-layoff-60-day-grace-period).",
        ],
        "Because a denial can leave you without a job or status, many people wait for approval, or ask the employer to use premium processing, before resigning. That's a personal decision; an immigration attorney can tell you how strong the petition is.",
      ],
    },
    {
      id: "cap",
      heading: "Do you go through the lottery again?",
      blocks: [
        [
          "**Cap-exempt to cap-subject.** If your current employer is cap-exempt, such as a university or a nonprofit research organization, and the new one isn't, USCIS says the new petition is subject to the H-1B cap. The new employer must first register you when the registration period opens, typically in March.",
          "**Already counted.** USCIS says that if you were previously counted toward the cap, you won't become subject to it again during the same H-1B validity period.",
          "**Keeping both jobs.** If you stay in the cap-exempt job, USCIS says you may also work for a cap-subject employer at the same time once they properly file a petition for concurrent employment.",
        ],
      ],
    },
    {
      id: "same-employer",
      heading: "Changing jobs with the same employer",
      blocks: [
        "USCIS says Form I-129 is also used to request new employment or a change in employment with your current employer. If they properly file a non-frivolous petition for the change, you're authorized to work under the new terms once it's filed, or on the requested start date, whichever is later.",
      ],
    },
    {
      id: "fees",
      heading: "Fees and the $100,000 payment",
      blocks: [
        "The employer pays the petition fees. USCIS's Form I-129 page doesn't list the amount; it points to the [fee schedule](https://www.uscis.gov/g-1055). A covered employer (50 or more U.S. employees, more than half of them in H-1B or L-1 status) pays the $4,000 9-11 Biometric Fee, listed on the fee schedule as the Public Law 114-113 fee. Since September 9, 2026, that includes every extension with the same employer; only an amended petition that doesn't extend the worker's stay skips it.",
        {
          kind: "callout",
          tone: "warning",
          title: "The $100,000 payment",
          text: "USCIS says the $100,000 payment from the September 2025 proclamation, which a September 2026 proclamation extended until September 21, 2027, applies to certain petitions for people who are outside the United States without a valid H-1B visa, or that request consular or port-of-entry notification. USCIS also reports that a federal court vacated its guidance on the payment on June 8, 2026, that it is complying with that order, and that it still plans to collect the payment if the order is lifted. Ask the new employer's attorney how this applies on the day your petition is filed.",
        },
        "One more thing for paper filings: USCIS changed the filing location for Form I-129 on December 1, 2026, and accepts petitions sent to a previous location if postmarked on or before January 4, 2027.",
      ],
    },
  ],
  faq: [
    {
      q: "Can I start working when my H-1B transfer is filed?",
      a: "Yes, if you qualify for portability. USCIS says you may begin working for the new employer as soon as they properly file a non-frivolous Form I-129, or on the requested start date, whichever is later.",
    },
    {
      q: "Do I need the H-1B transfer to be approved before I resign?",
      a: "The rule doesn't require it. But if the petition is denied, your authorization to work for the new employer ends, so many people wait for approval or use premium processing first.",
    },
    {
      q: "How long does an H-1B transfer take?",
      a: "USCIS's posted time for H-1B extension-of-stay petitions was 11.5 months for 80% of cases in data checked November 24, 2026. With premium processing USCIS takes action within 15 business days.",
    },
    {
      q: "What happens if my H-1B transfer is denied?",
      a: "Your work authorization based on portability ends with the denial. USCIS says you may continue with your previous employer if your earlier authorized employment is still valid.",
    },
    {
      q: "Does an H-1B transfer go through the lottery?",
      a: "Not if you were already counted toward the cap. If you're moving from a cap-exempt employer to a cap-subject one, the new petition is subject to the cap and needs a registration first.",
    },
    {
      q: "Can I transfer my H-1B after being laid off?",
      a: "Yes, if the new employer files before your authorized stay ends. After a layoff that is up to 60 consecutive days, or until your validity period ends if that's sooner.",
    },
  ],
  sources: [STATUS_SRC.h1bProclamationExtension, STATUS_SRC.biometricFeeRule, STATUS_SRC.h1b, STATUS_SRC.i129, STATUS_SRC.premium, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/blog/h1b-prevailing-wage-levels-2027", label: "New H-1B and PERM wage levels from February 9, 2027" },
    { href: "/blog/h1b-case-status", label: "H-1B case status: how to check it" },
    { href: "/blog/h1b-layoff-60-day-grace-period", label: "Laid off on H-1B: the 60-day grace period" },
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/processing-times/i-129", label: "Form I-129 processing time" },
  ],
};
