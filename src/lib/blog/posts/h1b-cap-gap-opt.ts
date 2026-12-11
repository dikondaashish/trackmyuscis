/**
 * Facts read 2026-12-04 on uscis.gov, "Extension of Post-Completion OPT and F-1 Status for Eligible
 * Students under the H-1B Cap-Gap Regulations" (last updated 01/17/2025):
 * - the cap-gap runs from the end of F-1 status and OPT until April 1 of the fiscal year the H-1B is for,
 *   or the approved petition's start date, whichever is earlier; filing opens April 1, start October 1;
 * - only cap-subject petitions requesting a change of status, properly and timely filed (from April 1,
 *   while D/S including OPT and the 60-day grace period is in effect) and based on a valid, selected
 *   registration; not cap-exempt petitions; filed during the grace period = status extended, no work;
 * - automatic, no new EAD; proof is an updated I-20 from the DSO (first with the filing and courier
 *   receipt, then with the I-797 receipt notice);
 * - ends on denial, withdrawal, revocation, rejection, non-selection or a denied/withdrawn change of
 *   status (even if approved for consular processing); then 60 days to leave, unless a status violation,
 *   misrepresentation or fraud;
 * - travel: allowed after approval and before the change of status takes effect; travel while pending
 *   abandons the change of status;
 * - STEM OPT can be filed during the cap-gap, not after it ends; unemployment limits 90 / 150 days;
 * - layoff before the H-1B start date: the employer withdraws before the effective date, the DSO asks for
 *   a SEVIS data fix, OPT continues on an unexpired EAD; otherwise an I-539 is needed.
 * The H-1B electronic registration page (updated 09/21/2026) gives no FY 2028 dates yet.
 * The $100,000 payment wording follows the H-1B lottery post (read 2026-12-01).
 * Demand (Keyword Planner, US, monthly): cap gap extension, h1b cap gap, opt to h1b 100–1K each, rising
 * before the March registration.
 */
import cover from "@/assets/blog/h1b-cap-gap-opt.jpg";
import type { BlogPost } from "../types";
import { OPT_SRC } from "./opt-sources";
import { STATUS_SRC } from "./status-sources";

const SRC = {
  capGap: {
    label: "USCIS: Extension of post-completion OPT and F-1 status under the H-1B cap-gap regulations",
    href: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/extension-of-post-completion-optional-practical-training-opt-and-f-1-status-for-eligible-students",
  },
  sevp: {
    label: "Study in the States (DHS): F-1 cap-gap extension",
    href: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-status/f-1-cap-gap-extension",
  },
};

export const h1bCapGapOpt: BlogPost = {
  slug: "h1b-cap-gap-opt",
  title: "H-1B cap-gap: keep working on OPT until your H-1B starts",
  seoTitle: "H-1B Cap-Gap Extension: OPT to H-1B in 2027",
  description:
    "How the H-1B cap-gap extension keeps F-1 students working after OPT ends: who qualifies, when it starts and ends, the I-20 proof, travel, layoffs and denials.",
  topic: "Students & OPT",
  published: "2026-12-04",
  author: "charlie",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A smiling young professional in an office holds a blank card and an opened envelope, with two blank calendar pages joined by a small bridge on the wall",
  },
  answer:
    "If you're on OPT or STEM OPT and your employer files an H-1B cap petition for you that asks for a change of status, your F-1 status and work permission are extended automatically while it's pending and, once approved, until your H-1B starts (usually October 1). This is the cap-gap. It only works if the petition is filed from April 1 while your OPT is still valid, it's based on a selected registration, and it isn't for a cap-exempt employer. If the petition is denied or withdrawn, the cap-gap ends and you have 60 days to leave.",
  takeaways: [
    "It's automatic. There's no form to file and no new work permit.",
    "Your proof of work permission is an updated I-20 from your school's DSO.",
    "Filed while still on OPT: you can keep working. Filed during the 60-day grace period: status is extended but you can't work.",
    "Leaving the U.S. while the H-1B is pending abandons the change of status.",
    "A denial, withdrawal or rejection ends the cap-gap. Watch the petition's status closely.",
  ],
  sections: [
    {
      id: "what",
      heading: "What the cap-gap is",
      blocks: [
        "Employers can file an H-1B cap petition no earlier than April 1, and the job can start no earlier than October 1, the start of the government's fiscal year. Many students' OPT ends somewhere in between. Without help, they'd have to stop working, or leave, for a few months.",
        "The cap-gap rule fills that gap. Once a qualifying petition is filed, your F-1 status and OPT work permission are extended automatically:",
        {
          kind: "table",
          caption: "How long the cap-gap lasts",
          head: ["Petition status", "Cap-gap extension"],
          rows: [
            ["Pending", "Continues while USCIS decides it"],
            ["Approved", "Until the H-1B start date on the approval, or April 1 of that fiscal year, whichever comes first. For most people that's October 1."],
            ["Denied, withdrawn, revoked or rejected", "Ends. You have 60 days from the notice to leave or change status, unless the reason was a status violation or fraud."],
            ["Approved for consular processing only", "Ends, because the change of status was denied or withdrawn."],
          ],
        },
      ],
    },
    {
      id: "qualify",
      heading: "Who qualifies",
      blocks: [
        "You get the cap-gap if all of these are true:",
        [
          "The petition is **cap-subject**. Petitions from cap-exempt employers, such as many universities and research nonprofits, don't qualify.",
          "It's based on a valid **selected registration** for you, for that fiscal year. See [how the H-1B lottery works](/blog/h1b-lottery).",
          "It asks for a **change of status** to H-1B, not consular processing abroad.",
          "It's filed in the filing period that starts April 1, **while you're still in F-1 status**, including OPT, STEM OPT or the 60-day grace period.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "Filed during your grace period? No work",
          text: "If your OPT has already ended and you're in the 60-day grace period when the petition is filed, your F-1 status is extended, but you can't work until the H-1B starts. Being selected isn't enough: the petition has to actually be filed while you're still on OPT. See [the F-1 60-day grace period](/blog/f1-grace-period-60-days).",
        },
      ],
    },
    {
      id: "proof",
      heading: "Proving you can still work",
      blocks: [
        "Your EAD card shows the old OPT end date, so employers and HR teams will ask for proof. USCIS says the only proof is an updated Form I-20 from your school's designated school official (DSO):",
        {
          kind: "steps",
          items: [
            {
              title: "After the petition is mailed",
              text: "Give your DSO a copy of the petition and the courier or Express Mail receipt. The DSO can issue an updated I-20.",
            },
            {
              title: "After USCIS receipts it",
              text: "Bring your employer's Form I-797 receipt notice with its receipt number. The DSO issues another I-20 showing the cap-gap extension.",
            },
          ],
        },
        "You can keep working while the I-20 is being updated, because the extension is automatic. The I-20 is just proof.",
        "Ask your employer for the receipt number as soon as it arrives. It's also how you follow the petition: see [H-1B case status](/blog/h1b-case-status).",
      ],
    },
    {
      id: "timeline",
      heading: "The OPT to H-1B timeline",
      blocks: [
        {
          kind: "table",
          caption: "One H-1B cap season, from registration to start date",
          head: ["When", "What happens", "Your F-1 status"],
          rows: [
            ["March", "Employer registers you; USCIS runs the wage-weighted selection", "On OPT or STEM OPT as usual"],
            ["From April 1", "Employer files the petition, asking for a change of status", "Cap-gap starts if your OPT ends before the petition is decided"],
            ["While pending", "USCIS reviews; premium processing is optional", "Cap-gap continues. Don't travel abroad"],
            ["Approval", "Form I-797A approval notice", "Cap-gap continues until the start date"],
            ["October 1 (usually)", "H-1B status starts", "You're on H-1B; F-1 and cap-gap end"],
          ],
          note: "USCIS hadn't announced the dates for the next registration (fiscal year 2028) when we checked on December 4, 2026. Recent registrations ran in March.",
        },
        "If you're on regular OPT and eligible for the STEM extension, you can still file for STEM OPT during the cap-gap. You can't once the cap-gap has ended. See [STEM OPT extension](/blog/stem-opt-extension-2026). The usual unemployment limits still apply: 90 days on OPT, 150 in total with STEM OPT. See [the unemployment rule](/blog/opt-unemployment-90-days).",
      ],
    },
    {
      id: "risks",
      heading: "Travel, layoffs and denials",
      blocks: [
        "**Travel.** If you leave the U.S. while the petition and change of status are pending, USCIS treats the change of status as abandoned. After approval you can generally travel and come back in F-1 status before October 1, if you're otherwise admissible. CBP makes the final decision at the border. See [travel on OPT](/blog/travel-on-opt-2026).",
        "**Laid off before the H-1B starts.** If you still have an unexpired OPT card, you can go back to OPT. Your employer must get its withdrawal to USCIS before the H-1B start date, and your DSO asks for a fix in SEVIS. If the withdrawal arrives after the start date, you're already in H-1B status and would need Form I-539 to return to F-1.",
        "**Denied or withdrawn.** The cap-gap ends, and you have 60 days from the notice to leave or change status, unless the denial was for a status violation, misrepresentation or fraud. That's why the day the status changes matters.",
        {
          kind: "callout",
          tone: "info",
          title: "The $100,000 payment",
          text: "USCIS says the $100,000 payment from the September 2025 proclamation, which a September 2026 proclamation extended until September 21, 2027, applies to certain petitions for people outside the U.S. without a valid H-1B visa. It also reports that a federal court vacated its guidance on the payment on June 8, 2026. A change of status from F-1 inside the U.S. is the situation the cap-gap covers; ask your employer how it's filing yours. More in [the H-1B lottery guide](/blog/h1b-lottery). Separately, DHS proposed on August 25, 2026 a $103,265 fee on every cap-subject H-1B petition. It's only a proposal: it isn't final and nobody pays it today. We'll update this page if that changes.",
        },
        "Your employer gets the notices, not you. [Save the H-1B receipt number with us](/sign-up) and we check it with USCIS about once a day. With a plan, we email you as soon as the status changes, so an RFE or a denial never sits unseen while your 60 days run.",
      ],
    },
  ],
  faq: [
    {
      q: "Do I need to apply for the cap-gap extension?",
      a: "No. It's automatic once a qualifying H-1B petition is filed. You don't file anything or get a new EAD. Ask your DSO for an updated I-20 as proof.",
    },
    {
      q: "Can I work during the cap-gap?",
      a: "Yes, if your OPT or STEM OPT was still valid when the petition was filed. If you were already in the 60-day grace period, your status is extended but you can't work until the H-1B starts.",
    },
    {
      q: "When does the cap-gap end?",
      a: "On the H-1B start date on your approval (usually October 1), or April 1 of that fiscal year if that's earlier. It ends sooner if the petition is denied, withdrawn, revoked or rejected.",
    },
    {
      q: "Does being selected in the lottery start the cap-gap?",
      a: "No. Only a filed petition does. Selection just lets your employer file one from April 1.",
    },
    {
      q: "Can I travel during the cap-gap?",
      a: "Not while the petition is pending: leaving abandons the change of status. After approval, you can generally travel and return in F-1 status before your H-1B start date.",
    },
  ],
  sources: [STATUS_SRC.h1bProclamationExtension, STATUS_SRC.h1bCapFeeProposal, SRC.capGap, SRC.sevp, STATUS_SRC.h1bRegistration, STATUS_SRC.h1b, OPT_SRC.stem, OPT_SRC.opt],
  links: [
    { href: "/h1b-cap-gap-calculator", label: "H-1B cap-gap calculator" },
    { href: "/blog/h1b-lottery", label: "H-1B lottery: registration and selection" },
    { href: "/blog/h1b-case-status", label: "H-1B case status" },
    { href: "/opt-date-calculator", label: "OPT date calculator" },
    { href: "/forms/i-129", label: "Form I-129: H-1B petition" },
  ],
};
