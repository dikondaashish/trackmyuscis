/**
 * Facts read 2026-12-10 (all fetched that day):
 * - USCIS "Preparing for Your Biometric Services Appointment" (updated 04/30/2026): USCIS schedules an ASC
 *   appointment "if you need to provide your fingerprints, photograph, or signature"; I-797C has date, time
 *   and location; biometrics confirm identity and run background and security checks, and for Form I-765 are
 *   also used to produce the EAD; bring the I-797C (all of them if several) and valid photo ID; attorney not
 *   needed; no weapons; digital signature attests the application was true; name and personal details can't
 *   be changed at the ASC. Rescheduling: only through the USCIS online account, before the appointment, with
 *   good cause, at least 12 hours ahead; under 12 hours or already missed: Contact Center 800-375-5283 or Emma;
 *   a different ASC needs a reschedule request, walking in elsewhere is not processed; no mailed requests;
 *   otherwise the case may be treated as abandoned and denied.
 * - USCIS Policy Manual Vol. 1, Part C, Ch. 2 (current as of December 9, 2026): good-cause examples (illness,
 *   previously planned travel, graduation ceremony, no leave from work, late or undelivered notice); valid,
 *   unexpired photo ID; untimely requests only through the Contact Center and at USCIS's discretion; a timely
 *   change of address also gets the appointment rescheduled; abandonment denials can't be appealed (motion to
 *   reopen only, limited). Photo reuse: a photo taken at a biometrics appointment may be reused if no more than
 *   36 months old at filing, except N-400, N-600, I-90 and I-485. The "Fingerprints" subsection is [Reserved].
 * - Policy Alert PA-2025-29, Photograph Reuse (December 12, 2025): USCIS may require a new photo instead of
 *   reusing one; it will not use or reuse self-submitted photographs.
 * - USCIS Policy Manual Vol. 10, Part A, Ch. 4 (current as of December 9, 2026): USCIS must verify identity to
 *   grant an EAD and "may therefore require" an ASC visit for biometrics.
 * - Form I-765 instructions, edition 08/21/25 (the edition USCIS accepts, per the I-765 page updated
 *   12/01/2026): USCIS "may require" biometrics; "If we determine that a biometric services appointment is
 *   necessary, we will send you an appointment notice"; overseas applicants are told to contact an embassy,
 *   consulate or USCIS office abroad; "If you do not attend ... we may deny your application"; two passport
 *   photos required; (c)(3)(B) and (c)(3)(C) filing rules.
 * - USCIS OPT page (updated 11/25/2024) and STEM OPT page (updated 01/30/2026) and the I-765 page: retouched or
 *   mounted photos delay the case and may prompt USCIS to require an ASC visit; no work before approval and
 *   the card; 180-day automatic extension for a timely STEM OPT filing.
 * - Fee schedule G-1055, edition 11/30/26: I-765 $520 paper / $470 online, no separate biometric services fee
 *   listed for OPT or STEM OPT (TPS and some EOIR forms do list one, $30). I-907 for OPT/STEM OPT $1,780.
 * - 8 CFR 103.2(b)(9) and (b)(13)(ii), 8 CFR 103.16(a) (govinfo.gov, annual edition revised as of January 1,
 *   2025): USCIS may require biometrics; reschedule for good cause; failure to appear = abandoned and denied;
 *   DHS may store biometrics "for present or future use".
 * - USCIS Form I-797 types and functions (updated 01/24/2025): the I-797C covers biometrics appointments.
 * - USCIS Checking your case status online (updated 08/25/2020): shows the last action; the account shows up to
 *   five actions.
 * - USCIS premium processing page (updated 11/10/2026): 30 business days for I-765 (OPT and STEM OPT), can be
 *   added to a pending case; card produced within two weeks of approval, allow 30 days before asking.
 * - ICE "Travel" for F and M students (updated 07/08/2025): re-entry while OPT is pending is allowed with
 *   caution; RFEs and the EAD go to the U.S. address; EAD in hand to re-enter once approved. It doesn't
 *   mention biometrics.
 * Processing time: saved USCIS data published November 20, 2026, checked December 8, 2026
 * (src/lib/processing-times-data/2026-12-08.json): I-765 (c)(3), Service Center Operations, 6 months;
 * receipt date for a case inquiry May 23, 2026.
 * Status names are the ones in src/lib/statuses.ts.
 * NOT confirmed, so left out: how often (c)(3) cases get an appointment versus none; any USCIS rule on reusing
 * FINGERPRINTS for OPT or STEM OPT (USCIS publishes only the photo rule; a 2020 reuse program for EAD
 * extensions is archived and was temporary); what "Fingerprint Fee Was Received" means or when it appears;
 * whether the appointment notice also appears in the online account; whether walking in early works at an ASC
 * (8 CFR 103.2(b)(9)(i) allows appearing early, but USCIS's appointment page doesn't describe it); a time from
 * biometrics to decision; whether the premium processing clock waits for biometrics.
 * Demand: "opt biometrics" 100–1K a month (US), up 900% year on year (Keyword Planner).
 */
import cover from "@/assets/blog/opt-biometrics.jpg";
import type { BlogPost } from "../types";
import { OPT_SRC } from "./opt-sources";

const SRC = {
  appointment: {
    label: "USCIS: Preparing for your biometric services appointment",
    href: "https://www.uscis.gov/forms/filing-guidance/preparing-for-your-biometric-services-appointment",
  },
  pmBiometrics: {
    label: "USCIS Policy Manual, Volume 1, Part C, Chapter 2: Biometrics collection",
    href: "https://www.uscis.gov/policy-manual/volume-1-part-c-chapter-2",
  },
  photoReuse: {
    label: "USCIS Policy Alert PA-2025-29: Photograph reuse for identity documents (December 12, 2025, PDF)",
    href: "https://www.uscis.gov/sites/default/files/document/policy-manual-updates/20251212-PhotographReuse.pdf",
  },
  pmEad: {
    label: "USCIS Policy Manual, Volume 10, Part A, Chapter 4: Adjudication of employment authorization",
    href: "https://www.uscis.gov/policy-manual/volume-10-part-a-chapter-4",
  },
  instructions: {
    label: "USCIS: Instructions for Form I-765, edition 08/21/25 (PDF)",
    href: "https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf",
  },
  feeSchedule: { label: "USCIS: Fee schedule, Form G-1055 (edition 11/30/26)", href: "https://www.uscis.gov/g-1055" },
  cfr1032: {
    label: "8 CFR 103.2, submission and adjudication of benefit requests (govinfo.gov, revised as of January 1, 2025)",
    href: "https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-sec103-2",
  },
  cfr10316: {
    label: "8 CFR 103.16, collection, use and storage of biometric information (govinfo.gov, revised as of January 1, 2025)",
    href: "https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-sec103-16",
  },
  i797: { label: "USCIS: Form I-797 types and functions", href: "https://www.uscis.gov/forms/filing-guidance/form-i-797-types-and-functions" },
  caseStatus: { label: "USCIS: Checking your case status online", href: "https://www.uscis.gov/tools/checking-your-case-status-online" },
};

export const optBiometrics: BlogPost = {
  slug: "opt-biometrics",
  title: "OPT biometrics: do you need an appointment, and what happens after?",
  seoTitle: "OPT Biometrics: Appointment, Reuse and What Happens Next",
  description:
    "Do OPT and STEM OPT applicants need biometrics? What USCIS says about reuse, the I-797C notice, what to bring, rescheduling, and how long OPT takes after.",
  topic: "Students & OPT",
  published: "2026-12-10",
  author: "kiran",
  updated: "2026-12-10",
  cover: {
    src: cover,
    alt: "A graduate student waits in a quiet, bright waiting room, holding a plain envelope on her lap",
  },
  answer:
    "Not every OPT applicant gets a biometrics appointment. For Form I-765, including post-completion OPT and the STEM OPT extension, USCIS says it \"may require\" fingerprints, a photo and a signature, and sends an appointment notice (Form I-797C) only when it decides one is needed. If you get a notice, go on that date or reschedule through your USCIS online account before it, because a missed appointment can get your application denied.",
  takeaways: [
    "USCIS doesn't publish a rule that every OPT or STEM OPT application gets a biometrics appointment. You get one only if USCIS sends a notice.",
    "USCIS publishes a reuse rule only for photos: a photo taken at a biometrics appointment can be reused if it's no more than 3 years old when you file. It publishes no fingerprint reuse rule for OPT.",
    "Bring your I-797C appointment notice and a valid photo ID, such as your passport.",
    "Reschedule through your USCIS online account, before the appointment and at least 12 hours ahead, and give a good reason.",
    "There's no separate biometrics fee for OPT. The I-765 fee is $470 online or $520 on paper.",
    "USCIS's processing time for OPT work permits, category (c)(3), was 6 months for 80% of cases (data published November 20, 2026, checked December 8).",
  ],
  sections: [
    {
      id: "do-you-need-it",
      heading: "Do you need biometrics for OPT?",
      blocks: [
        "Maybe. USCIS doesn't say that every F-1 student filing Form I-765 gets an appointment. It says it may ask for one, and it decides case by case.",
        [
          "**The I-765 instructions:** USCIS \"may require you to appear for an interview or provide biometrics\" to verify your identity and run background checks. \"If we determine that a biometric services appointment is necessary, we will send you an appointment notice.\"",
          "**The Policy Manual:** to grant a work permit, USCIS must verify who you are, and it \"may therefore require\" you to go to an Application Support Center (ASC) for biometrics.",
          "**Your photos can trigger one.** USCIS's OPT and STEM OPT pages warn that mounted or retouched photos delay the case and may lead USCIS to ask you to visit an ASC to verify your identity.",
        ],
        "The rules are the same for post-completion OPT, category (c)(3)(B), and the STEM OPT extension, category (c)(3)(C). USCIS doesn't publish a separate biometrics rule for either one.",
        {
          kind: "callout",
          tone: "info",
          title: "No notice? Nothing to do",
          text: "USCIS doesn't publish how many OPT cases get an appointment. If no notice comes, you don't need to book anything. USCIS schedules appointments, so there's nothing for you to book.",
        },
      ],
    },
    {
      id: "reuse",
      heading: "Does USCIS reuse biometrics for OPT or STEM OPT?",
      blocks: [
        "This is what USCIS says in writing, and nothing more:",
        [
          "**Photos:** USCIS may reuse a photo taken at an earlier biometrics appointment if no more than 36 months (3 years) have passed since it was taken, counted on the day you file. This applies to Form I-765. The exceptions are Forms N-400, N-600, I-90 and I-485, which always need a new photo.",
          "**USCIS can still ask for a new one.** Its December 2025 policy alert says USCIS has the discretion to require a new photo instead of reusing one, and won't reuse photos you sent in yourself.",
          "**Fingerprints:** the Policy Manual's section on fingerprints is marked \"Reserved\". USCIS doesn't publish a rule on when it reuses fingerprints for an OPT or STEM OPT application.",
          "**Storage:** the regulation, 8 CFR 103.16(a), lets DHS store biometrics \"for present or future use\".",
        ],
        "So there's no official answer to \"will my biometrics from my last application be reused?\" In practice, the notice is the answer: if USCIS needs you, it sends an I-797C. Keep mailing the two passport photos the I-765 instructions ask for either way.",
      ],
    },
    {
      id: "notice",
      heading: "The appointment notice (Form I-797C)",
      blocks: [
        "If USCIS needs your biometrics, it mails a Form I-797C, Notice of Action, with the date, time and location of your appointment at a local Application Support Center. USCIS uses the same I-797C type for receipt notices, so read the heading to see which one you have.",
        "Your case status may change too. Our status page explains [Biometrics Appointment Was Scheduled](/status-explained/biometrics-appointment-was-scheduled).",
        "If you're outside the U.S. when USCIS decides it needs biometrics, the I-765 instructions say the notice will tell you to contact a U.S. embassy, consulate or USCIS office abroad.",
      ],
    },
    {
      id: "what-to-bring",
      heading: "What to bring and what happens there",
      blocks: [
        {
          kind: "table",
          caption: "Your ASC appointment",
          head: ["Item", "What USCIS says"],
          rows: [
            ["Appointment notice", "Bring your Form I-797C. If you got more than one biometrics notice, bring them all."],
            ["Photo ID", "A valid, unexpired photo ID, such as your passport or a driver's license."],
            ["Anything else", "Your notice lists what to bring, so read it. Weapons, including knives and pepper spray, aren't allowed in USCIS buildings."],
            ["At the appointment", "Machines take your fingerprints, photo and signature. Your signature confirms, under penalty of perjury, that your application was complete, true and correct."],
            ["Who comes with you", "You don't need a lawyer. If you don't understand spoken English, you can bring someone to translate."],
          ],
          note: "Source: USCIS, [Preparing for your biometric services appointment](https://www.uscis.gov/forms/filing-guidance/preparing-for-your-biometric-services-appointment), and the USCIS Policy Manual, Volume 1, Part C, Chapter 2.",
        },
        "For a work permit, USCIS uses your biometrics for more than background checks: it also uses them to produce your card.",
        {
          kind: "callout",
          tone: "warning",
          title: "Go to the center on your notice",
          text: "If you show up at a different ASC without rescheduling first, USCIS says your appointment won't be processed. The ASC also can't change your name or other personal details; it uses what was on your application.",
        },
      ],
    },
    {
      id: "reschedule",
      heading: "How to reschedule your appointment",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Use your USCIS online account",
              text: "USCIS asks for reschedule requests through your online account. It doesn't accept them by mail or in person at a USCIS office.",
            },
            {
              title: "Do it at least 12 hours before the appointment",
              text: "The request must reach USCIS before the original date and time. If you're under 12 hours or already missed it, call the USCIS Contact Center at 800-375-5283 (TTY 800-767-1833) or use Emma, USCIS's virtual assistant.",
            },
            {
              title: "Give a good reason",
              text: "USCIS lists examples: illness or a medical appointment, previously planned travel, a wedding, funeral or graduation ceremony, no way to get there, not being able to get time off work, or a notice that arrived late or never arrived.",
            },
            {
              title: "Need a different center?",
              text: "Ask to reschedule in advance and pick the new ASC in the same request.",
            },
          ],
        },
        "If you move, update your address with USCIS before the appointment. USCIS reschedules when it gets a change of address by the appointment time. See [how to change your address with USCIS](/answers/how-to-change-address-with-uscis).",
        {
          kind: "callout",
          tone: "warning",
          title: "A missed appointment can end your OPT application",
          text: "If you don't show up and haven't asked to reschedule in time, the regulation says USCIS treats the application as abandoned and denies it. A late request goes only through the Contact Center, and USCIS decides whether to excuse it. A denial for abandonment can't be appealed; only a motion to reopen is possible, in limited cases. For OPT, a new filing has its own deadlines, so this can cost you the window.",
        },
      ],
    },
    {
      id: "status",
      heading: "What your case status says before and after",
      blocks: [
        "USCIS doesn't publish a list of status messages. These are the ones OPT and STEM OPT applicants usually see, in the usual order. Not every case shows every step, and a case with no appointment won't show the biometrics ones.",
        {
          kind: "table",
          caption: "Common Form I-765 status messages around biometrics",
          head: ["Status", "What it means for you"],
          rows: [
            ["Case Was Received", "USCIS has your I-765. Your receipt notice has your 13-character receipt number."],
            ["Biometrics Appointment Was Scheduled", "USCIS mailed an I-797C with your ASC date, time and place. [What to do](/status-explained/biometrics-appointment-was-scheduled)."],
            ["Fingerprints Were Taken (also shown as \"Case Was Updated To Show Fingerprints Were Taken\")", "Your biometrics are on file. Checks run next. Nothing to do unless a notice arrives. [More](/status-explained/fingerprints-were-taken)."],
            ["Case Is Being Actively Reviewed", "The case is in review. It can stay like this for a while. [More](/guides/case-is-being-actively-reviewed)."],
            ["Request for Evidence Was Sent", "USCIS needs something more. Answer by the deadline on the notice. [More](/answers/what-is-a-request-for-evidence)."],
            ["Case Was Approved, then New Card Is Being Produced", "Your OPT is approved and your card is being made. [More](/status-explained/new-card-is-being-produced)."],
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "What about \"Fingerprint Fee Was Received\"?",
          text: "Some people search for this message. USCIS doesn't explain its status messages, so we can't tell you exactly when it appears. What we can confirm: the current USCIS fee schedule lists no separate biometrics fee for an OPT or STEM OPT I-765. The $470 online or $520 paper filing fee is the whole fee, so there's nothing extra to pay.",
        },
        "USCIS Case Status Online shows only the last action on your case. Your USCIS online account shows up to the last five.",
      ],
    },
    {
      id: "after",
      heading: "What happens after biometrics, and how long OPT takes",
      blocks: [
        "USCIS uses your fingerprints, photo and signature to confirm who you are, run background and security checks, including an FBI criminal history check, and print your card. Then your case waits for a decision: an approval, a request for evidence or a denial. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
        "USCIS doesn't publish a time from biometrics to decision. It publishes one processing time for the whole case, counted from the day it received your I-765.",
        {
          kind: "table",
          caption: "Form I-765 for F-1 students, category (c)(3)",
          head: ["What", "Number"],
          rows: [
            ["80% of cases finished within", "6 months"],
            ["Receipt date for a case inquiry", "May 23, 2026. If your receipt date is earlier, you can ask USCIS about your case."],
            ["Premium processing", "$1,780 extra; USCIS takes action within 30 business days. You can add it to a pending case."],
            ["Card after approval", "Usually produced within two weeks, then mailed. USCIS asks you to allow 30 days from approval before contacting it."],
          ],
          note: "Service Center Operations. USCIS data published November 20, 2026, checked December 8, 2026. Category (c)(3) covers pre-completion OPT, post-completion OPT and STEM OPT. See the current number on our [I-765 processing time page](/processing-times/i-765).",
        },
        "If your case is past the inquiry date, see [what to do about a delayed case](/answers/contact-uscis-about-delayed-case). Our [OPT processing time guide](/blog/opt-processing-time-2026) and [OPT premium processing guide](/blog/opt-premium-processing-2026) go into the wait in more detail.",
      ],
    },
    {
      id: "work-travel",
      heading: "Working and traveling while your OPT is pending",
      blocks: [
        [
          "**Initial OPT: no work yet.** USCIS says you can't start OPT until it approves your I-765 and you get your card. Going to biometrics doesn't change that. See [can you start work before the EAD](/blog/start-work-before-ead).",
          "**STEM OPT: the 180 days still apply.** If you filed your STEM extension on time and your OPT card expires while it's pending, USCIS extends your work authorization for up to 180 days. USCIS's rule doesn't tie this to biometrics. See [STEM OPT pending near 180 days](/blog/stem-opt-pending-180-days).",
          "**Travel is allowed, with caution.** ICE says you can re-enter while OPT is pending, but USCIS may send a request for evidence while you're away, it mails the card only to your U.S. address, and you'll need the card in hand to re-enter once OPT is approved.",
          "**Plan trips around the notice.** ICE's travel page doesn't mention biometrics, but the missed-appointment rules above still apply if you're away. Previously planned travel is one of USCIS's examples of a good reason to reschedule, so request it in your account before the date. Talk to your DSO before any trip. See [travel on OPT](/blog/travel-on-opt-2026).",
        ],
      ],
    },
    {
      id: "track",
      heading: "Keep an eye on your I-765",
      blocks: [
        "The biometrics notice, a request for evidence and the approval each come with a status change, and missing one can cost you time you don't have. [Save your I-765 receipt number with us](/sign-up) and we check it with USCIS about once a day, explain each status in plain English and show how long cases like yours usually take. With a plan, we email you as soon as the status changes.",
        {
          kind: "callout",
          tone: "tip",
          title: "This is general information",
          text: "This post isn't legal advice. Your DSO can see your SEVIS record, and a licensed immigration attorney can advise on your situation.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "Do I need biometrics for OPT?",
      a: "Only if USCIS sends you an appointment notice. USCIS says it may require biometrics for Form I-765 and will send an I-797C if it decides an appointment is needed. It doesn't publish a rule that every OPT or STEM OPT applicant gets one.",
    },
    {
      q: "Does USCIS reuse biometrics for OPT or STEM OPT?",
      a: "USCIS publishes a reuse rule only for photos: it may reuse a photo taken at a biometrics appointment if it's no more than 3 years old when you file, and it can still ask for a new one. It publishes no rule on reusing fingerprints for OPT. If USCIS needs new biometrics, you'll get a notice.",
    },
    {
      q: "How long after biometrics is OPT approved?",
      a: "USCIS doesn't publish a time from biometrics to decision. Its processing time for category (c)(3) was 6 months for 80% of cases, counted from the day it received the application (data published November 20, 2026, checked December 8).",
    },
    {
      q: "How do I reschedule my OPT biometrics appointment?",
      a: "Through your USCIS online account, before the appointment and at least 12 hours ahead, with a good reason such as illness, previously planned travel or a graduation. Under 12 hours or after a missed appointment, call the USCIS Contact Center at 800-375-5283.",
    },
    {
      q: "Is there a biometrics fee for OPT?",
      a: "No. USCIS's fee schedule lists no separate biometrics fee for an OPT or STEM OPT Form I-765. The filing fee is $470 online or $520 on paper.",
    },
  ],
  sources: [
    SRC.appointment,
    SRC.pmBiometrics,
    SRC.photoReuse,
    SRC.pmEad,
    SRC.instructions,
    OPT_SRC.i765,
    OPT_SRC.opt,
    OPT_SRC.stem,
    SRC.feeSchedule,
    SRC.cfr1032,
    SRC.cfr10316,
    SRC.i797,
    SRC.caseStatus,
    OPT_SRC.times,
    OPT_SRC.premium,
    OPT_SRC.iceTravel,
  ],
  links: [
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
    { href: "/answers/uscis-biometrics-appointment", label: "What happens at a USCIS biometrics appointment?" },
    { href: "/guides/what-happens-after-biometrics", label: "What happens after biometrics" },
    { href: "/blog/opt-processing-time-2026", label: "OPT processing time in 2026" },
    { href: "/blog/stem-opt-extension-2026", label: "STEM OPT extension in 2026" },
  ],
};
