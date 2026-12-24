/**
 * Short answer pages: one real question per page, answered in the first two sentences,
 * then a little detail and the official source. This is the format people find through
 * Google and AI assistants. Facts checked against uscis.gov on 2026-11-20.
 *
 * Receipt numbers rechecked 2026-12-24:
 * - Case Status Online (egov.uscis.gov) alert: Form I-130 and I-751 cases whose number doesn't start with
 *   IOE may have been given a new IOE number, with no new receipt notice. It gives no start date and says
 *   nothing about received dates or processing time.
 * - USCIS Contact Center page (updated 10/13/2026): some paper forms have IOE numbers, so IOE doesn't
 *   always mean "filed online".
 * - A transfer between offices keeps the original number (USCIS workload transfer pages, now archived).
 *
 * Inline syntax: [link text](/path or https://…); a string[] in `body` is a bullet list.
 */
import { SERVICE_CENTERS } from "@/lib/receipt";
import { PAID_PLANS_LIVE } from "@/lib/billing/plans";

export type AnswerTopic = "Receipt numbers and status" | "Notices and appointments" | "Delays and contacting USCIS";

export type Answer = {
  slug: string;
  question: string;
  /** Search title when the question alone isn't how people search. */
  seoTitle?: string;
  topic: AnswerTopic;
  /** Search description, 120–160 characters. */
  description: string;
  /** The direct answer, one or two sentences. Shown first on the page; AI assistants and llms.txt quote it. */
  short: string;
  sections: { heading: string; body: (string | string[])[] }[];
  sources: { label: string; href: string }[];
  related: string[];
};

export const ANSWERS_UPDATED = "2026-12-24";
export const TOPICS: AnswerTopic[] = ["Receipt numbers and status", "Notices and appointments", "Delays and contacting USCIS"];

const SRC = {
  caseStatus: { label: "USCIS: Checking your case status online", href: "https://www.uscis.gov/tools/checking-your-case-status-online" },
  caseStatusTool: { label: "USCIS Case Status Online", href: "https://egov.uscis.gov/" },
  processingTimes: { label: "USCIS processing times", href: "https://egov.uscis.gov/processing-times/" },
  contactCenter: { label: "USCIS Contact Center", href: "https://www.uscis.gov/contactcenter" },
  eRequest: { label: "USCIS e-Request (case inquiries)", href: "https://egov.uscis.gov/e-request/" },
  i797: { label: "USCIS: Form I-797 types and functions", href: "https://www.uscis.gov/forms/filing-guidance/form-i-797-types-and-functions" },
  rfe: { label: "USCIS Policy Manual: Requests for Evidence", href: "https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-6" },
  biometrics: {
    label: "USCIS: Preparing for your biometric services appointment",
    href: "https://www.uscis.gov/forms/filing-guidance/preparing-for-your-biometric-services-appointment",
  },
  premium: { label: "USCIS: How to request premium processing", href: "https://www.uscis.gov/forms/all-forms/how-do-i-request-premium-processing" },
  i907: { label: "Form I-907", href: "https://www.uscis.gov/i-907" },
  onlineAccount: { label: "USCIS: Benefits of a USCIS online account", href: "https://www.uscis.gov/file-online/benefits-of-a-uscis-online-account" },
  g1145: { label: "Form G-1145, E-Notification of Application/Petition Acceptance", href: "https://www.uscis.gov/g-1145" },
  address: { label: "USCIS: Change of address", href: "https://www.uscis.gov/addresschange" },
  ar11: { label: "Form AR-11", href: "https://www.uscis.gov/ar-11" },
};

const PREFIXES = Object.entries({ ...SERVICE_CENTERS, IOE: "USCIS's electronic system (ELIS), for online filings and some paper forms" }).map(
  ([code, office]) => `${code}: ${office}`,
);

export const ANSWERS: Answer[] = [
  /* ---------------------------------------------------- receipt numbers & status */
  {
    slug: "what-is-a-uscis-receipt-number",
    question: "What is a USCIS receipt number?",
    topic: "Receipt numbers and status",
    description:
      "A USCIS receipt number is the 13-character ID on your receipt notice (Form I-797C): three letters, then 10 digits. Where to find it and what the parts mean.",
    short:
      "A USCIS receipt number is the 13-character ID USCIS gives every application or petition: three letters for the office, then 10 digits, for example IOE0912345678. It's printed on your receipt notice, Form I-797C.",
    sections: [
      {
        heading: "Where to find it",
        body: [
          "Look for “Receipt Number” near the top left of the receipt notice USCIS mailed after you filed. If you filed online, it is also shown in your USCIS online account.",
          "Notices for that case, including appointment notices and the approval notice, show its receipt number. Some Form I-130 and I-751 cases may have been given a new one. [Did my receipt number change?](/answers/did-my-uscis-receipt-number-change)",
        ],
      },
      {
        heading: "What you use it for",
        body: [
          [
            "checking your case status on USCIS Case Status Online",
            "looking up processing times for your form and office",
            "asking USCIS about your case by phone or through e-Request",
          ],
          "If you filed more than one form, each one has its own receipt number.",
        ],
      },
      {
        heading: "What the parts mean",
        body: [
          "The three letters show which office or system received your case. The first two digits are usually the fiscal year USCIS received it, but numbers that start with IOE don't include the year. [What do the three letters mean?](/answers/uscis-receipt-number-letters)",
          "You can [check a receipt number here](/#track) to see its office and confirm the format.",
        ],
      },
    ],
    sources: [SRC.caseStatus, SRC.i797],
    related: ["uscis-receipt-number-letters", "did-my-uscis-receipt-number-change", "how-to-check-uscis-case-status"],
  },
  {
    slug: "did-my-uscis-receipt-number-change",
    question: "Did my USCIS receipt number change?",
    seoTitle: "USCIS Receipt Number Changed to IOE? I-130 and I-751",
    topic: "Receipt numbers and status",
    description:
      "USCIS may have replaced your I-130 or I-751 receipt number with a new one that starts with IOE, without sending a notice. How to find it and which one to use.",
    short:
      "It may have, if you filed Form I-130 or I-751 and your receipt number doesn't start with IOE. USCIS may have given your case a new number that starts with IOE, and it won't send you a new receipt notice.",
    sections: [
      {
        heading: "Who this affects",
        body: [
          "USCIS's alert names two forms: [Form I-130](/forms/i-130) and [Form I-751](/forms/i-751). It says your case “may” have a new number, so not every case does. If your number already starts with IOE, the alert isn't about you.",
        ],
      },
      {
        heading: "How to find your new number",
        body: [
          [
            "Check [USCIS Case Status Online](https://egov.uscis.gov/).",
            "Sign in to your [USCIS online account](https://my.uscis.gov/).",
            "Call the USCIS Contact Center at 800-375-5283 and give your original receipt number.",
          ],
        ],
      },
      {
        heading: "Which number to use",
        body: [
          "Use the new IOE number whenever you act on your case, such as uploading evidence or sending an inquiry.",
          "Keep your original receipt notice. The alert doesn't say that the new number changes your received date or how long your case takes.",
        ],
      },
      {
        heading: "If you track your case here",
        body: [
          "Open the case in your TrackMyUSCIS account, choose “New number from USCIS?” and enter the new one. If the case has a plan, the plan stays on it. We only check numbers you give us, so we can't find the new one for you.",
        ],
      },
    ],
    sources: [SRC.caseStatusTool, SRC.contactCenter],
    related: ["uscis-receipt-number-letters", "how-to-check-uscis-case-status", "what-is-a-uscis-receipt-number"],
  },
  {
    slug: "uscis-receipt-number-letters",
    question: "What do the three letters in a USCIS receipt number mean?",
    seoTitle: "USCIS Receipt Number Prefixes Explained: IOE, MSC, EAC",
    topic: "Receipt numbers and status",
    description:
      "What the letters in a USCIS receipt number mean: IOE is the electronic system, EAC, WAC, LIN and SRC are service centers, MSC is the National Benefits Center.",
    short:
      "The three letters show which USCIS office or system received your case. IOE is USCIS's electronic system, used for online filings and some paper forms. EAC, WAC, LIN and SRC are the four service centers, and MSC and NBC are the National Benefits Center.",
    sections: [
      { heading: "Every prefix", body: [PREFIXES] },
      {
        heading: "Does the office change how long it takes?",
        body: [
          "It can. Processing times differ by form, category and office, so look up the office that is handling your case on the [official processing times page](https://egov.uscis.gov/processing-times/). See [how to read processing times](/answers/how-long-does-uscis-take).",
        ],
      },
      {
        heading: "If your case is moved",
        body: [
          "USCIS sometimes transfers a case to another office to balance work. You get a transfer notice, and the transfer doesn't change your receipt number.",
          "Separately, USCIS may have given your Form I-130 or I-751 case a new number that starts with IOE. [Did my receipt number change?](/answers/did-my-uscis-receipt-number-change)",
        ],
      },
    ],
    sources: [SRC.caseStatus, SRC.contactCenter, SRC.processingTimes],
    related: ["what-is-a-uscis-receipt-number", "did-my-uscis-receipt-number-change", "how-to-check-uscis-case-status"],
  },
  {
    slug: "how-to-check-uscis-case-status",
    question: "How do I check my USCIS case status?",
    topic: "Receipt numbers and status",
    description:
      "Check your USCIS case status with your receipt number on Case Status Online, in your USCIS online account, or by phone at 800-375-5283. Steps for each.",
    short:
      "Enter your 13-character receipt number on USCIS Case Status Online, or sign in to your USCIS online account. You can also call the USCIS Contact Center at 800-375-5283.",
    sections: [
      {
        heading: "Online",
        body: [
          [
            "[USCIS Case Status Online](https://egov.uscis.gov/): type your receipt number, with no dashes, and select Check Status.",
            "[USCIS online account](https://my.uscis.gov/): shows your cases and notices, and can send you automatic case alerts.",
          ],
          "Filed Form I-130 or I-751, and your number doesn't start with IOE? It [may have been replaced](/answers/did-my-uscis-receipt-number-change).",
        ],
      },
      {
        heading: "By phone",
        body: [
          "Call the USCIS Contact Center at 800-375-5283 (TTY 800-767-1833). An automated system answers 24 hours a day; live agents are available Monday to Friday, 8 a.m. to 8 p.m. Eastern. Have your receipt number ready.",
        ],
      },
      {
        heading: "Have it checked for you",
        body: [
          "Save your receipt number in a [free TrackMyUSCIS account](/sign-up) and we check it with USCIS about once a day, so you don't have to type it in again. The case's page shows the status, its history and when USCIS usually decides cases like yours. See [what a saved case shows](/alerts).",
        ],
      },
      {
        heading: "Understanding what it says",
        body: ["Status names can be vague. Our [case status guide](/status-explained) explains each one in plain English and what usually comes next."],
      },
    ],
    sources: [SRC.caseStatus, SRC.contactCenter],
    related: ["why-has-my-uscis-case-status-not-changed", "what-is-a-uscis-receipt-number", "uscis-case-status-email-alerts"],
  },
  {
    slug: "uscis-case-status-email-alerts",
    question: "How do I get an email when my USCIS case status changes?",
    seoTitle: "USCIS Case Status Email Alerts: How to Get Notified",
    topic: "Receipt numbers and status",
    description:
      "How to hear about a USCIS case status change without checking every day: a USCIS online account, Form G-1145 for the acceptance notice, and email alerts.",
    short: `A USCIS online account shows your status updates, case history and most notices USCIS sends you. Form G-1145 gets you a text or email when USCIS accepts a form filed by mail, but not later updates.${PAID_PLANS_LIVE ? " For an email at each status change, turn on alerts for a case saved on TrackMyUSCIS." : ""}`,
    sections: [
      {
        heading: "Your USCIS online account",
        body: [
          "Create a [USCIS online account](https://my.uscis.gov/) and add your case to it, even if you filed on paper by mail. The account shows the status and history of each case and most of the notices USCIS sends you, and you can answer a request for evidence there.",
        ],
      },
      {
        heading: "Form G-1145, for the first notice only",
        body: [
          "If you file by mail at a USCIS lockbox, clip [Form G-1145](https://www.uscis.gov/g-1145) to the front of your application or petition. USCIS then sends a text message, an email or both when it accepts the form. It doesn't cover later status changes, and it works only with certain forms, which USCIS lists on the form's page.",
        ],
      },
      {
        heading: "An email at each status change",
        body: [
          PAID_PLANS_LIVE
            ? "Save your receipt number in a [free TrackMyUSCIS account](/sign-up) and we check it with USCIS about once a day. The dashboard always shows the latest status for free. With a [plan](/pricing) we also email you as soon as we see a change, with the new status and USCIS's own description of it. See [what alerts include](/alerts)."
            : "Save your receipt number in a [free TrackMyUSCIS account](/sign-up) and we check it with USCIS about once a day. The dashboard always shows the latest status.",
        ],
      },
      {
        heading: "The notice in the mail still counts",
        body: [
          "An email or a status line is a heads-up. The notice USCIS mails you, [Form I-797](/answers/what-is-form-i-797), is the official record and tells you what to do and by when. Keep your [address up to date](/answers/how-to-change-address-with-uscis) so it reaches you.",
        ],
      },
    ],
    sources: [SRC.onlineAccount, SRC.g1145, SRC.caseStatus],
    related: ["how-to-check-uscis-case-status", "why-has-my-uscis-case-status-not-changed", "what-is-form-i-797"],
  },
  {
    slug: "why-has-my-uscis-case-status-not-changed",
    question: "Why hasn't my USCIS case status changed?",
    seoTitle: "Why Hasn't My USCIS Case Status Changed? What's Normal",
    topic: "Receipt numbers and status",
    description:
      "A USCIS case status only changes at milestones, so months without an update is usually normal. How to tell if your case is taking too long and what to do.",
    short:
      "Usually because nothing new has happened yet. Your status only changes at milestones such as biometrics, a request for evidence, an interview or a decision, and a case can stay in one status for months.",
    sections: [
      {
        heading: "What's normal",
        body: [
          "“Case Is Being Actively Reviewed” and similar statuses can last for months. You don't need to do anything unless a notice arrives. Read [what that status means](/guides/case-is-being-actively-reviewed).",
        ],
      },
      {
        heading: "How to tell if it's taking too long",
        body: [
          "Compare how long it has been since the received date on your receipt notice with the time shown for your form and office on the [official processing times page](https://egov.uscis.gov/processing-times/). The same page shows a “receipt date for a case inquiry”. If your receipt date is before it, you can [ask USCIS about your case](/answers/contact-uscis-about-delayed-case).",
          "A case saved in a [free TrackMyUSCIS account](/sign-up) does this comparison for you and says whether it is past USCIS's normal time.",
        ],
      },
      {
        heading: "Make sure USCIS can reach you",
        body: ["A missed notice is a common cause of delays. If you have moved, [update your address](/answers/how-to-change-address-with-uscis) straight away."],
      },
    ],
    sources: [SRC.processingTimes, SRC.contactCenter],
    related: ["how-long-does-uscis-take", "contact-uscis-about-delayed-case", "how-to-check-uscis-case-status"],
  },
  {
    slug: "uscis-case-approved-what-next",
    question: "My USCIS case was approved. What happens next?",
    seoTitle: "USCIS Case Approved: What Happens Next",
    topic: "Receipt numbers and status",
    description:
      "After USCIS approves your case, it mails an approval notice (Form I-797). If a card comes with it, the card is printed and mailed separately. What to expect.",
    short:
      "USCIS mails you an approval notice. If the approval comes with a card, such as a green card or work permit, the status usually moves to “New Card Is Being Produced” and then “Card Was Mailed To Me”.",
    sections: [
      {
        heading: "The approval notice",
        body: ["The approval notice is a Form I-797. Keep it with your other immigration papers. [What is Form I-797?](/answers/what-is-form-i-797)"],
      },
      {
        heading: "Your card",
        body: [
          "Cards are printed and mailed separately from the notice. When the status says the card was mailed, it often includes a USPS tracking number you can use to follow the delivery.",
          "Cards go to the address USCIS has on file, so make sure it is current. [How to change your address](/answers/how-to-change-address-with-uscis).",
        ],
      },
      {
        heading: "If something doesn't arrive",
        body: ["Contact the USCIS Contact Center at 800-375-5283 with your receipt number."],
      },
    ],
    sources: [SRC.i797, SRC.contactCenter],
    related: ["how-to-change-address-with-uscis", "what-is-form-i-797", "how-to-check-uscis-case-status"],
  },

  /* --------------------------------------------------- notices & appointments */
  {
    slug: "what-is-form-i-797",
    question: "What is Form I-797, Notice of Action?",
    seoTitle: "What Is Form I-797? Notice of Action Types Explained",
    topic: "Notices and appointments",
    description:
      "Form I-797, Notice of Action, is how USCIS tells you about your case. What the I-797, I-797A, I-797B, I-797C and I-797D versions mean and which to keep.",
    short:
      "Form I-797 is the notice USCIS uses to tell you about your case. The I-797C version confirms receipt and schedules appointments; an I-797 approval notice confirms that your case was approved.",
    sections: [
      {
        heading: "The types",
        body: [
          [
            "I-797: confirms receipt or approval of an application or petition.",
            "I-797A: an approval that includes a replacement Form I-94.",
            "I-797B: an approval of a petition for a foreign worker.",
            "I-797C: receipt or rejection notices, transfer notices, and biometrics, interview or rescheduled appointment notices.",
            "I-797D: comes with benefit cards.",
            "I-797E: a request for evidence.",
            "I-797F: a transportation letter that lets someone abroad travel to the U.S.",
          ],
          "How to read each box on the notice, and what happens after an approval for each form, is in our [full guide to Form I-797](/blog/form-i-797-notice).",
        ],
      },
      {
        heading: "Keep every notice",
        body: [
          "Each notice shows your [receipt number](/answers/what-is-a-uscis-receipt-number) and important dates. Keep the originals somewhere safe and take copies to appointments when the notice asks you to.",
        ],
      },
    ],
    sources: [SRC.i797],
    related: ["what-is-a-uscis-receipt-number", "uscis-biometrics-appointment", "what-is-a-request-for-evidence"],
  },
  {
    slug: "uscis-biometrics-appointment",
    question: "What happens at a USCIS biometrics appointment?",
    topic: "Notices and appointments",
    description:
      "At a USCIS biometrics appointment, your fingerprints, photo and signature are taken for background checks. What to bring and how to reschedule.",
    short:
      "At an Application Support Center, USCIS takes your fingerprints, photo and signature to confirm your identity and run background checks. Bring your appointment notice (Form I-797C) and a valid photo ID.",
    sections: [
      {
        heading: "What to bring",
        body: [
          [
            "Your appointment notice, Form I-797C. If you received more than one, bring them all.",
            "Valid, unexpired photo identification, such as a green card, passport or driver's license.",
          ],
          "Your notice may list other things to bring, so read it carefully.",
        ],
      },
      {
        heading: "If you need to reschedule",
        body: [
          "Request it through your USCIS online account at least 12 hours before the appointment time, and explain the good reason for the change. Don't mail the request. With less than 12 hours to go, or if you already missed it, call the USCIS Contact Center at 800-375-5283. Missing an appointment without rescheduling can lead to your case being treated as abandoned.",
          "Go to the office on your notice. USCIS says it won't process an appointment at a different Application Support Center unless you rescheduled to that office first.",
        ],
      },
      {
        heading: "What happens next",
        body: ["USCIS runs its checks and your status may change to “Fingerprints Were Taken”. [What happens after biometrics](/guides/what-happens-after-biometrics).", "Applied for OPT or STEM OPT? See [who needs a biometrics appointment for OPT](/blog/opt-biometrics)."],
      },
    ],
    sources: [SRC.biometrics],
    related: ["what-is-form-i-797", "why-has-my-uscis-case-status-not-changed", "how-to-check-uscis-case-status"],
  },
  {
    slug: "what-is-a-request-for-evidence",
    question: "What is a USCIS Request for Evidence (RFE)?",
    seoTitle: "USCIS Request for Evidence (RFE): Deadline and Next Steps",
    topic: "Notices and appointments",
    description:
      "A Request for Evidence (RFE) means USCIS needs more documents to decide your case. How to respond, the deadline (up to 12 weeks) and whether it means denial.",
    short:
      "A Request for Evidence is a notice asking for more documents before USCIS can decide your case. Answer by the deadline printed on it: USCIS allows up to 12 weeks and cannot give you more time.",
    sections: [
      {
        heading: "What to do",
        body: [
          [
            "Read the whole notice and list exactly what it asks for.",
            "Send everything requested in one response, following the notice's instructions on how and where to send it.",
            "Keep a full copy of what you send and proof of the date you sent it.",
            "Respond before the deadline. A late or missing response can lead to a denial.",
          ],
        ],
      },
      {
        heading: "Does an RFE mean my case will be denied?",
        body: [
          "No. RFEs are common, and many cases are approved after the response. It means the officer needs more information to decide.",
        ],
      },
      {
        heading: "Getting help",
        body: [
          "If you're unsure what the notice is asking for, a licensed immigration attorney or a DOJ-accredited representative can help. [Find an immigration lawyer](/lawyers).",
        ],
      },
    ],
    sources: [SRC.rfe],
    related: ["what-is-form-i-797", "why-has-my-uscis-case-status-not-changed", "contact-uscis-about-delayed-case"],
  },

  /* ----------------------------------------------- delays & contacting USCIS */
  {
    slug: "how-long-does-uscis-take",
    question: "How long does USCIS take to process a case?",
    seoTitle: "How Long Does USCIS Take? How to Read Processing Times",
    topic: "Delays and contacting USCIS",
    description:
      "USCIS processing time depends on your form, category and office. How to look up the official time for your case and tell if it is within the normal range.",
    short:
      "It depends on the form, the category and the office handling your case. USCIS publishes current processing times for each; compare the received date on your notice with the time shown to see if your case is within the normal range.",
    sections: [
      {
        heading: "How to look it up",
        body: [
          [
            "Open the [official USCIS processing times page](https://egov.uscis.gov/processing-times/).",
            "Choose your form and category.",
            "Choose the office handling your case. The [letters in your receipt number](/answers/uscis-receipt-number-letters) tell you which one.",
          ],
          "Our [processing times page](/processing-times) walks you through it.",
        ],
      },
      {
        heading: "Reading the result",
        body: [
          "The time shown is how long USCIS is currently taking to complete most cases of that type. Some cases finish sooner and some take longer, and times change as workloads change.",
          "A case saved in a [free TrackMyUSCIS account](/sign-up) shows that time counted from the day USCIS received your case. For some kinds of case it also shows an estimate from how long real cases took: see [how our estimates work](/estimates).",
        ],
      },
      {
        heading: "Can it go faster?",
        body: [
          "Some forms can use [premium processing](/answers/what-is-uscis-premium-processing) for a fee. If your case is already past the normal time, you can [ask USCIS about it](/answers/contact-uscis-about-delayed-case).",
        ],
      },
    ],
    sources: [SRC.processingTimes],
    related: ["contact-uscis-about-delayed-case", "what-is-uscis-premium-processing", "uscis-receipt-number-letters"],
  },
  {
    slug: "what-is-uscis-premium-processing",
    question: "What is USCIS premium processing?",
    topic: "Delays and contacting USCIS",
    description:
      "USCIS premium processing is a paid service that guarantees action on certain forms in a set time, 15 business days for most. Which forms and how to request it.",
    short:
      "Premium processing is an optional paid service for certain forms. USCIS guarantees it will take action on the case within a set time, 15 business days for most categories, or it refunds the premium fee. You request it with Form I-907.",
    sections: [
      {
        heading: "Which forms",
        body: [
          "Premium processing is available for certain categories of Form I-129 and Form I-140, and some categories of Form I-539 and Form I-765. Check the USCIS page for your exact category before you file.",
        ],
      },
      {
        heading: "How long it takes",
        body: [
          "15 business days for most categories, 30 business days for Form I-765 and some Form I-539 requests, and 45 business days for certain Form I-140 categories.",
          "Applied for OPT or STEM OPT? See [the OPT premium processing fee and time](/blog/opt-premium-processing-2026).",
        ],
      },
      {
        heading: "What “action” means",
        body: [
          "Action can be an approval, a denial, a request for evidence or a notice of intent to deny. Premium processing makes the decision faster; it doesn't make approval more likely.",
        ],
      },
    ],
    sources: [SRC.premium, SRC.i907],
    related: ["how-long-does-uscis-take", "what-is-a-request-for-evidence", "contact-uscis-about-delayed-case"],
  },
  {
    slug: "contact-uscis-about-delayed-case",
    question: "How do I contact USCIS about a delayed case?",
    seoTitle: "USCIS Case Taking Too Long? How to Submit a Case Inquiry",
    topic: "Delays and contacting USCIS",
    description:
      "If your USCIS case is past the normal processing time, submit a case inquiry through e-Request or call 800-375-5283. What to check first and how to ask.",
    short:
      "If your case is past the normal processing time for your form and office, submit a case inquiry online through USCIS e-Request, or call the USCIS Contact Center at 800-375-5283. Have your receipt number ready.",
    sections: [
      {
        heading: "Check first",
        body: [
          "Look up your form and office on the [official processing times page](https://egov.uscis.gov/processing-times/). It shows a “receipt date for a case inquiry” for each one. If your receipt date is before that date, your case is outside normal processing time and USCIS accepts an inquiry.",
        ],
      },
      {
        heading: "Ways to ask",
        body: [
          [
            "Online: [USCIS e-Request](https://egov.uscis.gov/e-request/). Choose the option for a case outside normal processing times.",
            "Phone: 800-375-5283 (TTY 800-767-1833), live agents Monday to Friday, 8 a.m. to 8 p.m. Eastern.",
            "Your member of Congress: their local office can contact USCIS for you.",
          ],
        ],
      },
      {
        heading: "Keep a record",
        body: ["Write down the date, the reference number you're given and what you were told, in case you need to follow up."],
      },
    ],
    sources: [SRC.eRequest, SRC.contactCenter, SRC.processingTimes],
    related: ["how-long-does-uscis-take", "why-has-my-uscis-case-status-not-changed", "how-to-change-address-with-uscis"],
  },
  {
    slug: "how-to-change-address-with-uscis",
    question: "How do I change my address with USCIS?",
    topic: "Delays and contacting USCIS",
    description:
      "Change your address with USCIS online within 10 days of moving and add the receipt number of each pending case. Online and Form AR-11 options explained.",
    short:
      "Change it online at uscis.gov/addresschange, preferably through your USCIS online account, and enter the receipt number of every pending case. Most noncitizens in the U.S. must report a new address within 10 days of moving.",
    sections: [
      {
        heading: "Who must report",
        body: ["Almost all noncitizens in the United States must report a change of address within 10 days of moving, even with no case pending. People in A or G status don't have to, and from January 8, 2027 neither does anyone in the U.S. for less than 30 days (until then, visa waiver visitors are exempt however long they stay). Not reporting is a misdemeanor with a fine of up to $5,000. [The 10-day rule and the $5,000 fine](/blog/uscis-change-of-address-10-day-rule)."],
      },
      {
        heading: "How to do it",
        body: [
          [
            "Online (best): use the change-of-address tool in your USCIS online account. Enter the receipt number of each pending case so your notices and cards go to the new address.",
            "By mail: file Form AR-11. It meets the legal requirement, but it doesn't automatically update your pending cases.",
            "A change of address with the Postal Service doesn't count. USCIS only uses an address you give it directly.",
          ],
        ],
      },
      {
        heading: "Why it matters",
        body: ["Notices, appointment letters and cards are mailed to the address on file. An old address is one of the most common reasons people miss a notice."],
      },
    ],
    sources: [SRC.address, SRC.ar11],
    related: ["why-has-my-uscis-case-status-not-changed", "uscis-case-approved-what-next", "uscis-biometrics-appointment"],
  },
];

export const getAnswer = (slug: string) => ANSWERS.find((a) => a.slug === slug);
