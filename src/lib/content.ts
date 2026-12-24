/**
 * Site content: forms, case statuses, guides, FAQ and the simple text pages.
 * Everything here is general information, written in plain language. Not legal advice.
 */

import { COMPANY } from "@/lib/company";
import { DISCLAIMER } from "@/lib/site";
import { STATUS_PAGES, type Tone } from "@/lib/statuses";
import { PAID_PLANS_LIVE, PASS_MONTHS, PLANS, PREMIUM_CASE_NOTE, planPrice } from "@/lib/billing/plans";

/** Saved cases per account. Kept equal to MAX_CASES in cases.ts, which this file cannot import (it reads the database). */
const MAX_SAVED_CASES = 10;

export const USCIS_PROCESSING_TIMES = "https://egov.uscis.gov/processing-times/";

export const PROCESSING_TIPS = [
  {
    title: "It is a range, not a promise",
    body: "USCIS shows how long it took to finish most recent cases. Yours can be faster or slower.",
  },
  {
    title: "Your office matters",
    body: "The same form can take very different times at different offices. Your receipt notice names yours.",
  },
  {
    title: "Past the normal time?",
    body: "If your receipt date is earlier than the date USCIS lists for inquiries, you can submit a case inquiry.",
  },
];

export const USCIS_CASE_STATUS = "https://egov.uscis.gov/";
export const USCIS_ALL_FORMS = "https://www.uscis.gov/forms/all-forms";
export const USCIS_CONTACT = "https://www.uscis.gov/about-us/contact-us";
export const EOIR_PRO_BONO = "https://www.justice.gov/eoir/list-pro-bono-legal-service-providers";
export const DOJ_ROSTER = "https://www.justice.gov/eoir/recognition-accreditation-roster-reports";
export const USCIS_FIND_LEGAL = "https://www.uscis.gov/avoid-scams/find-legal-services";

/* ------------------------------------------------------------------ forms */

export type UscisForm = {
  form: string;
  slug: string;
  /** Short everyday name. */
  label: string;
  /** Official title. */
  title: string;
  /** Who files it and why, one or two sentences. */
  about: string;
  /** Short headed notes, each checked against the form's uscis.gov page. Inline [text](href) links allowed. */
  sections: { heading: string; body: string }[];
  /** The milestones most cases of this type pass through. */
  milestones: string[];
  /** Extra official pages the notes rely on, besides the form's own uscis.gov page. */
  sources?: { label: string; href: string }[];
};

/** Date the form notes were last checked against uscis.gov. */
export const FORMS_UPDATED = "2026-11-20";
export const USCIS_FEE_SCHEDULE = "https://www.uscis.gov/g-1055";

const SRC_ADJUSTMENT = { label: "USCIS: Adjustment of status", href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/adjustment-of-status" };
const SRC_VISA_AVAILABILITY = {
  label: "USCIS: Visa availability and priority dates",
  href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-and-priority-dates",
};
const SRC_BIOMETRICS = {
  label: "USCIS: Preparing for your biometric services appointment",
  href: "https://www.uscis.gov/forms/filing-guidance/preparing-for-your-biometric-services-appointment",
};
const SRC_NATURALIZATION_STEPS = { label: "USCIS: 10 steps to naturalization", href: "https://www.uscis.gov/citizenship/learn-about-citizenship/10-steps-to-naturalization" };

export const FORMS: UscisForm[] = [
  {
    form: "I-130",
    slug: "i-130",
    label: "Family petition",
    title: "Petition for Alien Relative",
    about:
      "Filed by a U.S. citizen or green card holder to prove a family relationship with a relative who wants to immigrate.",
    sections: [
      {
        heading: "What it does, and what it doesn't",
        body: "The petition shows USCIS that a qualifying family relationship exists. Filing it, or having it approved, does not by itself give your relative any immigration status or benefit.",
      },
      {
        heading: "How to file",
        body: "You can file online or by mail, and you can file online even if your relative is in the United States. File a separate Form I-130 for each eligible relative. If you are petitioning for your spouse, you must also submit Form I-130A.",
      },
      {
        heading: "If your relative is already in the U.S.",
        body: "The I-130 and your relative's green card application ([Form I-485](/forms/i-485)) can sometimes be filed at the same time, which USCIS calls concurrent filing. Immediate relatives of U.S. citizens (spouses, unmarried children under 21 and parents of citizens who are at least 21) can always file both together, because visas for them are always available. If you file the I-130 first, give your relative a copy of the receipt notice to include with their I-485.",
      },
    ],
    milestones: [
      "Case received",
      "Under review, sometimes with a request for evidence",
      "Decision",
      "Sent to the National Visa Center if your relative is abroad",
    ],
    sources: [SRC_VISA_AVAILABILITY],
  },
  {
    form: "I-485",
    slug: "i-485",
    label: "Green card",
    title: "Application to Register Permanent Residence or Adjust Status",
    about: "Filed by someone already in the U.S. to apply for a green card without leaving the country.",
    sections: [
      {
        heading: "Before you can file",
        body: "In general, you can't file Form I-485 until an immigrant visa is immediately available in your category. Most categories also need an approved immigrant petition first, such as [Form I-130](/forms/i-130) or [Form I-140](/forms/i-140), although some allow both to be filed together.",
      },
      {
        heading: "What goes with it",
        body: "You must submit Form I-693, the medical examination report, when you file. You can also file for a work permit ([Form I-765](/forms/i-765)) and a travel document ([Form I-131](/forms/i-131)) at the same time. Online filing is open to certain applicants; the rest file by mail.",
      },
      {
        heading: "Interview and decision",
        body: "USCIS reviews each case to decide whether an interview is needed. When it decides, it sends a written decision notice. After an approval, the approval notice generally comes first and the green card a little later. A denial of an adjustment application generally can't be appealed.",
      },
      {
        heading: "If you move",
        body: "Tell USCIS within 10 days of moving to a new address. See [how to change your address](/answers/how-to-change-address-with-uscis).",
      },
    ],
    milestones: [
      "Case received",
      "Biometrics appointment",
      "Interview, if required",
      "Decision",
      "Green card produced and mailed",
    ],
    sources: [SRC_ADJUSTMENT, SRC_VISA_AVAILABILITY],
  },
  {
    form: "I-765",
    slug: "i-765",
    label: "Work permit",
    title: "Application for Employment Authorization",
    about: "Requests an Employment Authorization Document (EAD), the card that shows you can work in the U.S.",
    sections: [
      {
        heading: "How to file",
        body: "You can file online through a USCIS online account, or on paper if you need to. Which filing address and documents apply depends on your eligibility category, so check the category list on the USCIS page before you file.",
      },
      {
        heading: "With a green card application",
        body: "If your work permit is based on a pending green card application (category (c)(9)), file Form I-765 together with [Form I-485](/forms/i-485), or include a copy of your I-485 receipt notice if you file it later.",
      },
      {
        heading: "Renewing a work permit",
        body: "USCIS recommends filing a renewal up to 180 days before your current card expires.",
      },
      {
        heading: "After approval",
        body: "USCIS says the card should be produced within 2 weeks of approval, and asks you to allow a total of 30 days from approval before you contact it about a card that hasn't arrived.",
      },
    ],
    milestones: ["Case received", "Biometrics, if required", "Decision", "Card produced and mailed"],
  },
  {
    form: "I-131",
    slug: "i-131",
    label: "Travel document",
    title: "Application for Travel Documents, Parole Documents, and Arrival/Departure Records",
    about: "Requests advance parole, a reentry permit or a refugee travel document so you can travel and return.",
    sections: [
      {
        heading: "What it covers",
        body: "One form covers several documents: reentry permits, refugee travel documents, advance parole and other parole documents, and arrival/departure records. You choose the type in Part 1 of the form.",
      },
      {
        heading: "Online filing is limited",
        body: "Reentry permits and refugee travel documents can't be filed online. Advance parole based on a pending green card application can be filed online only if your Form I-485 receipt number begins with IOE. Once you file online, you can't change the application type you selected.",
      },
      {
        heading: "With a green card application",
        body: "You can file Form I-131 at the same time as [Form I-485](/forms/i-485). USCIS asks you to select only item 5.A. in Part 1 when you do.",
      },
    ],
    milestones: ["Case received", "Biometrics, if required", "Decision", "Document produced and mailed"],
  },
  {
    form: "N-400",
    slug: "n-400",
    label: "Citizenship",
    title: "Application for Naturalization",
    about: "Filed by a green card holder who meets the requirements to become a U.S. citizen.",
    sections: [
      {
        heading: "When you can file",
        body: "You may file up to 90 calendar days before you complete your continuous residence requirement. [Work out your date](/citizenship-date-calculator), with your trips abroad counted.",
      },
      {
        heading: "How to file",
        body: "You can generally file online or by mail. If you are asking for a reduced fee or a fee waiver, you can't file online.",
      },
      {
        heading: "Your green card while you wait",
        body: "After you properly file, the Form N-400 receipt notice automatically extends your green card for 2 years from the “Card Expires” date printed on it. If you lose the card itself, you generally still need to file [Form I-90](/forms/i-90).",
      },
      {
        heading: "From interview to oath",
        body: "Applicants must generally give biometrics unless USCIS waives it. After the interview, USCIS mails a decision: granted, continued (it needs more evidence or a retest) or denied. You are not a U.S. citizen until you take the Oath of Allegiance at a naturalization ceremony, which can sometimes happen on the same day as the interview.",
      },
    ],
    milestones: [
      "Case received",
      "Biometrics appointment",
      "Interview with English and civics test",
      "Decision",
      "Oath ceremony",
    ],
    sources: [SRC_NATURALIZATION_STEPS],
  },
  {
    form: "I-129",
    slug: "i-129",
    label: "Work visa",
    title: "Petition for a Nonimmigrant Worker",
    about: "Filed by an employer for a temporary worker, for example in H-1B, L-1 or O-1 status.",
    sections: [
      {
        heading: "Who files it",
        body: "The employer, called the petitioner, files for the worker. The form covers H-1B, H-2A, H-2B, H-3, L-1, O-1, O-2, P, Q-1 and R-1 workers, and extensions or changes of status in some other categories such as E-1, E-2, E-3 and TN.",
      },
      {
        heading: "An approval is not a visa",
        body: "USCIS states that evidence of a petition approval is not a visa. The worker still needs any visa that is required to enter the United States.",
      },
      {
        heading: "How to file",
        body: "By mail, or online for certain classifications only. To speed up a decision, employers can ask for [premium processing](/answers/what-is-uscis-premium-processing) with Form I-907.",
      },
      {
        heading: "Family members",
        body: "For H-1B and L-1 workers, USCIS decides a dependent's Form I-539 (H-4 or L-2) together with the I-129 when both are filed at the same time and place.",
      },
    ],
    milestones: ["Case received", "Under review, premium processing available for many categories", "Decision"],
  },
  {
    form: "I-140",
    slug: "i-140",
    label: "Work green card",
    title: "Immigrant Petition for Alien Workers",
    about: "Filed by an employer, or by you in some categories, as the first step toward a work-based green card.",
    sections: [
      {
        heading: "What it is for",
        body: "The petition asks USCIS to classify a worker as eligible to become a lawful permanent resident. It can be filed at any time, online or by mail.",
      },
      {
        heading: "Labor certification",
        body: "Where a labor certification is required, it expires 180 days after the date it was certified. USCIS rejects a petition filed with an expired one.",
      },
      {
        heading: "Premium processing",
        body: "If you send Form I-907 together with Form I-140, you must file by mail. See [what premium processing is](/answers/what-is-uscis-premium-processing).",
      },
      {
        heading: "Filing with a green card application",
        body: "[Form I-485](/forms/i-485) can be filed together with the I-140 only when a visa is available in the worker's category. That happens when the priority date is earlier than the cut-off date in the Visa Bulletin.",
      },
    ],
    milestones: ["Case received", "Under review, premium processing available for many categories", "Decision"],
    sources: [SRC_VISA_AVAILABILITY],
  },
  {
    form: "I-751",
    slug: "i-751",
    label: "Remove conditions",
    title: "Petition to Remove Conditions on Residence",
    about:
      "Filed by a conditional resident through marriage, in the 90 days before the 2-year green card expires, to get a 10-year card.",
    sections: [
      {
        heading: "When to file",
        body: "If you file jointly with your spouse, you must file during the 90 days immediately before your conditional residence expires. A petition filed before that window opens may be rejected.",
      },
      {
        heading: "If you can't file with your spouse",
        body: "You can ask USCIS to waive the joint filing requirement, for example after a death, a divorce or annulment, battery or extreme cruelty, or extreme hardship. A waiver request can be filed at any time before your conditional resident status expires.",
      },
      {
        heading: "How to file",
        body: "Online or by mail. Don't send original documents unless the form instructions ask for them, and sign the form: USCIS rejects unsigned forms.",
      },
    ],
    milestones: [
      "Case received",
      "Biometrics appointment",
      "Interview, if required",
      "Decision",
      "New card produced and mailed",
    ],
  },
  {
    form: "I-90",
    slug: "i-90",
    label: "Replace green card",
    title: "Application to Replace Permanent Resident Card (Green Card)",
    about: "Filed to renew a green card that is expiring, or to replace one that was lost, stolen or damaged.",
    sections: [
      {
        heading: "Who should not use it",
        body: "Don't file Form I-90 if you are a conditional resident who wants to remove the conditions on your green card. Use [Form I-751](/forms/i-751) for marriage-based status, or Form I-829 for investment-based status.",
      },
      {
        heading: "How to file",
        body: "Online, which needs a USCIS online account, or by mail.",
      },
      {
        heading: "Before you file",
        body: "USCIS suggests checking whether you are already eligible to become a citizen with its naturalization eligibility tool. A permanent resident must carry a valid, unexpired green card at all times, and applying for naturalization doesn't change that.",
      },
      {
        heading: "Biometrics and your address",
        body: "USCIS uses the biometrics you give at your appointment to produce the replacement card. If you move, [update your address](/answers/how-to-change-address-with-uscis) so the card reaches you.",
      },
    ],
    milestones: ["Case received", "Biometrics appointment", "Decision", "Card produced and mailed"],
    sources: [SRC_BIOMETRICS],
  },
];

export const getForm = (slug: string) => FORMS.find((f) => f.slug === slug);

/** Answer and guide pages worth reading next for each form (paths; the form page looks up the titles). */
export const FORM_RELATED: Record<string, string[]> = {
  "i-130": ["/answers/what-is-a-uscis-receipt-number", "/answers/did-my-uscis-receipt-number-change", "/answers/what-is-a-request-for-evidence", "/answers/how-long-does-uscis-take"],
  "i-485": ["/guides/how-long-does-i-485-take", "/guides/what-happens-after-biometrics", "/guides/case-is-being-actively-reviewed", "/answers/what-is-a-request-for-evidence"],
  "i-765": ["/answers/how-long-does-uscis-take", "/answers/what-is-uscis-premium-processing", "/answers/uscis-case-approved-what-next"],
  "i-131": ["/answers/uscis-biometrics-appointment", "/answers/how-long-does-uscis-take", "/answers/contact-uscis-about-delayed-case"],
  "n-400": ["/answers/uscis-biometrics-appointment", "/guides/what-happens-after-biometrics", "/answers/why-has-my-uscis-case-status-not-changed"],
  "i-129": ["/answers/what-is-uscis-premium-processing", "/answers/what-is-a-request-for-evidence", "/answers/what-is-form-i-797"],
  "i-140": ["/answers/what-is-uscis-premium-processing", "/answers/what-is-a-request-for-evidence", "/answers/how-long-does-uscis-take"],
  "i-751": ["/answers/uscis-biometrics-appointment", "/answers/why-has-my-uscis-case-status-not-changed", "/answers/did-my-uscis-receipt-number-change", "/answers/how-to-change-address-with-uscis"],
  "i-90": ["/answers/uscis-biometrics-appointment", "/answers/uscis-case-approved-what-next", "/answers/how-to-change-address-with-uscis"],
};
export const officialFormUrl = (f: UscisForm) => `https://www.uscis.gov/${f.slug}`;


/* --------------------------------------------------------------- statuses */

export { statusId, type Tone } from "@/lib/statuses";

/** Name, tone and one-line meaning of each status, for lists, search and the dashboard. Pages live in statuses.ts. */
export const STATUSES: { name: string; tone: Tone; meaning: string }[] = STATUS_PAGES.map(({ name, tone, meaning }) => ({ name, tone, meaning }));

/* ------------------------------------------------------------------ guides */

export type Guide = {
  slug: string;
  title: string;
  /** Search title, phrased the way people ask (shown in Google, not on the page). */
  seoTitle?: string;
  summary: string;
  /** Search description, 120–160 characters. */
  description: string;
  /** Day the guide was first published (YYYY-MM-DD). */
  published: string;
  /** Day its text last changed (YYYY-MM-DD). Bump it whenever you edit the guide, never otherwise. */
  updated: string;
  sections: { heading: string; body: string }[];
  sources: { label: string; href: string }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "case-is-being-actively-reviewed",
    published: "2026-11-21",
    updated: "2026-11-21",
    title: "What “Case Is Being Actively Reviewed” means",
    seoTitle: "Case Is Being Actively Reviewed: What It Means",
    summary: "Why the status appears, how long it can last and what usually comes next.",
    description:
      "“Case Is Being Actively Reviewed” means USCIS has your case in its review queue. How long the status can last, what to do while you wait and what comes next.",
    sections: [
      {
        heading: "What the status means",
        body: "USCIS has your case in its review queue or with an officer. It often appears after biometrics and can stay the same for weeks or months.",
      },
      {
        heading: "Is someone working on it today?",
        body: "Not always. USCIS shows this status for the long middle part of many cases, and its date can change after routine system updates without visible progress.",
      },
      {
        heading: "What to do while you wait",
        body: "Nothing, unless you get a notice. Keep your mailing address current with USCIS and watch for a request for evidence or an interview notice. If your case is past the normal processing time, you can submit a case inquiry on uscis.gov.",
      },
      {
        heading: "What usually comes next",
        body: "Depending on the form: an interview notice, a request for evidence, or a decision.",
      },
      {
        heading: "What the online status can and can't tell you",
        body: "USCIS says Case Status Online shows the last action taken on your case and the next steps, if there are any. Your USCIS online account shows more, up to the last five actions on your case.",
      },
      {
        heading: "If you move while you wait",
        body: "Notices go to the address USCIS has on file, and you must report a new address within 10 days of moving.",
      },
    ],
    sources: [{ label: "USCIS: Checking your case status online", href: "https://www.uscis.gov/tools/checking-your-case-status-online" }, SRC_ADJUSTMENT],
  },
  {
    slug: "what-happens-after-biometrics",
    published: "2026-11-21",
    updated: "2026-12-10",
    title: "What happens after biometrics",
    seoTitle: "What Happens After Your Biometrics Appointment? Next Steps",
    summary: "Background checks, interviews, how long it takes and what comes next for each form.",
    description:
      "After your biometrics appointment, USCIS runs identity and background checks, then decides or schedules an interview. How long it takes and next steps by form.",
    sections: [
      {
        heading: "What biometrics are for",
        body: "USCIS takes your fingerprints, photo and signature to confirm your identity and run the required background and security checks. For a work permit (Form I-765) or a replacement green card (Form I-90), it also uses them to print your card. When you sign on the machine, you confirm that everything in your application was complete, true and correct when you filed it.",
      },
      {
        heading: "Right after the appointment",
        body: "Your case status may change to “Case Was Updated To Show Fingerprints Were Taken”. Background checks then run while the case waits for an officer. You don't need to do anything unless a notice arrives in the mail or in your USCIS online account.",
      },
      {
        heading: "How long after biometrics until a decision?",
        body: "USCIS doesn't publish a time from biometrics to decision. It publishes a processing time for the whole case, by form, category and office, counted from the received date on your receipt notice. Compare that date with the time shown for your form on USCIS's Check Case Processing Times page. If your case is outside the normal time, you can send a case inquiry.",
      },
      {
        heading: "Work permit cases (I-765)",
        body: "If USCIS needs more from you, it sends a request for evidence. If it approves the case, it prints the card with the photo and fingerprints from your appointment, and the status moves to the card being produced and then mailed.",
      },
      {
        heading: "Green card cases (I-485)",
        body: "USCIS reviews the case to decide whether an interview is needed. It may also send a request for more evidence; answer by the deadline, because a late answer can lead to a denial. The decision arrives as a written notice.",
      },
      {
        heading: "Citizenship cases (N-400)",
        body: "Naturalization always includes an interview, and USCIS mails a notice with the date and office. After the interview, the decision is granted, continued (it needs more evidence or a retest) or denied. You become a citizen only when you take the Oath of Allegiance at a naturalization ceremony.",
      },
      {
        heading: "Replacement green card cases (I-90)",
        body: "USCIS uses the photo and fingerprints from your appointment to produce the new card. After approval, the status moves to the card being produced and then mailed.",
      },
      {
        heading: "Haven't had the appointment yet? What to bring",
        body: "Bring your appointment notice (Form I-797C), every biometrics notice if you got more than one, and valid, unexpired photo ID such as a green card, passport or driver's license. Your attorney doesn't need to come. Weapons, including pepper spray and knives, aren't allowed in USCIS buildings.",
      },
      {
        heading: "Go to the office on your notice",
        body: "If you show up at a different Application Support Center than the one on your notice without rescheduling first, USCIS says your appointment won't be processed. To change the location, reschedule in your USCIS online account before the appointment and pick the new office.",
      },
      {
        heading: "If you can't make the appointment",
        body: "Ask to reschedule through your USCIS online account at least 12 hours before the appointment time, and give a good reason. With less than 12 hours to go, or if you already missed it, call the USCIS Contact Center at 800-375-5283. If you miss it without rescheduling, USCIS may treat your application as abandoned and deny it.",
      },
    ],
    sources: [
      SRC_BIOMETRICS,
      { label: "USCIS: Check case processing times", href: "https://egov.uscis.gov/processing-times/" },
      { label: "USCIS: Case inquiry for a case outside normal processing time", href: "https://egov.uscis.gov/e-request/Intro.do" },
      SRC_ADJUSTMENT,
      SRC_NATURALIZATION_STEPS,
    ],
  },
  {
    slug: "how-long-does-i-485-take",
    published: "2026-11-21",
    updated: "2026-11-21",
    title: "How long I‑485 processing takes",
    seoTitle: "How Long Does I-485 Take? Processing Time Explained",
    summary: "How to read processing-time ranges and what affects your green card timeline.",
    description:
      "I-485 processing time depends on your office and category. How to read the official USCIS number, what adds time and what you can file while you wait.",
    sections: [
      {
        heading: "It depends on your office and category",
        body: "There is no single answer. Timing changes with the office handling your case and your category, for example family or employment based.",
      },
      {
        heading: "How to read the official number",
        body: "The USCIS processing-times tool shows how long it took to complete most recent cases for each form and office. Treat it as a guide, not a promise.",
      },
      {
        heading: "What can add time",
        body: "A request for evidence, interview scheduling, a transfer between offices, and visa availability. Many categories need a current priority date in the Visa Bulletin before a green card can be approved.",
      },
      {
        heading: "While you wait",
        body: "You can file for a work permit (I-765) and a travel document (I-131) with your I-485. If your case passes the normal processing time, you can submit a case inquiry.",
      },
      {
        heading: "The steps after you file",
        body: "USCIS mails a biometrics appointment notice, reviews the case to decide whether an interview is needed, asks for more evidence if something is missing, and then sends a written decision. After an approval, the approval notice generally arrives first and the green card a little later.",
      },
      {
        heading: "Why visa availability matters",
        body: "In family and employment preference categories, a visa is available when your priority date is earlier than the cut-off date in the Visa Bulletin. Your priority date is printed on your Form I-797 notice. Immediate relatives of U.S. citizens don't wait for a visa: USCIS says visas for them are always available.",
      },
      {
        heading: "Keep your address current",
        body: "You must tell USCIS within 10 days of moving. A missed notice can delay your case.",
      },
    ],
    sources: [SRC_ADJUSTMENT, SRC_VISA_AVAILABILITY, { label: "USCIS processing times", href: USCIS_PROCESSING_TIMES }],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

/** Whole minutes to read a guide at about 200 words a minute (never less than 1). */
export const guideMinutes = (g: Guide) => Math.max(1, Math.round(g.sections.reduce((n, s) => n + `${s.heading} ${s.body}`.split(/\s+/).length, 0) / 200));

/** "6 sections · 2 min read". */
export const guideMeta = (g: Guide) => `${g.sections.length} sections · ${guideMinutes(g)} min read`;

/** Anchor id for a guide section. */
export const sectionId = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* --------------------------------------------------------------------- FAQ */

export const FAQ: { q: string; a: string }[] = [
  {
    q: "What does the receipt number check do?",
    a: "It checks that your receipt number is written correctly and tells you which USCIS office issued it. The check runs in your browser, so the number is not sent to us or stored, and it doesn't show your status. To see your status, save the number in a free account.",
  },
  {
    q: "Can I see my live case status here?",
    a: `Yes, in a free account. Save your receipt number and we check it with the official USCIS Case Status API about once a day, then show the current status and its history on your dashboard.${PAID_PLANS_LIVE ? ` Email alerts when the status changes cost ${planPrice("pass")} once per case.` : " Email alerts for status changes are not switched on yet."}`,
  },
  {
    q: "When will USCIS decide my case?",
    a: `Nobody can promise a date, but a saved case shows an estimate. USCIS's estimate is free: the time within which USCIS finishes 8 in 10 cases like yours, counted from the day it received yours.${PAID_PLANS_LIVE ? " With a plan, and for kinds of case where we have enough real cases, you also see our own estimate from how long cases like yours took." : ""}`,
  },
  {
    q: "How do I know if my case is taking too long?",
    a: `Your case's page tells you. It compares the day USCIS received your case with the date USCIS posts for asking about a late case, and says whether yours is past it.${PAID_PLANS_LIVE ? " That check is free. A plan adds the steps that usually help a late case, in order, with letters you can copy." : ""}`,
  },
  {
    q: "Which USCIS cases can I track?",
    a: `Any case with a USCIS receipt number, up to ${MAX_SAVED_CASES} in one account. USCIS's estimate is shown for the forms USCIS posts processing times for, such as Forms I-765, I-485, I-130, I-140, I-129, I-131, I-90, I-751 and N-400.`,
  },
  {
    q: "What is a USCIS receipt number?",
    a: "The 13-character number on your receipt notice (Form I-797C): three letters for the office, then ten digits, for example IOE0912345678.",
  },
  {
    q: "Is TrackMyUSCIS part of USCIS or the government?",
    a: DISCLAIMER,
  },
  {
    q: "Is it free?",
    a: PAID_PLANS_LIVE
      ? `Tracking your cases and everything you can read here is free. A plan is optional and paid: a ${PLANS.pass.name} is ${planPrice("pass")} once per case, or ${planPrice("monthly")} a month. See the pricing page.`
      : "Yes. Everything on the site is free. If we ever add a paid option, it will be optional and listed on the pricing page before it starts.",
  },
  ...(PAID_PLANS_LIVE
    ? [
        {
          q: "What does a plan add?",
          a: `An email when USCIS changes your case's status, the steps to take if your case runs late, and, for kinds of case where we have enough real cases, our own estimate of when a decision is likely, with charts. A ${PLANS.pass.name} covers one case until USCIS decides it, for up to ${PASS_MONTHS} months.`,
        },
      ]
    : []),
  {
    q: "Can you give legal advice?",
    a: "No. We explain statuses and timelines in plain language. For advice about your case, talk to a licensed immigration attorney or an accredited representative.",
  },
];

/* -------------------------------------------------------------- text pages */

export type TextPage = {
  title: string;
  /** Search title when it should differ from the on-page heading. */
  seoTitle?: string;
  lead: string;
  /** Search description, 120–160 characters, when the lead is too short for one. */
  description?: string;
  /** Keeps the page out of search and the sitemap (features that aren't live yet). */
  noindex?: boolean;
  body?: string[];
  /** Headed sections after the body, for pages with more to say (About). */
  sections?: { heading: string; body: (string | string[])[] }[];
  action?: { label: string; href: string; external?: boolean };
};

/** Short pages rendered by the catch-all route. Key = path without leading slash. */
export const TEXT_PAGES: Record<string, TextPage> = {
  alerts: PAID_PLANS_LIVE
    ? {
        title: "Case alerts and estimates",
        seoTitle: "USCIS Case Status Email Alerts and Decision Estimates",
        description:
          "See when your USCIS decision is likely, from real decided cases, get an email when your case status changes and know what to do if it runs late. Tracking is free.",
        lead: "See when your decision is likely, from real cases like yours, and get an email when USCIS changes your case.",
        body: [
          "Save a receipt number in a [free account](/sign-up) and we check it with USCIS about once a day. The case's page shows the latest status in plain English, its history, and when USCIS usually decides cases like yours.",
          `A plan adds our own estimate of when a decision is likely, from real decided cases like yours, an email when the status changes and steps to take if the case runs late. It costs ${planPrice("pass")} once per case with a ${PLANS.pass.name}, or ${planPrice("monthly")} a month.`,
        ],
        sections: [
          {
            heading: "Free with every saved case",
            body: [
              [
                "The current status, checked with USCIS about once a day, with what it means and what usually comes next.",
                "Every status the case has had, with its date.",
                "USCIS's estimate: the time within which USCIS finishes 8 in 10 cases like yours, counted from the day it received yours.",
                "Whether your case is past the date USCIS posts for asking about a late case.",
                "USCIS's own headline numbers for your form.",
              ],
            ],
          },
          {
            heading: "What a plan adds",
            body: [
              [
                "Our own estimate, for kinds of case where we have enough real cases: the dates by which half, and 9 in 10, of cases like yours were approved.",
                "Your chance of a decision in the next 30 and 90 days, and charts of how long real cases took.",
                "The most recent decisions for cases like yours, with the days each one took.",
                "An email as soon as we see that USCIS changed the status, with the new status and USCIS's own description of it.",
                "If the case is past USCIS's normal time: the steps that usually help, in order, with the official links and letters you can copy.",
                "USCIS's numbers for your kind of case as charts: cases filed and decided, the waiting line and the approval rate, by quarter.",
              ],
              "A case's page lists only the parts it can show for that case, before you pay.",
            ],
          },
          {
            heading: "Which cases get an estimate from real cases",
            body: [
              "Only kinds of case where at least 30 cases like yours were approved in the last 12 months. For other kinds the page shows USCIS's estimate and says that we don't have enough cases yet. [How our estimates work](/estimates) explains the rules.",
              "Every estimate is general information from past cases. It is not a promise about your case, and we can't change a case or speed it up.",
            ],
          },
          {
            heading: "What it costs",
            body: [
              `A ${PLANS.pass.name} is ${planPrice("pass")} once and covers one case until USCIS decides it, for up to ${PASS_MONTHS} months. Monthly is ${planPrice("monthly")} a month for one case and can be cancelled at any time. A ${PLANS.family.name} is ${planPrice("family")} once for ${PLANS.family.cases} cases. ${PREMIUM_CASE_NOTE} You choose the case after you sign in, and payment is on Stripe's secure page.`,
            ],
          },
        ],
        action: { label: "See pricing", href: "/pricing" },
      }
    : {
        title: "Case alerts",
        noindex: true,
        lead: "Email alerts for status changes are not switched on yet.",
        body: [
          "Your dashboard already shows the latest status: save a receipt number in a free account and we check it with USCIS about once a day.",
          "You can choose now, in Settings, whether you want emails when alerts start.",
        ],
        action: { label: "Create free account", href: "/sign-up" },
      },
  estimates: {
    title: "How our estimates work",
    seoTitle: "How TrackMyUSCIS Estimates USCIS Decision Dates",
    description:
      "Where the decision dates and percentages on a TrackMyUSCIS case page come from: USCIS's posted processing times and real decided cases. Rules and limits.",
    lead: "Where the dates and percentages on a case's page come from, and what they can't tell you.",
    body: [
      "A saved case can show two estimates. One is USCIS's own, from the processing times it posts. The other is ours, from how long real cases like yours took. They are kept apart on the page, and each says what it is made from.",
    ],
    sections: [
      {
        heading: "USCIS's estimate",
        body: [
          "USCIS posts a [processing time](/processing-times) for each form, kind of case and office: the time within which it finished 80% of cases. We read those times every month. For your case we take the time for your form, kind and office and count it from the day USCIS received your case, as shown in the case's own history.",
          "USCIS also posts the date before which a case must have been received for USCIS to take a question about it. If your case was received before that date, the page says it is past USCIS's normal time.",
          "Every number here is USCIS's own. It is shown on every saved case, with or without a plan.",
        ],
      },
      {
        heading: "Our estimate from real cases",
        body: [
          "This estimate uses cases that match yours, from two places: cases tracked on TrackMyUSCIS, once USCIS's own history shows a decision, and timelines people shared in public, which the page labels “Community-reported”.",
          [
            "Same form and same kind of case. A work permit for a green card applicant is never mixed with one for a student.",
            "Same processing, regular or premium, where the kind of case can use premium processing. A timeline that doesn't say which is set aside.",
            "Same office, for forms a field office decides, when both your case and the other case name one.",
            "Only a real decision counts: the first approval or denial. A request for evidence, an interview or a card being mailed is not a decision.",
            "Days are calendar days from the day USCIS received the case to the decision.",
          ],
          "From those cases we take the ones that waited at least as long as yours has. The estimate is the date by which half of them were approved, and the date by which 9 in 10 were. The chance of a decision in the next 30 and 90 days comes from the same cases.",
        ],
      },
      {
        heading: "How many cases it takes",
        body: [
          [
            "The approval chart requires at least 30 matching approvals in the last 12 months. The separate prediction from recent decisions can use a smaller sample.",
            "The chart stops when fewer than 15 cases are left to compare with yours.",
            "The page always shows how many cases are behind a number.",
          ],
          "When there are too few cases of your exact kind, we count it together with the kinds USCIS itself handles on one clock: for example the petitions for a spouse, parent or child of a U.S. citizen, which share one posted processing time, or every kind of Form I-129 on premium processing, which share one deadline. The page names the group and says why. Kinds that only share a form are never mixed.",
          "As of December 2026 there are enough cases for OPT and STEM OPT work permits, family-based and employment-based green card applications (Form I-485), petitions for a spouse, parent or child of a U.S. citizen (Form I-130) and premium-processing petitions for workers (Form I-129). The list changes as cases are decided.",
        ],
      },
      {
        heading: "Recent decisions",
        body: [
          "We show up to ten recent matching decisions. For eligible pending cases on regular processing, we add the median wait from these decisions, rounded to whole days, plus three days to your receipt date. Even one match can produce a prediction. Check the sample size before relying on it. This calculation is separate from the approval chart.",
        ],
      },
      {
        heading: "What the estimates can't tell you",
        body: [
          [
            "They are not a promise. Your case can be decided earlier or later than every case before it.",
            "Estimates made only from decided cases lean early, because people still waiting aren't counted. The page says so where it applies.",
            "Shared timelines are reported by the people who posted them. We can't check them against USCIS, and people post approvals more often than denials, so we don't publish an approval rate from them.",
            "A case on premium processing also shows the deadline USCIS's own rule sets for acting on it. That deadline matters more than any estimate.",
            "They say nothing about why a case is slow. For advice about your own case, talk to a licensed immigration attorney or a DOJ-accredited representative.",
          ],
        ],
      },
      {
        heading: "What we keep from shared timelines",
        body: [
          "Only what the estimate needs: the form, the kind of case, the received and decision dates, the outcome, whether it was premium processing and the office. We don't keep a name, a username, the text of a post or a receipt number, and we never look up anyone else's receipt number with USCIS.",
        ],
      },
    ],
    action: { label: "Track Case", href: "/#track" },
  },
  about: {
    title: "About TrackMyUSCIS",
    seoTitle: "About TrackMyUSCIS: Who We Are and How We Check Facts",
    description:
      "TrackMyUSCIS is an independent USCIS case tracker that explains cases in plain English. What it does, where its facts come from and how it is paid for.",
    lead: "An independent USCIS case tracker that is free to use and explains cases in plain English.",
    body: [
      "USCIS tells you a lot in very few words. A status line or a notice can decide what you do next, and it is often hard to tell what it means. This site explains those words and sends you to the official page for anything that is specific to your case.",
    ],
    sections: [
      {
        heading: "What you can do here",
        body: [
          "[Create a free account](/sign-up) to save your receipt numbers. We check each saved case with the official USCIS Case Status API about once a day and show its current status and history.",
          "[Check a receipt number](/#track) without an account to confirm its format and see which USCIS office issued it. That check runs in your browser, so the number is not sent to us or stored.",
          "Read [what each case status means](/status-explained), the usual steps for [each form](/forms), and short [answers to common USCIS questions](/answers).",
          "Find the official [processing time](/processing-times) for your form and office, and learn how to read it.",
          "Each saved case also shows USCIS's estimate: when USCIS usually decides cases like yours, and whether yours is past that time.",
          ...(PAID_PLANS_LIVE
            ? [
                "With a [plan](/pricing) you get an email when the status changes, steps to take if the case runs late and, for kinds of case where we have enough real cases, our own estimate of when a decision is likely. See [case alerts and estimates](/alerts) and [how our estimates work](/estimates).",
              ]
            : []),
          "Keep your immigration documents in one place in your account, with a reminder before one expires.",
        ],
      },
      {
        heading: "Where the information comes from",
        body: [
          "Every answer is checked against uscis.gov and lists its official sources at the bottom of the page, with the date it was last checked. When USCIS changes a rule or a tool, we update the page and the date.",
          `If you spot something wrong or out of date, email ${COMPANY.email.support}.`,
        ],
      },
      {
        heading: "What we don't do",
        body: [
          `We can't change your case or speed it up. What we show about your case is what USCIS publishes about it: the status and its history.${PAID_PLANS_LIVE ? "" : " Email alerts for status changes are not switched on yet."} [USCIS Case Status Online](https://egov.uscis.gov/) is always the official record.`,
          "Our estimates come from USCIS's posted processing times and from how long other cases took. They are general information, not a promise about your case.",
          "We are not a law firm and we don't give legal advice. For advice about your case, talk to a licensed immigration attorney or a DOJ-accredited representative.",
        ],
      },
      {
        heading: "How the site is paid for",
        body: [
          PAID_PLANS_LIVE
            ? `Following a case and everything you can read here is free. We earn money in two ways: optional plans, from ${planPrice("monthly")} a month or ${planPrice("pass")} once per case, which add email alerts, late-case steps and estimates from real cases, and a flat yearly fee that lawyers pay to be listed in the lawyer directory, which is free while it is launching. Lawyers never pay for, review or change our explanations. We never sell your personal information. See [pricing](/pricing) and [Advertising and Lawyer Directory](/advertising).`
            : "Everything here is free for people following a case. We earn money from a flat yearly fee that lawyers pay to be listed in the lawyer directory, which is free while it is launching. Lawyers never pay for, review or change our explanations. We never sell your personal information. See [Advertising and Lawyer Directory](/advertising).",
        ],
      },
      {
        heading: "Not part of the government",
        body: [DISCLAIMER],
      },
    ],
  },
  contact: {
    title: "Contact",
    seoTitle: "Contact Us",
    description:
      "Email TrackMyUSCIS for questions, feedback, privacy requests or security reports. We usually reply within two business days. We can't see or change USCIS cases.",
    lead: "Email us and we'll usually reply within two business days.",
    body: [
      `General questions and feedback: ${COMPANY.email.support}`,
      `Privacy requests: ${COMPANY.email.privacy}`,
      `Security reports: ${COMPANY.email.security}`,
      `Legal notices: ${COMPANY.email.legal}`,
      "We can't see or change your USCIS case. For questions about your own case, contact USCIS directly.",
    ],
    action: { label: "Contact USCIS", href: USCIS_CONTACT, external: true },
  },
};
