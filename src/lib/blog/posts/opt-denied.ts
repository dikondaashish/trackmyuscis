/**
 * Facts checked 2026-12-10 against:
 * - USCIS, Form I-290B page (last updated 11/10/2026; form and instructions edition 05/31/24): 30 calendar days from
 *   the date of service, 33 if mailed; late motions are dismissed unless a late motion to reopen was reasonable and
 *   beyond your control; the fee is on the Fee Schedule.
 * - USCIS, When to Use Form I-290B (/i-290b/eligibility, last updated 04/03/2025): I-765, appeal NO, motion YES.
 * - USCIS, Questions and Answers: Appeals and Motions (last updated 05/14/2024): what a motion to reopen and a motion
 *   to reconsider are, evidence goes in with the motion, a motion doesn't delay the decision or extend a departure
 *   date, service centers try to decide motions within 90 days, abandonment grounds.
 * - USCIS, Instructions for Form I-290B (05/31/24): one form, one receipt number, one box; motion requirements.
 * - USCIS, Form G-1055 Fee Schedule, edition 11/30/26: I-290B $800 general filing; I-765 $520 paper / $470 online.
 * - USCIS, Form I-765 page (last updated 12/01/2026): 08/21/25 edition accepted, 09/15/26 not accepted; new filing
 *   addresses from Dec. 1, 2026, old addresses accepted if postmarked by Jan. 4, 2027.
 * - USCIS, Instructions for Form I-765 (08/21/25): (c)(3)(A)/(B)/(C) windows; "If you fail to do so, we will deny your
 *   OPT request" (30 days after the DSO recommendation); a missed biometrics appointment may lead to denial; a denial
 *   comes with a written notice explaining the basis.
 * - USCIS, OPT for F-1 students page (last updated 11/25/2024): filing windows by OPT type.
 * - USCIS Policy Manual, Volume 2, Part F, Chapter 5 (current as of 2026-12-09): status after a post-completion OPT
 *   denial (60 days from program end or denial, whichever is later), after a STEM OPT denial (expired vs unexpired
 *   EAD), and immediate departure when denied for failure to maintain status.
 * - Study in the States (SEVP), SEVIS Help Hub, F-1 OPT (last updated May 19, 2025): SEVIS shows "Denied"; filing
 *   before the DSO recommendation or after day 30 is denied, the fee is lost and the student must reapply and pay again.
 * - govinfo, 8 CFR 214.2(f)(5)(i), (f)(11) (2025 annual edition, the most recent on govinfo; the vacated July 2026
 *   rule never changed it): filing windows, start date no later than 60 days after program end, written decision with
 *   reasons, "The applicant may not appeal the decision."
 * - govinfo, 8 CFR 274a.13(c): "There shall be no appeal from the denial of the application."
 * - govinfo, 8 CFR 103.5(a)(1): motion deadlines, nonrefundable fee, a motion or a new application doesn't stay the
 *   decision or extend a departure date.
 * - ICE, Travel for F and M students: no re-entry during the 60-day grace period.
 * - Also read, not cited: ICE, Practical training (updated 12/10/2024), nothing on denials.
 *
 * Left out (no official source found today): denial rates or common-reason statistics, how long a refiled OPT takes
 * beyond the published I-765 processing time, whether a DSO can always enter a second recommendation after a denial
 * (the post says to ask), whether a fee waiver applies to an OPT motion, the status of a student while a refiled
 * application is pending, what happens after a denied pre-completion OPT (the Policy Manual covers post-completion
 * and STEM OPT only), and online filing of Form I-290B. The I-765 (c)(3) processing time wasn't re-read today
 * (the tool needs Chrome), so the post links to the processing-time post instead of quoting a number.
 */
import cover from "@/assets/blog/opt-denied.jpg";
import type { BlogPost } from "../types";
import { OPT_SRC } from "./opt-sources";

const SRC = {
  i290b: { label: "USCIS: Form I-290B, Notice of Appeal or Motion", href: "https://www.uscis.gov/i-290b" },
  i290bWhen: { label: "USCIS: When to use Form I-290B (which decisions allow a motion or appeal)", href: "https://www.uscis.gov/i-290b/eligibility" },
  appealsQa: {
    label: "USCIS: Questions and answers, appeals and motions",
    href: "https://www.uscis.gov/forms/all-forms/questions-and-answers-appeals-and-motions",
  },
  i290bInstr: {
    label: "USCIS: Instructions for Form I-290B (PDF)",
    href: "https://www.uscis.gov/sites/default/files/document/forms/i-290binstr.pdf",
  },
  i765Instr: {
    label: "USCIS: Instructions for Form I-765 (PDF)",
    href: "https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf",
  },
  feeSchedule: { label: "USCIS: Form G-1055, Fee Schedule (edition 11/30/26)", href: "https://www.uscis.gov/g-1055" },
  policyManual: {
    label: "USCIS Policy Manual: Volume 2, Part F, Chapter 5, Practical training",
    href: "https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5",
  },
  cfr214: {
    label: "govinfo: 8 CFR 214.2, including (f)(5) and (f)(11) for F-1 students",
    href: "https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-sec214-2",
  },
  cfr274a: {
    label: "govinfo: 8 CFR 274a.13, applications for employment authorization",
    href: "https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-sec274a-13",
  },
  cfr103: {
    label: "govinfo: 8 CFR 103.5, reopening or reconsideration",
    href: "https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-sec103-5",
  },
};

export const optDenied: BlogPost = {
  slug: "opt-denied",
  title: "OPT denied: why it happens, whether you can refile, and what happens to your F-1 status",
  seoTitle: "OPT Denied? Your Options and Deadlines (2026)",
  description:
    "A denied OPT application can't be appealed, but you can file a motion within 30 days or refile in your window. What happens to your F-1 status and the 60 days.",
  topic: "Students & OPT",
  published: "2026-12-10",
  author: "karthik",
  updated: "2026-12-10",
  cover: {
    src: cover,
    alt: "A student sits across a campus office desk from an advisor, both looking at a plain sheet of paper, with a laptop and a plant nearby",
  },
  answer:
    "You can't appeal a denied OPT application: the regulations say there's no appeal, and USCIS lists Form I-765 as motion-only. You can file a motion to reopen or reconsider on Form I-290B ($800) within 30 days of the decision (33 if it was mailed), or file a new I-765 with a new DSO recommendation if you're still inside the filing window. After a post-completion OPT denial, your F-1 status ends 60 days after your program end date or the denial, whichever is later, and a motion doesn't pause that clock.",
  takeaways: [
    "USCIS sends a written notice with the reasons. Read it first: it decides which option fits.",
    "There's no appeal for a denied I-765. A motion to reopen or reconsider on Form I-290B is allowed. The fee is $800.",
    "The motion deadline is 30 days from the decision date, or 33 days if USCIS mailed it. It's not counted from the day you received it.",
    "You can refile only inside the normal window: no later than 60 days after your program end date, and within 30 days of a new DSO recommendation.",
    "Post-completion OPT denied: your F-1 status ends 60 days after your program end date or the denial date, whichever is later. If the denial was for not maintaining status, you must leave right away.",
    "Filing a motion or a new application doesn't extend your stay. Plan with your DSO from day one.",
  ],
  sections: [
    {
      id: "first-steps",
      heading: "What to do in the first few days",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Read the denial notice",
              text: "USCIS must tell you the decision in writing and give the reasons for a denial. The reason decides whether a motion, a new application or another plan makes sense.",
            },
            {
              title: "Write down two dates",
              text: "The date on the decision (your motion deadline runs from it) and your program end date (your refiling window runs from it). Your 60 days run from whichever of the two is later.",
            },
            {
              title: "Talk to your DSO",
              text: "SEVIS updates your OPT request to “Denied” on its own, so your DSO can see it. Ask whether a new recommendation is possible and how many days you have left in the U.S.",
            },
            {
              title: "Don't work without a valid card",
              text: "A denied application gives you no work permission. Only a STEM OPT student whose current OPT card is still valid can keep working, until it expires. USCIS warns that working without authorization can lead to removal and bars on coming back.",
            },
            {
              title: "Get legal advice if the reason is unclear",
              text: "Especially if the notice mentions your F-1 status. [Find an immigration lawyer](/lawyers).",
            },
          ],
        },
      ],
    },
    {
      id: "reasons",
      heading: "Why OPT applications get denied",
      blocks: [
        "USCIS decides each OPT application “on the basis of the DSO's recommendation and other eligibility considerations.” Your notice gives your reason. These are the ones the official sources name:",
        {
          kind: "table",
          caption: "Reasons and rules the official sources describe",
          head: ["Reason", "What the source says"],
          rows: [
            [
              "Filed more than 30 days after the DSO recommendation (post-completion OPT)",
              "The I-765 instructions say USCIS will deny it. SEVP says applications received after day 30 will be denied.",
            ],
            [
              "Filed before the DSO entered the recommendation in SEVIS",
              "SEVP says USCIS will deny it, the fee is lost, and you have to reapply and pay again.",
            ],
            [
              "Filed outside the window",
              "Post-completion OPT must be filed no earlier than 90 days before and no later than 60 days after your program end date.",
            ],
            [
              "Not eligible for OPT",
              "SEVP lists the rules: a full academic year of full-time study, OPT time left at this degree level, less than 12 months of full-time CPT, and work related to your major.",
            ],
            [
              "Missed biometrics or an unanswered request for evidence",
              "The I-765 instructions say USCIS may deny if you miss biometrics. USCIS gives a missed RFE deadline as an example of a denial for abandonment.",
            ],
            [
              "Not maintaining F-1 status",
              "The USCIS Policy Manual covers this case separately: you must leave the U.S. right away.",
            ],
          ],
          note: "Sources: [I-765 instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf), [SEVP's OPT guide](https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/f-1-optional-practical-training-opt), [USCIS OPT page](https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-opt-for-f-1-students), [USCIS Policy Manual](https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5).",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Rejected isn't the same as denied",
          text: "A wrong fee, a missing signature or pages from an edition USCIS doesn't accept can lead to a rejection: the package comes back without a decision. USCIS accepts the 08/21/25 edition of Form I-765 and isn't accepting the 09/15/26 edition. If yours was rejected, fix the problem and file again inside your window.",
        },
      ],
    },
    {
      id: "appeal",
      heading: "Can you appeal? No, but you can file a motion",
      blocks: [
        "Two regulations say it plainly. The F-1 rule says “The applicant may not appeal the decision,” and the work permit rule says “There shall be no appeal from the denial of the application.” USCIS's own chart of Form I-290B uses lists Form I-765 as: appeal no, motion yes.",
        "A motion asks the same USCIS office to look at its decision again. There are two kinds:",
        {
          kind: "table",
          caption: "The two motions",
          head: ["", "Motion to reopen", "Motion to reconsider"],
          rows: [
            [
              "What it argues",
              "New facts, backed by documents, that show you were eligible when you filed",
              "The decision applied the law or USCIS policy wrongly, based on the record at the time",
            ],
            ["New evidence?", "Yes, it must state new facts. Sending the same evidence again doesn't count", "No. USCIS doesn't consider new facts on this motion"],
            ["Example", "The denial was for a missed RFE, but the RFE went to the wrong address", "USCIS counted your filing date wrong and you were inside the 30 days"],
          ],
          note: "You can file both in one Form I-290B by choosing the combined box. Source: USCIS, [appeals and motions Q&A](https://www.uscis.gov/forms/all-forms/questions-and-answers-appeals-and-motions) and [I-290B instructions](https://www.uscis.gov/sites/default/files/document/forms/i-290binstr.pdf).",
        },
        {
          kind: "table",
          caption: "Filing a motion on a denied OPT application",
          head: ["Item", "The rule"],
          rows: [
            ["Form", "Form I-290B, Notice of Appeal or Motion. One form for one receipt number"],
            ["Fee", "$800 (Fee Schedule edition 11/30/26). The regulation calls it nonrefundable"],
            ["Deadline", "30 calendar days from the date of the decision, or 33 if USCIS mailed it. The date USCIS mailed it counts, not the day it arrived"],
            ["Late motion", "Dismissed, unless USCIS excuses a late motion to reopen because the delay was reasonable and beyond your control"],
            ["Evidence", "Everything goes in with the motion. You can't send it later"],
            ["Where", "The address on USCIS's I-290B filing addresses page. Never send it to the AAO"],
            ["How long", "USCIS says service centers try to decide motions within 90 days"],
          ],
          note: "Sources: [Form I-290B](https://www.uscis.gov/i-290b), [Fee Schedule](https://www.uscis.gov/g-1055), [8 CFR 103.5](https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-sec103-5).",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "A motion doesn't stop your clock",
          text: "USCIS says filing a motion doesn't delay the decision from taking effect or extend a departure date. The regulation says the same about filing a new application. Your 60 days keep running while the motion waits.",
        },
        "A motion fits when USCIS made a mistake, or when you have proof that was missing from the record. If you really did file late or weren't eligible, a motion is unlikely to change that, because a motion to reopen has to show you were eligible when you filed. A licensed attorney can read your notice and tell you which applies. [Find an immigration lawyer](/lawyers).",
      ],
    },
    {
      id: "refile",
      heading: "Can you refile OPT after a denial?",
      blocks: [
        "SEVP's guidance says a student whose application was denied for filing too early or too late “will have to reapply for OPT and pay the fee again.” A new application follows the same rules as the first one:",
        {
          kind: "table",
          caption: "Refiling windows",
          head: ["Type", "The new I-765 must be filed"],
          rows: [
            [
              "Post-completion OPT",
              "No later than 60 days after your program end date, and within 30 days of your DSO's new recommendation in SEVIS",
            ],
            [
              "STEM OPT extension",
              "Up to 90 days before your current OPT card expires, and within 60 days of your DSO's recommendation. You must still be in a valid period of post-completion OPT",
            ],
          ],
          note: "Sources: [8 CFR 214.2(f)(11)](https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-sec214-2), [USCIS OPT page](https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-opt-for-f-1-students), [USCIS Policy Manual](https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5).",
        },
        "The regulation gives no extra time for refiling. If your program ended more than 60 days ago, a new post-completion OPT application at this degree level would fall outside the window. Use our [OPT date calculator](/opt-date-calculator) to see your own dates, and confirm them with your DSO.",
        {
          kind: "steps",
          items: [
            { title: "Ask your DSO for a new recommendation", text: "The DSO enters it in SEVIS and gives you a new signed Form I-20. Don't file before that." },
            { title: "File within 30 days of it", text: "The fee is $470 online or $520 on paper. Use the 08/21/25 edition if you file on paper." },
            {
              title: "Use the new address if you mail it",
              text: "USCIS changed the I-765 filing addresses on December 1, 2026. It accepts forms sent to an old address if they're postmarked on or before January 4, 2027.",
            },
            {
              title: "Pick a start date you can still use",
              text: "It can't be more than 60 days after your program end date. Your OPT starts on that date or the approval date, whichever is later.",
            },
          ],
        },
        "Premium processing costs $1,780 for OPT and STEM OPT. See [OPT processing time in 2026](/blog/opt-processing-time-2026) for the current wait.",
      ],
    },
    {
      id: "status",
      heading: "What happens to your F-1 status and the 60-day grace period",
      blocks: [
        "The USCIS Policy Manual spells out what a denial does to your stay:",
        {
          kind: "table",
          caption: "Your status after a denial",
          head: ["Your situation", "Work", "F-1 status"],
          rows: [
            ["Post-completion OPT denied", "None", "Ends 60 days after your program end date or the denial date, whichever is later"],
            ["STEM OPT extension denied, your OPT card already expired", "Ends on the denial date", "Ends 60 days after the denial date"],
            ["STEM OPT extension denied, your OPT card still valid", "Continues until the card expires", "The Policy Manual doesn't say. Ask your DSO"],
            ["Denied because you didn't maintain F-1 status", "None", "No grace period. You must leave the U.S. right away"],
          ],
          note: "Source: USCIS Policy Manual, [Volume 2, Part F, Chapter 5](https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5), current as of December 9, 2026.",
        },
        "Example: your program ended on October 1 and USCIS denied your post-completion OPT on November 20. Sixty days after October 1 is November 30, and sixty days after the denial is January 19, so your status ends on the later date, January 19. A motion filed in December doesn't move that date. If you refile instead, the deadline is November 30, 60 days after your program end date.",
        "In those days you can prepare to leave, ask your DSO about a transfer or a new program at a higher level, or apply to change to another status. The [60-day grace period guide](/blog/f1-grace-period-60-days) explains each one. ICE says the grace period is only to prepare to leave, so you can't re-enter on it.",
      ],
    },
    {
      id: "dso",
      heading: "Your DSO's role",
      blocks: [
        [
          "**Before filing:** the DSO checks that you're eligible, enters the recommendation in SEVIS and gives you a signed Form I-20. USCIS decides on the basis of that recommendation.",
          "**After a denial:** SEVIS changes your OPT request to “Denied” automatically. Your DSO can see your record, your dates and the time you have left.",
          "**For a refile:** you need a new recommendation from the DSO, and the 30-day filing clock starts from it.",
          "**For your next step:** a transfer or a change to a higher education level starts with your DSO.",
        ],
        "A motion goes to the USCIS office that made the decision, not to your school.",
      ],
    },
    {
      id: "track",
      heading: "Keep an eye on what comes next",
      blocks: [
        "Whichever way you go, you'll be waiting on USCIS again with a deadline running. [Save the new receipt number with us](/sign-up), for the refiled I-765 or for the motion once its receipt notice arrives. We check it with USCIS about once a day and explain each new status in plain English. With a plan, we email you as soon as it changes, so a request for evidence never sits unseen. If the status reads “Case Was Denied”, see [what that status means](/status-explained/case-was-denied).",
      ],
    },
  ],
  faq: [
    {
      q: "Can I appeal a denied OPT application?",
      a: "No. The regulations say there's no appeal from an OPT or work permit denial, and USCIS lists Form I-765 as motion-only. You can file a motion to reopen or reconsider on Form I-290B.",
    },
    {
      q: "How long do I have to file a motion after OPT is denied?",
      a: "30 calendar days from the date of the decision, or 33 days if USCIS mailed it. The clock starts on the decision date, not the day you received the notice.",
    },
    {
      q: "Can I refile OPT after it was denied?",
      a: "Yes, if you're still inside the window: no later than 60 days after your program end date, and within 30 days of a new DSO recommendation. You pay the I-765 fee again.",
    },
    {
      q: "How long can I stay in the U.S. after my OPT is denied?",
      a: "For post-completion OPT, until 60 days after your program end date or the denial date, whichever is later. If USCIS denied it because you didn't maintain F-1 status, you must leave right away.",
    },
    {
      q: "How much does a motion to reopen OPT cost?",
      a: "$800 on Form I-290B, under the Fee Schedule edition dated 11/30/26. The fee isn't refunded if the motion fails.",
    },
  ],
  sources: [
    SRC.i290b,
    SRC.i290bWhen,
    SRC.appealsQa,
    SRC.i290bInstr,
    SRC.feeSchedule,
    OPT_SRC.i765,
    SRC.i765Instr,
    OPT_SRC.opt,
    SRC.policyManual,
    OPT_SRC.sevpOpt,
    OPT_SRC.iceTravel,
    SRC.cfr214,
    SRC.cfr274a,
    SRC.cfr103,
  ],
  fill: "i-765",
  links: [
    { href: "/status-explained/case-was-denied", label: "What “Case Was Denied” means" },
    { href: "/blog/f1-grace-period-60-days", label: "The F-1 60-day grace period" },
    { href: "/blog/opt-processing-time-2026", label: "OPT processing time in 2026" },
    { href: "/opt-date-calculator", label: "OPT date calculator" },
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
