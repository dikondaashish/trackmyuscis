/**
 * Facts read 2026-11-28: USCIS Form N-400 page (updated 06/16/2026, fees $760 paper / $710 online /
 * $380 reduced) and "10 steps to naturalization" (updated 09/10/2025). Which civics test version
 * applies wasn't confirmed, so the post doesn't say. Processing times: saved USCIS data checked
 * 2026-12-19 (90 field offices, 12 to 20.5 months). Demand: "n400 case status" 100–1K a month, and
 * "uscis naturalization case status" is one of the largest searches; Search Console shows "how to
 * check naturalization status" at position 10 and "n400 processing time san jose" at 9.
 */
import cover from "@/assets/blog/n-400-case-status.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const n400CaseStatus: BlogPost = {
  slug: "n-400-case-status",
  title: "N-400 case status: how to check your citizenship application, step by step",
  seoTitle: "N-400 Case Status: Check Your Citizenship Application",
  description:
    "Check your N-400 status with your receipt number, see what each step means from biometrics to the oath, and compare USCIS processing times by field office.",
  topic: "Citizenship",
  published: "2026-11-28",
  author: "charlie",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A woman holds a small folded certificate and smiles at a five-step progress tracker on her laptop, with a study booklet and a pen on the desk",
  },
  answer:
    "To check your N-400 status, enter the 13-character receipt number from your receipt notice in USCIS Case Status Online, or sign in to the USCIS online account you filed with. A citizenship case moves through five points: receipt, biometrics, interview and test, decision, and the oath ceremony. USCIS's posted N-400 processing times ranged from 12 to 20.5 months depending on the field office when we checked on December 19, 2026.",
  takeaways: [
    "Use your receipt number in Case Status Online, or your USCIS online account.",
    "The steps are receipt, biometrics, interview with the English and civics test, decision, oath.",
    "Posted processing times ran from **12 to 20.5 months** by field office on December 19, 2026.",
    "Your N-400 receipt notice extends your green card for 2 years from its \"Card Expires\" date.",
    "You aren't a citizen until you take the Oath of Allegiance.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your N-400 status",
      blocks: [checkSteps("N-400")],
    },
    {
      id: "steps",
      heading: "The steps your status moves through",
      blocks: [
        {
          kind: "table",
          caption: "From filing to citizenship",
          head: ["Step", "What happens"],
          rows: [
            ["Case received", "USCIS accepts the N-400 and sends a receipt notice."],
            ["Biometrics", "USCIS takes fingerprints and a photo, unless it waives this. The photo may be used on your certificate."],
            ["Interview", "USCIS schedules it once preliminary processing is complete. It includes the English and civics test."],
            ["Decision", "Granted, continued or denied (see below)."],
            ["Oath ceremony", "You take the Oath of Allegiance and receive your Certificate of Naturalization."],
          ],
          note: "Source: USCIS, [10 steps to naturalization](https://www.uscis.gov/citizenship/learn-about-citizenship/10-steps-to-naturalization).",
        },
        "After biometrics, the status often stays the same for months until the interview is scheduled. That's normal. See [what happens after biometrics](/guides/what-happens-after-biometrics) and [why a status may not change](/answers/why-has-my-uscis-case-status-not-changed).",
      ],
    },
    {
      id: "processing-times",
      heading: "N-400 processing times by field office",
      blocks: [
        "USCIS posts a separate time for each field office. These are examples from the data published December 15, 2026:",
        {
          kind: "table",
          caption: "N-400 processing time, 80% of cases finished within",
          head: ["Field office", "Months"],
          rows: [
            ["New York City, NY", "12.5"],
            ["Houston, TX", "13"],
            ["Miami, FL", "14"],
            ["Seattle, WA", "14.5"],
            ["Chicago, IL", "15"],
            ["Los Angeles, CA", "15.5"],
            ["Dallas, TX", "15.5"],
            ["San Francisco, CA", "16.5"],
            ["Atlanta, GA", "17"],
            ["San Jose, CA", "17.5"],
          ],
          note: "Across all 90 offices the range was 12 months (Burlington, VT; Charleston, SC; Montgomery, AL; San Juan, PR) to 20.5 months (Lawrence, MA). Checked December 19, 2026. Find your office on our [N-400 processing time page](/processing-times/n-400).",
        },
      ],
    },
    {
      id: "decision",
      heading: "After the interview: granted, continued or denied",
      blocks: [
        [
          "**Granted:** USCIS may approve your application if the record shows you're eligible.",
          "**Continued:** USCIS needs something more. It may be missing evidence or documents, or you may need to retake the English or civics test.",
          "**Denied:** USCIS will deny the application if the record shows you aren't eligible.",
        ],
        "USCIS says you may be able to take the oath on the same day as your interview. If not, it mails you a notice with the date, time and place. If you filed online, the notice also appears in your account.",
        {
          kind: "callout",
          tone: "tip",
          title: "Before the ceremony",
          text: "Complete the questionnaire on Form N-445, Notice of Naturalization Oath Ceremony. At the ceremony you check in, hand in your green card, take the oath, and should check your Certificate of Naturalization for errors before you leave.",
        },
      ],
    },
    {
      id: "green-card",
      heading: "Your green card while you wait",
      blocks: [
        "USCIS says that after you properly file, your N-400 receipt notice automatically extends your green card for **2 years** from the \"Card Expires\" date on the card. Show the notice together with the card. If you lose the receipt notice, you generally have to file Form I-90 to renew an expiring card. See [green card renewal](/blog/green-card-renewal-i-90).",
      ],
    },
    {
      id: "fees",
      heading: "N-400 fees",
      blocks: [
        {
          kind: "table",
          caption: "Form N-400 filing fee",
          head: ["How you file", "Fee"],
          rows: [
            ["Online", "$710"],
            ["Paper", "$760"],
            ["Reduced fee (paper only, with supporting documents)", "$380"],
            ["Fee waiver (paper only, with Form I-912 or a written request)", "$0"],
          ],
          note: "Source: USCIS, [Form N-400](https://www.uscis.gov/n-400), read November 28, 2026. Confirm on the [fee schedule](https://www.uscis.gov/g-1055) before you pay.",
        },
        "You may file up to 90 calendar days before you complete your continuous residence requirement. Our [citizenship date calculator](/citizenship-date-calculator) works out that day for you, with your trips abroad counted.",
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my N-400 case status?",
      a: "Enter the 13-character receipt number from your receipt notice in USCIS Case Status Online, or sign in to your USCIS online account, which shows up to the last five actions on your case.",
    },
    {
      q: "How long does the N-400 take in 2026?",
      a: "It depends on your field office. USCIS's posted times ranged from 12 to 20.5 months for 80% of cases in data published December 15, 2026.",
    },
    {
      q: "What does \"continued\" mean after my citizenship interview?",
      a: "USCIS needs something more before deciding: additional evidence, the correct documents, or a retake of the English or civics test.",
    },
    {
      q: "Can I take the oath the same day as my interview?",
      a: "Sometimes. USCIS says you may be able to join a ceremony the same day. If not, it mails you a notice with the date, time and location.",
    },
    {
      q: "Is my green card still valid while my N-400 is pending?",
      a: "USCIS says the N-400 receipt notice automatically extends your green card for 2 years from the Card Expires date. Present the notice with the card.",
    },
    {
      q: "How much does the N-400 cost?",
      a: "$710 online or $760 on paper. A reduced fee of $380 and a fee waiver are available to those who qualify, and both must be filed on paper.",
    },
  ],
  sources: [STATUS_SRC.n400, STATUS_SRC.tenSteps, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/forms/n-400", label: "Form N-400: apply for citizenship" },
    { href: "/blog/new-n-400-form-social-media", label: "The new N-400 form (edition 01/30/26)" },
    { href: "/processing-times/n-400", label: "Form N-400 processing time by office" },
    { href: "/guides/what-happens-after-biometrics", label: "What happens after biometrics" },
    { href: "/answers/why-has-my-uscis-case-status-not-changed", label: "Why hasn't my case status changed?" },
  ],
};
