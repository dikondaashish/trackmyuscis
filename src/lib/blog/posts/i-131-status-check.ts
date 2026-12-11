/**
 * Facts read 2026-12-01: USCIS Form I-131 page (alerts: December 1, 2026 filing-location change with a
 * grace period to January 4, 2027; only the 04/22/26 edition accepted from December 21, 2026; the
 * August 13, 2026 BIA decision Matter of Delcarmen-Lara on leaving with advance parole) and USCIS
 * "Travel documents" (updated 08/21/2026). The body of the travel documents page still describes the
 * older Matter of Arrabally rule that the alert says was overruled, so the post follows the alert.
 * Processing times: saved USCIS data published November 20, 2026, checked November 24 (advance parole
 * 16 months, reentry permit or refugee travel document 16.5 months, Service Center Operations).
 * Demand: "advance parole processing time" 1K–10K a month and rising.
 */
import cover from "@/assets/blog/i-131-status-check.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const i131StatusCheck: BlogPost = {
  slug: "i-131-status-check",
  title: "I-131 status: how to check your advance parole or travel document, and when it's safe to travel",
  seoTitle: "I-131 Status Check: Advance Parole Processing Time",
  description:
    "Check your I-131 status with your receipt number, see USCIS's processing time for advance parole and reentry permits, and learn the travel risks first.",
  topic: "Green card",
  published: "2026-12-01",
  author: "kiran",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A woman sits on a sofa beside a packed suitcase checking a tracker on her phone, with a travel booklet on the table and a plane in the sky",
  },
  answer:
    "To check your I-131 status, enter the 13-character receipt number from your receipt notice in USCIS Case Status Online, or sign in to your USCIS online account. USCIS's posted time was 16 months for advance parole and 16.5 months for a reentry permit or refugee travel document when we checked on November 24, 2026. If your green card application is pending, don't leave the U.S. before the document is approved: USCIS says it will deny the application in most cases.",
  takeaways: [
    "Your receipt number is three letters and 10 numbers, printed on the I-797C notice for your I-131.",
    "Advance parole: **16 months**. Reentry permit or refugee travel document: **16.5 months** (80% of cases, checked November 24, 2026).",
    "Leaving while your I-485 is pending without advance parole usually means USCIS denies the I-485.",
    "An approved document doesn't guarantee reentry. A CBP officer decides at the airport or border.",
    "From December 21, 2026, USCIS accepts only the 04/22/26 edition of Form I-131.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your I-131 status",
      blocks: [
        checkSteps("I-131"),
        "If you filed the I-131 with a green card application, it has its own receipt number. Use that one, not the I-485 number.",
      ],
    },
    {
      id: "processing-time",
      heading: "How long the I-131 takes",
      blocks: [
        {
          kind: "table",
          caption: "Form I-131 processing times",
          head: ["Document", "Office", "80% of cases finished within"],
          rows: [
            ["Advance parole", "Service Center Operations", "16 months"],
            ["Reentry permit or refugee travel document", "Service Center Operations", "16.5 months"],
          ],
          note: "USCIS data published November 20, 2026, checked November 24. See the current number on our [I-131 processing time page](/processing-times/i-131) or in USCIS's [tool](https://egov.uscis.gov/processing-times/).",
        },
        "USCIS says you generally need to apply for and get a travel document before you leave, and asks you to consider its processing times before planning a trip. With times this long, apply well before you expect to travel.",
        {
          kind: "callout",
          tone: "tip",
          title: "If you must travel urgently",
          text: "USCIS points people in the U.S. with an urgent need to travel to its expedite request and emergency travel pages. See [how a USCIS expedite request works](/blog/uscis-expedite-request).",
        },
      ],
    },
    {
      id: "which-document",
      heading: "Which travel document is which",
      blocks: [
        {
          kind: "table",
          caption: "Documents requested with Form I-131",
          head: ["Document", "Who it's for", "What USCIS says it does"],
          rows: [
            ["Advance parole", "Most often people with a pending green card (I-485) or asylum application", "Lets you travel back to the U.S. without applying for a visa. It doesn't replace your passport."],
            ["Reentry permit", "Permanent or conditional residents who will be abroad one year or more", "Lets you apply for admission without getting a returning resident visa."],
            ["Refugee travel document", "People with refugee or asylee status, and residents who got green cards that way", "Required to return if you have refugee or asylee status and no green card."],
            ["TPS travel authorization", "People with Temporary Protected Status", "Lets you travel back and, if eligible, be admitted into TPS."],
          ],
          note: "Source: USCIS, [Travel documents](https://www.uscis.gov/green-card/green-card-processes-and-procedures/travel-documents).",
        },
      ],
    },
    {
      id: "before-you-travel",
      heading: "Before you travel: the risks USCIS warns about",
      blocks: [
        { kind: "callout", tone: "warning", title: "Advance parole and unlawful presence", text: "Since the Board of Immigration Appeals' decision in Matter of Delcarmen-Lara on August 13, 2026, leaving on advance parole counts as a departure for the 3- and 10-year unlawful presence bars. If you've ever had more than 180 days of unlawful presence, read [advance parole after Delcarmen-Lara](/blog/advance-parole-travel-delcarmen-lara) before you travel." },
        "USCIS's travel documents page says travel outside the United States may have severe immigration-related consequences. These are the ones that catch people out:",
        [
          "**Pending green card application.** If you leave while your I-485 is pending without first getting advance parole, USCIS says it will deny the case unless you fit a narrow exception for people in certain nonimmigrant statuses.",
          "**Pending asylum application.** If you leave without advance parole, USCIS will assume you abandoned the application.",
          "**Pending change of status (Form I-539).** USCIS generally treats it as abandoned if you leave before a decision, and advance parole doesn't prevent that.",
          "**Reentry isn't guaranteed.** Even with the right document, a U.S. Customs and Border Protection officer makes the final decision at the airport or border.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "New since August 13, 2026: unlawful presence and advance parole",
          text: "USCIS reports that a Board of Immigration Appeals decision that day, Matter of Delcarmen-Lara, changed the rule: leaving the U.S. with an advance parole document now counts as a departure for the 3-year and 10-year bars. USCIS says people who have built up more than 180 days of unlawful presence may be found inadmissible when they return. If you have ever been out of status, talk to a licensed immigration attorney before you travel. [Find an immigration lawyer](/lawyers).",
        },
      ],
    },
    {
      id: "statuses",
      heading: "What your I-131 status means",
      blocks: [
        "USCIS doesn't publish a glossary of status messages. This is our plain-language summary of the ones I-131 applicants usually see. Every message is on our [status explained](/status-explained) page.",
        [
          "**Case Was Received:** USCIS accepted the application. The receipt notice is in the mail or in your online account.",
          "**Fingerprints Were Taken** or a biometrics notice: USCIS has, or is collecting, your fingerprints and photo. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
          "**Request for Additional Evidence Was Sent:** answer by the deadline on the notice. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
          "**Case Was Approved:** the document is granted. Wait until you have it in hand before you leave.",
          "**Card Was Mailed To Me** or a document-mailed message: it's on its way to the address on your application.",
        ],
      ],
    },
    {
      id: "filing-changes",
      heading: "Filing changes in December 2026",
      blocks: [
        {
          kind: "table",
          caption: "Form I-131 changes to know before you file",
          head: ["Change", "Date", "What USCIS says"],
          rows: [
            ["Mailing address", "December 1, 2026", "The filing location changed. Forms sent to a previous location are accepted if postmarked on or before January 4, 2027."],
            ["Form edition", "December 21, 2026", "Only the 04/22/26 edition is accepted from this date. Until then the 01/20/25 edition is also accepted."],
            ["Online filing", "Now", "Available only for certain application types. Filing online under the wrong category can lead to a denial with no refund."],
          ],
          note: "Source: USCIS, [Form I-131](https://www.uscis.gov/i-131). The fee is on the [fee schedule](https://www.uscis.gov/g-1055).",
        },
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my I-131 status?",
      a: "Enter the 13-character receipt number from your I-797C receipt notice in USCIS Case Status Online, or sign in to your USCIS online account, which shows up to the last five actions on your case.",
    },
    {
      q: "How long does advance parole take in 2026?",
      a: "USCIS's posted time was 16 months for 80% of cases at Service Center Operations, in data published November 20, 2026 and checked November 24.",
    },
    {
      q: "Can I travel while my I-131 is pending?",
      a: "If your green card application is pending and you leave before advance parole is approved, USCIS says it will deny the I-485 unless you fit a narrow exception for certain nonimmigrant statuses.",
    },
    {
      q: "Does advance parole guarantee I can come back?",
      a: "No. USCIS says a Customs and Border Protection officer makes the final decision at the airport or border. Since August 13, 2026, leaving with advance parole can also trigger the unlawful presence bars for people with more than 180 days of unlawful presence.",
    },
    {
      q: "Do I need a reentry permit?",
      a: "USCIS says permanent or conditional residents should apply for one if they will be outside the United States for one year or more.",
    },
    {
      q: "Which edition of Form I-131 should I use?",
      a: "The 04/22/26 edition. From December 21, 2026, USCIS rejects earlier editions.",
    },
  ],
  sources: [STATUS_SRC.i131, STATUS_SRC.travelDocuments, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/blog/advance-parole-travel-delcarmen-lara", label: "Advance parole after Matter of Delcarmen-Lara" },
    { href: "/processing-times/i-131", label: "Form I-131 processing time" },
    { href: "/forms/i-131", label: "Form I-131: travel documents" },
    { href: "/blog/i-485-status-check", label: "I-485 status: check your green card application" },
    { href: "/blog/uscis-expedite-request", label: "USCIS expedite request: who qualifies" },
  ],
};
