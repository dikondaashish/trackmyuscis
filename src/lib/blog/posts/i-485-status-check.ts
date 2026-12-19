/**
 * Facts read 2026-12-01: USCIS Form I-485 page (updated 07/24/2026; alert about the December 1, 2026
 * filing-location change with a grace period to January 4, 2027; edition 09/18/26; the fee isn't on
 * the page, it points to the fee schedule), USCIS "Adjustment of status" steps page, and the
 * filing-charts page (updated 11/27/2026: Dates for Filing for December 2026).
 * Processing times: saved USCIS data published November 20, 2026, checked November 24 (employment-based
 * 10.5 months at all field offices, 47 months at Service Center Operations for EB-4 and EB-5 only;
 * family-based 9.5 to 38.5 months across 90 field offices; asylum 36; refugee 31.5).
 * Demand: "i485 processing time" 10K–100K a month; "green card status" 10K–100K.
 */
import cover from "@/assets/blog/i-485-status-check.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const i485StatusCheck: BlogPost = {
  slug: "i-485-status-check",
  title: "I-485 status: how to check your green card application and what each step means",
  seoTitle: "I-485 Status Check and Processing Time (2026)",
  description:
    "Check your I-485 status with your receipt number, see USCIS's current green card processing times, and learn what each step means from biometrics to the card.",
  topic: "Green card",
  published: "2026-12-01",
  author: "kiran",
  updated: "2026-12-18",
  cover: {
    src: cover,
    alt: "A man and a woman at a round dining table look at a progress tracker on a laptop, with an envelope, a folder of papers and a small photo beside it",
  },
  answer:
    "To check your I-485 status, enter the 13-character receipt number from your receipt notice in USCIS Case Status Online, or sign in to your USCIS online account. USCIS's posted time for employment-based I-485s was 10.5 months at field offices, and family-based cases ranged from 9.5 to 38.5 months depending on the office, when we checked on November 24, 2026. In preference categories your case also can't be approved until your priority date is current in the Visa Bulletin.",
  takeaways: [
    "Your receipt number is three letters and 10 numbers, printed on your I-797C receipt notice.",
    "Employment-based I-485: **10.5 months** at all field offices (80% of cases), in USCIS data checked November 24, 2026.",
    "Family-based I-485: **9.5 to 38.5 months**, depending on your field office.",
    "A quiet status doesn't always mean a slow office. If your priority date isn't current, USCIS can't approve the case yet.",
    "USCIS changed where paper I-485s are mailed on December 1, 2026. Forms sent to the old address are accepted if postmarked by January 4, 2027.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your I-485 status",
      blocks: [
        checkSteps("I-485"),
        "USCIS also takes status questions by phone at its Contact Center, 800-375-5283. Have your receipt number ready. See [how to reach a person at USCIS](/blog/uscis-phone-number-live-person).",
      ],
    },
    {
      id: "processing-time",
      heading: "How long the I-485 takes",
      blocks: [
        "USCIS publishes a separate time for each kind of green card application, and for family cases a separate time for each field office.",
        {
          kind: "table",
          caption: "Form I-485 processing times",
          head: ["Type of application", "Office", "80% of cases finished within"],
          rows: [
            ["Employment-based (EB-1, EB-2, EB-3)", "All field offices", "10.5 months"],
            ["Employment-based (EB-4 and EB-5 only)", "Service Center Operations", "47 months"],
            ["Family-based", "Your field office", "9.5 to 38.5 months"],
            ["Based on asylum granted more than 1 year ago", "All field offices", "36 months"],
            ["Based on refugee admission more than 1 year ago", "All field offices", "31.5 months"],
          ],
          note: "USCIS data published November 20, 2026, checked November 24. Find your own office on our [I-485 processing time page](/processing-times/i-485) or in USCIS's [tool](https://egov.uscis.gov/processing-times/).",
        },
        "Each number shows how long 80% of recently finished cases took. Some finish sooner and one in five takes longer. Once your case is older than the posted time, you can ask USCIS about it. See [what to do about a delayed case](/answers/contact-uscis-about-delayed-case).",
        {
          kind: "callout",
          tone: "info",
          title: "The posted time leaves out the visa wait",
          text: "USCIS says its processing times don't include applications waiting for a visa number. If your priority date isn't earlier than the cut-off date in the Visa Bulletin, USCIS can't approve your application until a visa is available, however long the case has been pending. See the [December 2026 Visa Bulletin](/blog/december-2026-visa-bulletin).",
        },
      ],
    },
    {
      id: "steps",
      heading: "What happens after you file, step by step",
      blocks: [
        "USCIS lists these steps for an adjustment of status case. Your status message changes as you pass each one.",
        {
          kind: "steps",
          items: [
            {
              title: "Receipt",
              text: "USCIS accepts the application and sends a receipt notice (Form I-797C). If you filed at a lockbox, USCIS says your A-Number may come in a second notice a few days later.",
            },
            {
              title: "Biometrics appointment",
              text: "USCIS mails a notice with the date, time and place to give fingerprints, a photo and a signature. If you miss it without asking to reschedule, USCIS may deny the application. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
            },
            {
              title: "Interview, if USCIS needs one",
              text: "USCIS reviews each case to decide whether an interview is necessary. If it is, bring the originals of every document you sent, including passports and Form I-94, even if they've expired.",
            },
            {
              title: "Request for evidence, if something is missing",
              text: "The request says what's needed, where to send it and the deadline. USCIS may deny the application if you don't answer in time. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
            },
            {
              title: "Decision and card",
              text: "USCIS sends a written decision. After an approval, the green card is produced and mailed. See [New Card Is Being Produced](/blog/new-card-is-being-produced).",
            },
          ],
        },
      ],
    },
    {
      id: "statuses",
      heading: "What your I-485 status means",
      blocks: [
        "USCIS doesn't publish a glossary of status messages. This is our plain-language summary of the ones I-485 applicants usually see. Every message is on our [status explained](/status-explained) page.",
        [
          "**Case Was Received:** USCIS accepted the application. Your receipt notice is in the mail or in your online account.",
          "**Fingerprints Were Taken:** your biometrics are done. USCIS uses them to verify your identity and run background and security checks. The status often stays here for months.",
          "**Case Is Being Actively Reviewed:** an officer has the file. It doesn't mean a decision is days away. See [what this status means](/guides/case-is-being-actively-reviewed).",
          "**Request for Additional Evidence Was Sent:** answer by the deadline on the notice.",
          "**Interview Was Scheduled:** the notice with the date, time and office is on its way.",
          "**Case Was Transferred:** another office now has the case. Your receipt number stays the same, and USCIS mails a transfer notice.",
          "**Case Was Approved** then **New Card Is Being Produced:** your green card is being made and mailed.",
        ],
      ],
    },
    {
      id: "while-waiting",
      heading: "What to do while you wait",
      blocks: [
        [
          "**Work permit and travel document.** You can file [Form I-765](/forms/i-765) and [Form I-131](/forms/i-131) with the I-485 or afterwards. Check them with their own receipt numbers. See [how to check your EAD status](/blog/ead-status-check).",
          "**Watch the Visa Bulletin** if you're in a family or employment preference category. Your final action date decides when approval is possible.",
          "**Tell USCIS within 10 days if you move.** A missed interview or evidence notice can end the case. See [how to change your address](/answers/how-to-change-address-with-uscis).",
          "**Keep your medical exam safe.** If you filed online and uploaded Form I-693, USCIS says to keep the original and the civil surgeon's envelope until there's a final decision.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "Filing by mail in December 2026",
          text: "On December 1, 2026, USCIS changed the filing location for paper I-485s. It accepts forms sent to a previous location if they're postmarked on or before January 4, 2027. Check the Direct Filing Addresses page linked from USCIS's [Form I-485 page](https://www.uscis.gov/i-485) before you mail anything.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my I-485 status?",
      a: "Enter the 13-character receipt number from your I-797C receipt notice in USCIS Case Status Online, or sign in to your USCIS online account, which shows up to the last five actions on your case.",
    },
    {
      q: "How long does the I-485 take in 2026?",
      a: "It depends on the type of case and the office. In USCIS data checked November 24, 2026, employment-based cases took 10.5 months at field offices and family-based cases took 9.5 to 38.5 months depending on the field office, for 80% of cases.",
    },
    {
      q: "Why hasn't my I-485 status changed in months?",
      a: "Long quiet periods are normal after biometrics. In preference categories the case may also be waiting for your priority date to become current, and USCIS can't approve it before then.",
    },
    {
      q: "Does everyone get an I-485 interview?",
      a: "No. USCIS says its officials review each case to determine whether an interview is necessary. If one is scheduled, you get a notice with the date, time and location.",
    },
    {
      q: "Can I work while my I-485 is pending?",
      a: "Only with work authorization. You can apply for a work permit with Form I-765 based on the pending I-485, together with the application or later.",
    },
    {
      q: "Where do I mail Form I-485 now?",
      a: "USCIS changed the filing location on December 1, 2026. Use the Direct Filing Addresses page linked from the Form I-485 page. Forms sent to a previous location are accepted if postmarked by January 4, 2027.",
    },
  ],
  sources: [STATUS_SRC.i485, STATUS_SRC.adjustment, STATUS_SRC.filingCharts, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/blog/i-130-approved-i-485-still-pending", label: "I-130 approved but I-485 still pending" },
    { href: "/blog/i-765-approved-i-485-still-pending", label: "I-765 approved but I-485 still pending" },
    { href: "/blog/uscis-new-filing-addresses-december-2026", label: "New USCIS mailing addresses from December 1, 2026" },
    { href: "/processing-times/i-485", label: "Form I-485 processing time by office" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/guides/how-long-does-i-485-take", label: "How long I-485 processing takes" },
    { href: "/blog/december-2026-visa-bulletin", label: "December 2026 Visa Bulletin: every date and what moved" },
  ],
};
