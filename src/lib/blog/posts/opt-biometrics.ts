/**
 * Read again 2026-12-24, unchanged: the biometrics appointment page, Policy Manual Vol. 1, Part C, Ch. 2, Policy
 * Alert PA-2025-29 and the I-765 instructions. The alert applies to requests filed on or after December 12, 2025.
 * The "who gets one" table is what the photo rule allows, not a promise: USCIS decides, and publishes no counts.
 * USCIS doesn't explain the "code" on an appointment notice, so the page doesn't either.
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
 * Processing time and inquiry date: I-765 (c)(3), Service Center Operations, from the newest USCIS snapshot
 * (src/lib/processing-times.ts), so the monthly refresh keeps this page current.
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
import { formatTime, getPtForm, PT_CHECKED } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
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

const C3 = getPtForm("i-765")?.categories.find((c) => c.code === "147-C3")?.offices[0];
if (!C3?.inquiry) throw new Error("No processing time for I-765 (c)(3)");
const TIME = formatTime(C3);
const INQUIRY = longDate(C3.inquiry);
const CHECKED = longDate(PT_CHECKED);

export const optBiometrics: BlogPost = {
  slug: "opt-biometrics",
  title: "OPT biometrics appointment: who needs one, and what happens next",
  seoTitle: "OPT Biometrics Appointment (2026): Who Needs One and Why",
  description:
    "USCIS no longer uses the photos you send in, so you may need a biometrics appointment for OPT or STEM OPT. Who gets one, what to bring and what's next.",
  topic: "Students & OPT",
  published: "2026-12-10",
  author: "kiran",
  updated: "2026-12-24",
  cover: {
    src: cover,
    alt: "A graduate student waits in a quiet, bright waiting room, holding a plain envelope on her lap",
  },
  answer:
    "You may need one. For applications filed since December 12, 2025, USCIS doesn't use the photos you send in for your card. It needs a photo it took at a biometrics appointment in the 3 years before you filed. If you've never had an appointment, watch for a notice by mail.",
  takeaways: [
    "USCIS can reuse a photo from an earlier biometrics appointment if it was no more than 3 years old when you filed. It can still ask for a new one.",
    "Go only if USCIS sends you a notice (Form I-797C). You can't book an appointment yourself.",
    "Bring the notice and a valid photo ID, such as your passport.",
    "Can't make it? Reschedule in your USCIS online account at least 12 hours before. Missing it can end your OPT application.",
    `USCIS finishes 80% of OPT and STEM OPT applications within **${TIME}** of receiving them (checked ${CHECKED}).`,
  ],
  sections: [
    {
      id: "do-you-need-it",
      heading: "Who needs a biometrics appointment for OPT?",
      blocks: [
        "It mostly comes down to your photo. On December 12, 2025, USCIS stopped using photos that applicants send in, and shortened how long it can reuse its own.",
        {
          kind: "table",
          compact: true,
          caption: "What the photo rule means for you",
          head: ["Your last USCIS photo", "What to expect"],
          rows: [
            ["Never taken", "Watch for a notice"],
            ["Over 3 years old when you filed", "USCIS can't reuse it"],
            ["3 years old or less when you filed", "USCIS may reuse it"],
          ],
          note: "Only a photo taken at a biometrics appointment counts, not a visa or passport photo you sent in. Source: [USCIS policy alert](https://www.uscis.gov/sites/default/files/document/policy-manual-updates/20251212-PhotographReuse.pdf).",
        },
        "USCIS makes the final call. It can ask for a new photo even when it could reuse your old one, and it doesn't publish how many OPT applicants get an appointment. The rule is the same for OPT and the STEM OPT extension.",
        {
          kind: "callout",
          tone: "info",
          title: "Still send your two passport photos",
          text: "The Form I-765 instructions still ask for them, even though USCIS won't print them on your card. Don't edit or mount them: USCIS says that delays your case and may lead to an appointment.",
        },
      ],
    },
    {
      id: "reuse",
      heading: "Will USCIS reuse my fingerprints?",
      blocks: [
        "USCIS doesn't say. Its published reuse rule covers photos only, and the fingerprint section of its Policy Manual is marked \"Reserved\".",
        "Your notice is the answer. If USCIS needs your fingerprints, photo or signature again, it sends an I-797C, even if you gave them for an earlier application.",
      ],
    },
    {
      id: "notice",
      heading: "How you find out: the I-797C notice",
      blocks: [
        "If USCIS needs your biometrics, it mails a Form I-797C, Notice of Action, with the date, time and location of your appointment at a local Application Support Center. USCIS uses the same I-797C type for receipt notices, so read the heading to see which one you have.",
        "Your case status may change too. Our status page explains [Biometrics Appointment Was Scheduled](/status-explained/biometrics-appointment-was-scheduled).",
        "If you're outside the U.S. when USCIS decides it needs biometrics, the I-765 instructions say the notice will tell you to contact a U.S. embassy, consulate or USCIS office abroad.",
      ],
    },
    {
      id: "what-to-bring",
      heading: "What to bring to your appointment",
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
      id: "after",
      heading: "How long after biometrics is OPT approved?",
      blocks: [
        `USCIS doesn't publish a time from biometrics to approval. It publishes one time for the whole case: 80% of OPT applications are finished within ${TIME}, counted from the day USCIS received yours, not from your appointment.`,
        "After the appointment, USCIS runs background and security checks, including an FBI criminal history check. Then your case waits for an approval, a request for evidence or a denial. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
        {
          kind: "table",
          caption: "Form I-765 for F-1 students, category (c)(3)",
          head: ["What", "Number"],
          rows: [
            ["80% of cases finished within", TIME],
            ["Receipt date for a case inquiry", `${INQUIRY}. If your receipt date is earlier, you can ask USCIS about your case.`],
            ["Premium processing", "$1,780 extra; USCIS takes action within 30 business days. You can add it to a pending case."],
            ["Card after approval", "Usually produced within two weeks, then mailed. USCIS asks you to allow 30 days from approval before contacting it."],
          ],
          note: `Service Center Operations, checked ${CHECKED}. Category (c)(3) covers pre-completion OPT, post-completion OPT and STEM OPT. See [all I-765 processing times](/processing-times/i-765).`,
        },
        "If your case is past the inquiry date, see [what to do about a delayed case](/answers/contact-uscis-about-delayed-case). Our [OPT processing time guide](/blog/opt-processing-time-2026) and [OPT premium processing guide](/blog/opt-premium-processing-2026) go into the wait in more detail.",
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
        "The biometrics notice, a request for evidence and the approval each come with a status change, and missing one can cost you time you don't have. [Save your I-765 receipt number with us](/sign-up) and we check it with USCIS about once a day, explain each status in plain English and show how long cases like yours usually take. With a plan, we also email you when the status changes.",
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
      a: "Only if USCIS sends you a notice. It no longer uses photos you send in, so if it has no photo of you from a biometrics appointment in the 3 years before you filed, be ready for one.",
    },
    {
      q: "Does USCIS reuse biometrics for OPT or STEM OPT?",
      a: "It can reuse a photo taken at a biometrics appointment if it was no more than 3 years old when you filed, and it can still ask for a new one. It publishes no rule on reusing fingerprints.",
    },
    {
      q: "Why is USCIS asking for my biometrics again?",
      a: "It may be the photo rule: USCIS can't reuse a photo that was more than 3 years old when you filed. It can also ask for a new one even if yours is newer. Follow the notice, even if you went before.",
    },
    {
      q: "How long after biometrics is OPT approved?",
      a: `USCIS doesn't publish a time from biometrics to approval. It finishes 80% of OPT and STEM OPT applications within ${TIME}, counted from the day it received the application (checked ${CHECKED}).`,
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
    { href: "/blog/opt-premium-processing-2026#calculator", label: "OPT premium processing calculator" },
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
    { href: "/answers/uscis-biometrics-appointment", label: "What happens at a USCIS biometrics appointment?" },
    { href: "/guides/what-happens-after-biometrics", label: "What happens after biometrics" },
    { href: "/blog/opt-processing-time-2026", label: "OPT processing time in 2026" },
    { href: "/blog/stem-opt-extension-2026", label: "STEM OPT extension in 2026" },
  ],
};
