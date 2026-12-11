/**
 * Facts read 2026-11-28: USCIS H-1B page and registration page (both updated 09/21/2026), Form I-129
 * page and premium processing page (both updated 11/10/2026). The pages give no premium fee or I-129
 * fee amounts (they point to the fee schedule), so the post links instead of quoting. The $100,000
 * payment guidance was vacated by a court (D. Mass., June 8, 2026); the post reports only what USCIS's
 * page says. Processing times: saved USCIS data checked 2026-11-24.
 * Demand: "h1b case status" 10K–100K a month (Keyword Planner, US).
 */
import cover from "@/assets/blog/h1b-case-status.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const h1bCaseStatus: BlogPost = {
  slug: "h1b-case-status",
  title: "H-1B case status: how to check your petition and what each stage means",
  seoTitle: "H-1B Case Status: How to Check Your Petition (2026)",
  description:
    "Check your H-1B case status with the receipt number from your employer, read registration and petition statuses, and see processing and premium times.",
  topic: "Employment-based",
  published: "2026-11-28",
  author: "karthik",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A software engineer at a standing desk checks a petition timeline on a monitor, with an employee badge on a lanyard and a notice envelope beside the keyboard",
  },
  answer:
    "Your employer files the H-1B petition (Form I-129) and receives the receipt notice, so ask your employer or its attorney for the 13-character receipt number. Enter it in USCIS Case Status Online to see the last action on the petition. USCIS's posted times for H-1B petitions ranged from 5 to 15 months by type when we checked on November 24, 2026, and premium processing brings that down to action within 15 business days.",
  takeaways: [
    "The employer is the petitioner. The receipt number comes from your employer or its attorney.",
    "Lottery registrations show their own statuses in the employer's account: Submitted, Selected, Not Selected, Denied or Invalidated.",
    "Posted times on November 24, 2026: **5 months** for a change of status, **11.5 months** for an extension, **15 months** when the visa is issued abroad.",
    "Premium processing gives action within 15 business days, and only the employer can request it.",
    "An approval notice is not a visa. A worker abroad still needs a visa to enter.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your H-1B case status",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Get the receipt number from your employer",
              text: "USCIS says the employer or its agent files Form I-129, so the receipt notice (Form I-797C) goes to them. Ask for the receipt number: three letters and 10 numbers. [What is a receipt number?](/answers/what-is-a-uscis-receipt-number)",
            },
            {
              title: "Enter it in Case Status Online",
              text: "USCIS's tool shows the last action taken on the petition and the next steps, if there are any. Leave out dashes but keep any other characters.",
            },
            {
              title: "Check your dependents' cases too",
              text: "A spouse's or child's Form I-539 (H-4) has its own receipt number. USCIS decides it together with the I-129 when they're filed together.",
            },
            {
              title: "Keep them in one place",
              text: "[Track your case](/#track) in a free TrackMyUSCIS account to follow your H-1B petition and your family's cases and read what each status means.",
            },
          ],
        },
      ],
    },
    {
      id: "registration",
      heading: "Before the petition: registration statuses",
      blocks: [
        "For cap-subject H-1Bs, your employer first registers you online. These statuses appear in the employer's USCIS account, not in Case Status Online:",
        {
          kind: "table",
          caption: "H-1B registration statuses",
          head: ["Status", "What USCIS says it means"],
          rows: [
            ["Submitted", "The registration has been submitted and is eligible for selection."],
            ["Selected", "Selected to file an H-1B cap petition."],
            ["Not Selected", "Not eligible to file an H-1B cap petition based on this registration."],
            ["Denied", "The registration was found invalid, for example for duplicate registrations or invalid passport information."],
            ["Invalidated - Failed Payment", "The payment method was declined, not reconciled or otherwise invalid."],
          ],
          note: "Source: USCIS, [H-1B electronic registration process](https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process). USCIS says unselected registrants aren't notified until it has determined the cap was reached.",
        },
      ],
    },
    {
      id: "statuses",
      heading: "Petition statuses, in plain words",
      blocks: [
        "USCIS doesn't publish a glossary of status messages. This is our summary of what H-1B petitions usually show. Every message is on our [status explained](/status-explained) page.",
        [
          "**Case Was Received:** USCIS accepted the petition and the fees.",
          "**Case Is Being Actively Reviewed:** it's with an officer or in the queue. See [what this status means](/guides/case-is-being-actively-reviewed).",
          "**Request for Additional Evidence Was Sent:** USCIS wants more documents from your employer, often about the job or your degree. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
          "**Response To USCIS' Request For Evidence Was Received:** USCIS has the reply and review continues.",
          "**Case Was Approved:** an approval notice (Form I-797) goes to your employer. Ask for your copy. See [what Form I-797 is](/answers/what-is-form-i-797).",
        ],
      ],
    },
    {
      id: "processing-times",
      heading: "H-1B processing times",
      blocks: [
        {
          kind: "table",
          caption: "Form I-129 H-1B processing time, 80% of cases finished within",
          head: ["Petition type", "Months"],
          rows: [
            ["Change of status in the U.S.", "5"],
            ["Extension of stay in the U.S.", "11.5"],
            ["Visa to be issued abroad", "15"],
          ],
          note: "Service Center Operations. USCIS data published November 20, 2026, checked November 24. See the current numbers on our [I-129 processing time page](/processing-times/i-129).",
        },
        "USCIS counts the time from the received date to the first decision, which may include the days spent answering a request for evidence.",
      ],
    },
    {
      id: "premium",
      heading: "Premium processing for H-1B",
      blocks: [
        [
          "**Timeframe:** 15 business days for most classifications, including H-1B. The clock starts when USCIS receives a properly completed Form I-907.",
          "**What \"action\" means:** an approval, a denial, a notice of intent to deny or a request for evidence, or opening a fraud investigation. It isn't a promise of approval.",
          "**If USCIS asks for evidence,** the clock stops and resets when it gets the response.",
          "**If USCIS misses the deadline,** it refunds the premium fee.",
          "**Who can ask:** the employer. USCIS says the beneficiary cannot sign or file Form I-907. To add it to a pending petition, the employer files Form I-907 with a copy of the I-129 receipt notice.",
        ],
        "The fee is on USCIS's [fee schedule](https://www.uscis.gov/g-1055). More on [how premium processing works](/answers/what-is-uscis-premium-processing).",
      ],
    },
    {
      id: "after-approval",
      heading: "After approval, and if you change jobs",
      blocks: [
        [
          "**An approval isn't a visa.** USCIS says evidence of a petition approval is not a visa. If you're abroad and need one, you apply at a U.S. consulate and then ask CBP for admission.",
          "**How long it lasts:** up to 3 years at first, extendable to a total of 6 years in general.",
          "**Changing employers:** USCIS says you may begin working for the new employer as soon as it properly files a non-frivolous Form I-129 for you, if it's filed before your authorized stay expires.",
          "**If your job ends:** USCIS describes a grace period of up to 60 consecutive days, or until the end of your authorized stay if that's shorter.",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "The $100,000 payment",
          text: "USCIS's H-1B page says certain petitions filed on or after September 21, 2025 for workers outside the U.S. without a valid H-1B visa must include an additional $100,000 payment. A September 2026 proclamation extended that rule until September 21, 2027. It also reports that a federal court vacated the guidance implementing it on June 8, 2026, that DHS is complying with the order, and that DHS still plans to collect the payment if the order is lifted. Ask your employer's attorney how this applies to you.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my H-1B case status?",
      a: "Get the 13-character receipt number from your employer or its attorney and enter it in USCIS Case Status Online. It shows the last action on the petition.",
    },
    {
      q: "Why don't I have my H-1B receipt number?",
      a: "Because your employer is the petitioner. USCIS sends the receipt notice to the employer or its attorney, so ask them for the number or a copy of the notice.",
    },
    {
      q: "How long does H-1B processing take in 2026?",
      a: "USCIS's posted times were 5 months for a change of status, 11.5 months for an extension and 15 months when the visa is issued abroad, in data published November 20, 2026. Premium processing gives action within 15 business days.",
    },
    {
      q: "Can I request premium processing for my own H-1B?",
      a: "No. USCIS says the beneficiary cannot sign or file Form I-907. Your employer has to request it.",
    },
    {
      q: "Can I start a new job while my H-1B transfer is pending?",
      a: "USCIS says you may begin working for the new employer as soon as it properly files a non-frivolous Form I-129 petition for you, as long as it's filed before your authorized stay expires.",
    },
    {
      q: "How do I know if I was selected in the H-1B lottery?",
      a: "Your employer's USCIS account shows the registration status. \"Selected\" means the employer may file an H-1B cap petition for you.",
    },
  ],
  sources: [STATUS_SRC.h1bProclamationExtension, STATUS_SRC.h1b, STATUS_SRC.h1bRegistration, STATUS_SRC.i129, STATUS_SRC.premium, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/forms/i-129", label: "Form I-129: petition for a temporary worker" },
    { href: "/processing-times/i-129", label: "Form I-129 processing time" },
    { href: "/blog/h4-ead-2026", label: "H-4 EAD in 2026" },
    { href: "/blog/i-140-status-check", label: "I-140 status: how to check it" },
  ],
};
