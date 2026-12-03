/**
 * Facts read 2026-12-03 on uscis.gov:
 * - "Form I-797: Types and Functions" (updated 01/24/2025): I-797, 797A, 797B, 797C, 797D, 797E and
 *   797F and what each is issued for; Form I-797 is not a form you fill out.
 * - Form I-824 page and instructions (04/01/24): use it for further action on an approved
 *   application or petition; not for pending or denied cases, corrections of errors, a copy of an
 *   approved I-485 or N-400 for your records, or replacement EADs, I-94s or green cards.
 * - Fee schedule G-1055 (edition 11/30/26): Form I-824 $590 for general filing.
 * What happens after approval, by form, repeats what our status-check posts already checked
 * (I-130, I-140, H-1B, EAD, I-485, I-751, N-400, I-131, I-90; see each post's header). The 36-month
 * I-90 receipt extension comes from green-card-renewal-i-90.
 * Search Console (28 days to 2026-12-01): i797, i-797, form i-797, form i 797, i 797 reached us at
 * positions 59 to 88 (the answer page). Keyword Planner: i797 approval notice 1K–10K, i-797 notice
 * 100–1K a month. Google's "People also ask" for "i-797 approval notice" asks how long after approval
 * the card comes and how to get a copy.
 */
import cover from "@/assets/blog/form-i-797-notice.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const SRC = {
  types: { label: "USCIS: Form I-797: Types and Functions", href: "https://www.uscis.gov/forms/filing-guidance/form-i-797-types-and-functions" },
  i824: { label: "USCIS: Form I-824, Application for Action on an Approved Application or Petition", href: "https://www.uscis.gov/i-824" },
};

export const formI797Notice: BlogPost = {
  slug: "form-i-797-notice",
  title: "Form I-797 notice: every type explained, and what happens after approval",
  seoTitle: "I-797 Notice Types (797A, 797B, 797C) and Next Steps",
  description:
    "What your I-797 notice means: approval, receipt, RFE and card notices explained, how to read the dates on it, what comes next for each form, and how to replace one.",
  topic: "Case status",
  published: "2026-12-03",
  author: "charlie",
  updated: "2026-12-03",
  cover: {
    src: cover,
    alt: "A woman at home reads a notice with a large check mark, an opened envelope in her other hand and a phone on the table showing completed steps",
  },
  answer:
    "Form I-797, Notice of Action, is the letter USCIS mails about your case. You never fill it out. An I-797 or I-797B usually means approval, an I-797A is an approval that also gives you a new I-94, an I-797C is a receipt or appointment notice, and an I-797E asks for more evidence. What comes after an approval depends on the form: a card, a visa interview, an oath ceremony or nothing more to do.",
  takeaways: [
    "Look at the top of the notice: the type (797, 797A, 797C…) and the line \"Notice Type\" tell you what it is.",
    "**I-797C isn't an approval.** It's a receipt, an appointment or a transfer notice.",
    "An I-797A has an I-94 at the bottom: that's your new authorized stay.",
    "The received date is the date to compare with USCIS processing times. The priority date is your place in the Visa Bulletin line.",
    "Lost an approval notice? A duplicate generally takes Form I-824, which costs $590.",
  ],
  sections: [
    {
      id: "types",
      heading: "The seven types of Form I-797",
      blocks: [
        {
          kind: "table",
          caption: "Form I-797 types",
          head: ["Type", "What it means for you"],
          rows: [
            ["I-797", "A receipt or, most often, an approval, for example of an I-130 or I-140"],
            ["I-797A", "An approved extension or change of status inside the U.S. The I-94 at the bottom replaces your old one and shows your new stay"],
            ["I-797B", "An approved petition for a foreign worker (such as an H-1B) who will get a visa abroad"],
            ["I-797C", "Not a decision: a receipt, rejection, transfer, biometrics or interview appointment, or another action. Read the Notice Type line"],
            ["I-797D", "The paper your green card or work permit comes with"],
            ["I-797E", "A request for evidence (RFE): answer by the deadline on it"],
            ["I-797F", "A transportation letter that lets someone overseas travel to the U.S."],
          ],
          note: "Based on USCIS's list in [Form I-797: Types and Functions](https://www.uscis.gov/forms/filing-guidance/form-i-797-types-and-functions).",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Most confusion is I-797 vs I-797C",
          text: "Both can say \"Notice of Action\". A receipt notice is almost always an I-797C. An approval notice is an I-797, 797A or 797B, and says \"Approval Notice\" next to Notice Type.",
        },
      ],
    },
    {
      id: "read-it",
      heading: "How to read the boxes on your notice",
      blocks: [
        {
          kind: "table",
          caption: "The fields that matter",
          head: ["Field", "What it tells you"],
          rows: [
            ["Receipt Number", "Your case's 13-character ID, such as IOE0912345678. Use it to [check your status](/answers/how-to-check-uscis-case-status). [What the letters mean](/answers/uscis-receipt-number-letters)"],
            ["Case Type", "The form the notice is about (I-130, I-485, I-765…)"],
            ["Received Date", "When USCIS accepted your case. Processing times count from this date"],
            ["Priority Date", "On I-130 and I-140 notices: your place in line for a green card. Compare it with the [Visa Bulletin](/visa-bulletin)"],
            ["Notice Date", "When the notice was issued"],
            ["Notice Type", "Receipt Notice, Approval Notice, Transfer Notice, Appointment Notice and so on"],
            ["Valid from / to", "On approvals of temporary status (I-797A, I-797B): the dates the approval covers"],
          ],
        },
      ],
    },
    {
      id: "after-approval",
      heading: "What happens after an approval notice, by form",
      blocks: [
        "The question people ask most is \"how long after approval do I get my card?\" The answer is that it depends on the form, because not every approval comes with a card.",
        {
          kind: "table",
          caption: "After the I-797 approval",
          head: ["Approved form", "What comes next"],
          rows: [
            ["I-130 (relative)", "If your relative is abroad, the case goes to the National Visa Center for the visa process. If an I-485 is pending, that case continues. [I-130 case status](/blog/i-130-case-status)"],
            ["I-140 (worker)", "No card. It holds your priority date until a visa number is available and you file or finish an I-485. [I-140 status](/blog/i-140-status-check)"],
            ["I-129 (H-1B and others)", "Inside the U.S. with an extension or change: an I-797A with a new I-94. Going abroad for a visa: an I-797B to take to the consulate. [H-1B case status](/blog/h1b-case-status)"],
            ["I-765 (work permit)", "The card is printed, then mailed: \"New Card Is Being Produced\", then \"Card Was Mailed To Me\". [EAD status check](/blog/ead-status-check)"],
            ["I-485 (green card)", "Same card steps, with the green card arriving separately from the notice. [I-485 status check](/blog/i-485-status-check)"],
            ["I-751 / I-90", "A new green card is produced and mailed. [I-751](/blog/i-751-status-check), [I-90](/blog/green-card-renewal-i-90)"],
            ["N-400 (citizenship)", "An oath ceremony is scheduled. You're a citizen only after you take the oath. [Interview and oath](/blog/naturalization-interview-and-oath)"],
            ["I-131 (travel document)", "The travel document is produced and mailed. [I-131 status](/blog/i-131-status-check)"],
          ],
        },
        "Cards come separately from the approval notice and go to the address USCIS has for you, so [keep your address current](/answers/how-to-change-address-with-uscis). More on the card steps in [\"New Card Is Being Produced\"](/blog/new-card-is-being-produced).",
      ],
    },
    {
      id: "proof",
      heading: "Can an I-797 be used as proof of status?",
      blocks: [
        [
          "**I-797A:** yes for your stay. The I-94 at the bottom is your record of admission for the new dates.",
          "**I-797 or I-797B approval of a petition:** it shows the petition was approved. It isn't a visa and doesn't by itself let you travel back into the U.S.",
          "**I-797C receipt:** usually just proof you filed. A few receipts do more: an I-90 receipt notice, with your expired green card, extends your proof of permanent residence for 36 months.",
        ],
        {
          kind: "callout",
          tone: "tip",
          title: "Keep the originals",
          text: "You may need these notices again for a job, travel or your next application. Keep every original with your other immigration papers and save a scan.",
        },
      ],
    },
    {
      id: "lost",
      heading: "Lost your notice, or something on it is wrong",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Check your online account first",
              text: "If the case is linked to your USCIS online account, its notices may be there to download.",
            },
            {
              title: "For a work petition, ask the employer",
              text: "H-1B and I-140 notices go to the petitioner or its attorney. They can give you a copy.",
            },
            {
              title: "File Form I-824 for a duplicate approval notice",
              text: "Form I-824 asks for action on an approved case, including a duplicate notice. The fee is $590 on the current fee schedule. It can't be used for a pending or denied case, for a copy of an approved I-485 or N-400 for your records, or to replace a card, I-94 or work permit.",
            },
            {
              title: "A mistake on the notice",
              text: "Form I-824 can't correct errors. Contact the USCIS Contact Center at 800-375-5283 with your receipt number. [How to reach a live person](/blog/uscis-phone-number-live-person).",
            },
          ],
        },
      ],
    },
    {
      id: "track",
      heading: "Waiting for the next notice?",
      blocks: [
        "Between notices, USCIS status pages can stay the same for months. [Save your receipt number](/sign-up) and we check it with USCIS about once a day, explain each status in plain English, and show how long USCIS usually takes for cases like yours, so you know when to expect the next I-797.",
      ],
    },
  ],
  faq: [
    {
      q: "Is an I-797C an approval notice?",
      a: "No. An I-797C is used for receipts, rejections, transfers, appointments and other actions. Approvals come on an I-797, I-797A or I-797B.",
    },
    {
      q: "What's the difference between I-797A and I-797B?",
      a: "An I-797A is an approval that includes a replacement I-94 for someone in the U.S. An I-797B approves a worker petition for someone who will get a visa at a consulate abroad.",
    },
    {
      q: "How long after the I-797 approval do I get my card?",
      a: "Cards are printed and mailed separately. Your status first changes to \"New Card Is Being Produced\", then to \"Card Was Mailed To Me\", often with a USPS tracking number. USCIS doesn't publish a fixed number of days.",
    },
    {
      q: "How do I get a copy of my I-797 approval notice?",
      a: "Check your USCIS online account or ask the petitioner's attorney. For an official duplicate of an approved petition's notice, file Form I-824 ($590).",
    },
    {
      q: "Is Form I-797 a visa?",
      a: "No. It's a notice of a USCIS decision. To travel back into the U.S. you generally still need a visa in your passport or another valid travel document.",
    },
  ],
  sources: [SRC.types, SRC.i824, STATUS_SRC.fees, STATUS_SRC.caseStatus, STATUS_SRC.contactCenter],
  links: [
    { href: "/answers/what-is-form-i-797", label: "What is Form I-797?" },
    { href: "/status-explained", label: "Every USCIS case status explained" },
    { href: "/answers/uscis-case-approved-what-next", label: "Case approved: what happens next" },
    { href: "/answers/what-is-a-request-for-evidence", label: "What is a request for evidence?" },
  ],
};
