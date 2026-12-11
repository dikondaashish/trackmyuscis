/**
 * Facts read 2026-12-11:
 * - USCIS Alerts list (uscis.gov/news/alerts, newest item December 9, 2026). No alert after August 28, 2026
 *   updates the hold policies; the newest hold-related items are the three below.
 * - USCIS alert "Recent Court Order on Hold Policies" (updated 08/28/2026): on Aug. 24, 2026 the N.D. Cal.
 *   (Red Eagle Law, L.C., et al. v. Joseph B. Edlow, 26-cv-04850-CRB) enjoined PM-602-0192 and PM-602-0194;
 *   USCIS "is ordered to adjudicate applications in the normal course of USCIS' process"; the certified
 *   class (citizens or natives of the 39 countries in Proclamations 10949 or 10998, or the Palestinian
 *   Authority, with an I-589 or other benefit application pending that is subject to either hold and not
 *   finally decided as of class certification); USCIS "strongly disagrees" but "will follow its terms
 *   pending possible further judicial review"; "USCIS will issue updated instructions pending further
 *   litigation developments."
 * - USCIS alert "Court Order on Hold Policies" (updated 06/12/2026): on June 5, 2026 the D.R.I. (Dorcas
 *   International Institute of Rhode Island, et al. v. USCIS, 26-cv-00132-JJM-PAS) vacated PM-602-0192,
 *   PM-602-0194 and PA 2025-26; final judgment June 11, 2026; effective immediately and agency-wide, to be
 *   "treated as if they are not in effect"; same "updated instructions" sentence.
 * - USCIS alert "Update on USCIS' Strengthened Screening and Vetting" (released 03/30/2026, updated
 *   06/12/2026): the three hold memos; an internal process for lifting holds; holds lifted for some groups
 *   (certain petitions filed by U.S. citizens, intercountry adoption forms, certain rescheduled oath
 *   ceremonies, certain EADs, asylum applications from non-high-risk countries, physicians and others).
 * - USCIS alert "Court Order on Diversity Immigrant Visa Program Hold Policy" (updated 09/04/2026): Medani
 *   v. Trump, 26-cv-6332 (N.D. Cal.), Aug. 28, 2026, temporarily vacated PM-602-0193 for the FY-2026 DV
 *   subclass "during the remainder of the Diversity Visa fiscal year".
 * - USCIS Policy Memoranda page and the PDFs of PM-602-0192 (Dec. 2, 2025), PM-602-0193 and PM-602-0194
 *   (Jan. 1, 2026). 0192 and 0194 now carry the stamp "This memorandum is no longer in effect due to court
 *   orders" pointing to the Dorcas and Red Eagle alerts. 0192: hold on all I-589s regardless of
 *   nationality and on benefit requests from the 19 PP 10949 countries (country of birth or citizenship).
 *   0194: hold on all pending benefit applications for people from PP 10998 countries (nationality, birth,
 *   citizenship by investment, Palestinian Authority documents); footnote: a hold "allows a case to proceed
 *   through processing, up to final adjudication."
 * - Federal Register: Proclamation 10949 (90 FR 24497) and Proclamation 10998 (90 FR 59717), linked for the
 *   country lists.
 * - USCIS alert "USCIS Updated Guidance on Address Reporting Requirements" (12/09/2026): USCIS doesn't
 *   recognize address changes filed with USPS; report within 10 days; Policy Manual guidance effective
 *   Jan. 8, 2027.
 * - USCIS Contact Center page (updated 10/13/2026): 800-375-5283, live help Monday to Friday 8 a.m. to 8 p.m.
 *   Eastern; Tier 1 handles case status and expedites; self-service tools "will have the same information
 *   that is available to the USCIS Contact Center". USCIS "Checking Your Case Status Online" (updated
 *   08/25/2020): last action and next steps; online account shows up to the last five actions.
 * - DHS CIS Ombudsman pages: "How to Submit a Case Assistance Request" (updated 04/13/2026), "DHS Form 7001,
 *   Request for Case Assistance" (updated 02/18/2026), "Case Assistance Alerts" (updated 03/11/2025, alert of
 *   May 16, 2024 on the case inquiry date: processing time is how long 80% of cases decided in the past six
 *   months took; the inquiry date is separate; the two messages after entering a receipt date), and the CIS
 *   Ombudsman page (updated 05/13/2026, 6 U.S.C. 272 duties).
 * - govinfo.gov, U.S. Code 2024 edition: 28 U.S.C. 1361 (mandamus), 28 U.S.C. 1654 (parties may plead their
 *   own cases), 28 U.S.C. 1914(a) ($350 filing fee), 5 U.S.C. 555(b) ("within a reasonable time") and
 *   5 U.S.C. 706(1) ("unlawfully withheld or unreasonably delayed").
 * - uscourts.gov: Civil Cases (complaint, filing fee, in forma pauperis) and the District Court Miscellaneous
 *   Fee Schedule (effective December 1, 2026: $61 administrative fee for a civil action).
 * - justice.gov: Office of Immigration Litigation page (updated July 7, 2026) and Justice Manual 4-7.000
 *   (support to U.S. Attorneys' offices on "mandamus litigation seeking to compel government action").
 * Left out: the court's own docket for Red Eagle Law (no official court page found; only third-party
 * trackers, which mention a later stay order whose scope we couldn't confirm). The e-Request pages and the
 * processing-times tool on egov.uscis.gov block automated reads, so they're linked, not quoted; the 30-day
 * response time for an inquiry isn't repeated here for that reason. No success rates, timelines or lawyer
 * fees for mandamus suits (no official source). No list of the 39 countries (linked to the proclamations
 * instead). PA 2025-26 is named only as USCIS names it. The DHS tip-sheet PDFs returned 404.
 * Demand (Keyword Planner, US, monthly): "uscis ombudsman" 1K–10K, "writ of mandamus uscis" 100–1K,
 * "mandamus lawsuit uscis" (rising), "uscis case status not updating", "case stuck uscis",
 * "uscis administrative hold".
 */
import cover from "@/assets/blog/uscis-case-stuck.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const ALERT = "https://www.uscis.gov/newsroom/alerts";
const DHS = "https://www.dhs.gov";
const GOVINFO = "https://www.govinfo.gov/content/pkg";

const SRC = {
  alerts: { label: "USCIS: Alerts", href: "https://www.uscis.gov/news/alerts" },
  redEagle: { label: "USCIS: Recent court order on hold policies (August 28, 2026)", href: `${ALERT}/recent-court-order-on-hold-policies` },
  dorcas: { label: "USCIS: Court order on hold policies (June 12, 2026)", href: `${ALERT}/court-order-on-hold-policies` },
  vetting: {
    label: "USCIS: Update on USCIS' strengthened screening and vetting (March 30, 2026, updated June 12, 2026)",
    href: `${ALERT}/update-on-uscis-strengthened-screening-and-vetting`,
  },
  dvHold: {
    label: "USCIS: Court order on Diversity Immigrant Visa Program hold policy (September 4, 2026)",
    href: `${ALERT}/court-order-on-diversity-immigrant-visa-program-hold-policy`,
  },
  memos: { label: "USCIS: Policy memoranda", href: "https://www.uscis.gov/legal-resources/policy-memoranda" },
  pm0192: {
    label: "USCIS: PM-602-0192, Hold and review of pending asylum applications and benefit applications from high-risk countries (PDF)",
    href: "https://www.uscis.gov/sites/default/files/document/policy-alerts/PM-602-0192-PendingApplicationsHighRiskCountries-20251202.pdf",
  },
  pm0194: {
    label: "USCIS: PM-602-0194, Hold and review of benefit applications from additional high-risk countries (PDF)",
    href: "https://www.uscis.gov/sites/default/files/document/policy-alerts/PM-602-0194-PendingApplicationsAdditionalHighRiskCountries-20260101.pdf",
  },
  pp10949: {
    label: "Federal Register: Proclamation 10949 (90 FR 24497, June 10, 2025)",
    href: "https://www.federalregister.gov/documents/2025/06/10/2025-10669/restricting-the-entry-of-foreign-nationals-to-protect-the-united-states-from-foreign-terrorists-and",
  },
  pp10998: {
    label: "Federal Register: Proclamation 10998 (90 FR 59717, December 19, 2025)",
    href: "https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states",
  },
  address: {
    label: "USCIS: Updated guidance on address reporting requirements (December 9, 2026)",
    href: `${ALERT}/uscis-updated-guidance-on-address-reporting-requirements`,
  },
  ombudsman: { label: "DHS: CIS Ombudsman", href: `${DHS}/cis-ombudsman` },
  caseAssistance: { label: "DHS CIS Ombudsman: How to submit a case assistance request", href: `${DHS}/case-assistance` },
  form7001: { label: "DHS CIS Ombudsman: DHS Form 7001, Request for Case Assistance", href: `${DHS}/topic/cis-ombudsman/7001` },
  ombudsmanAlerts: { label: "DHS CIS Ombudsman: Case assistance alerts", href: `${DHS}/case-assistance-alerts` },
  mandamus: {
    label: "U.S. Code: 28 U.S.C. 1361, action to compel an officer of the United States to perform his duty",
    href: `${GOVINFO}/USCODE-2024-title28/html/USCODE-2024-title28-partIV-chap85-sec1361.htm`,
  },
  apa555: {
    label: "U.S. Code: 5 U.S.C. 555, ancillary matters (agencies must conclude matters within a reasonable time)",
    href: `${GOVINFO}/USCODE-2024-title5/html/USCODE-2024-title5-partI-chap5-subchapII-sec555.htm`,
  },
  apa706: {
    label: "U.S. Code: 5 U.S.C. 706, scope of review",
    href: `${GOVINFO}/USCODE-2024-title5/html/USCODE-2024-title5-partI-chap7-sec706.htm`,
  },
  selfRep: {
    label: "U.S. Code: 28 U.S.C. 1654, appearance personally or by counsel",
    href: `${GOVINFO}/USCODE-2024-title28/html/USCODE-2024-title28-partV-chap111-sec1654.htm`,
  },
  filingFee: {
    label: "U.S. Code: 28 U.S.C. 1914, district court filing fees",
    href: `${GOVINFO}/USCODE-2024-title28/html/USCODE-2024-title28-partV-chap123-sec1914.htm`,
  },
  feeSchedule: {
    label: "U.S. Courts: District Court Miscellaneous Fee Schedule (effective December 1, 2026)",
    href: "https://www.uscourts.gov/court-programs/fees/district-court-miscellaneous-fee-schedule",
  },
  civilCases: { label: "U.S. Courts: Civil cases", href: "https://www.uscourts.gov/about-federal-courts/types-cases/civil-cases" },
  oil: { label: "U.S. Department of Justice: Office of Immigration Litigation", href: "https://www.justice.gov/civil/office-immigration-litigation" },
  jm: { label: "U.S. Department of Justice: Justice Manual 4-7.000, Immigration litigation", href: "https://www.justice.gov/jm/jm-4-7000-immigration-litigation" },
};

export const uscisCaseStuck: BlogPost = {
  slug: "uscis-case-stuck",
  title: "USCIS case stuck? Why it happens in 2026 and what you can do",
  seoTitle: "USCIS Case Stuck? Inquiry, Ombudsman and Mandamus",
  description:
    "Why a USCIS case stalls and what to do, step by step: the inquiry date, a case inquiry, the CIS Ombudsman, the 2026 hold memos and a mandamus lawsuit.",
  topic: "Case status",
  published: "2026-12-11",
  author: "charlie",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A man at a kitchen table makes a phone call while looking at his laptop, with a stack of envelopes beside him",
  },
  answer:
    "Most cases that look stuck are still inside USCIS's normal time, because the status only changes at milestones. Check your case against USCIS's processing times first. Once it's past the inquiry date, send a case inquiry; if 60 days pass without a fix, the CIS Ombudsman can step in, and as a last resort a federal judge can be asked, in a mandamus lawsuit, to order USCIS to decide.",
  takeaways: [
    "Check the inquiry date on USCIS's processing times page, not just the processing time. They aren't the same date.",
    "Past the inquiry date? Send a case inquiry online, by secure message, through Emma or by calling 800-375-5283.",
    "The CIS Ombudsman, an office in DHS that isn't part of USCIS, can help once you've asked USCIS in the last 90 days and given it 60 days.",
    "USCIS's 2025 and 2026 hold memos (PM-602-0192 and PM-602-0194) were vacated and enjoined by two federal courts. USCIS says it's following the orders.",
    "A mandamus lawsuit asks a federal judge to order USCIS to decide your case. It can't order an approval, and it's a step to take with a lawyer.",
  ],
  sections: [
    {
      id: "normal-time",
      heading: "First, check whether your case is really late",
      blocks: [
        "Your case status only changes when something happens: a receipt, biometrics, a request for evidence, an interview or a decision. Months with no change is common. See [why a status doesn't change](/answers/why-has-my-uscis-case-status-not-changed).",
        "USCIS's processing times page shows two things, and the CIS Ombudsman points out that people mix them up:",
        [
          "**Processing time:** how long it took USCIS to finish 80% of the cases it decided in the past six months, for your form, category and office. It doesn't tell you when USCIS will act on your case.",
          "**Inquiry date:** the earliest date you can ask USCIS about your case. You find it under \"When can I ask about my case?\" by entering the receipt date from your notice.",
        ],
        {
          kind: "steps",
          items: [
            { title: "Find your receipt date", text: "It's on the receipt notice USCIS sent you (Form I-797C)." },
            {
              title: "Open USCIS's processing times page",
              text: "Pick your form, your category and the office handling your case, then select \"Get processing time.\" Our [processing times page](/processing-times) walks you through it.",
            },
            {
              title: "Scroll to \"When can I ask about my case?\"",
              text: "Enter your receipt date and select \"Get Inquiry Date.\"",
            },
            {
              title: "Read the message",
              text: "\"Your case is processing normally\" means wait, and it shows the date you can ask. \"You can send us questions about your case\" means you can send a service request now. The Ombudsman says the inquiry date can change, so check it again.",
            },
          ],
        },
        "If your form isn't in the list, the Ombudsman says you can send a case inquiry once it has been pending more than six months from your receipt date. For more on reading the numbers, see [how long USCIS takes](/answers/how-long-does-uscis-take).",
      ],
    },
    {
      id: "plan",
      heading: "Where your case is, and what you can do",
      blocks: [
        {
          kind: "table",
          caption: "Your options as a case gets older",
          head: ["Where your case is", "What you can do"],
          rows: [
            ["Before the inquiry date", "Wait. Keep your address current. Ask for an expedite if you qualify, or use premium processing if your form has it."],
            ["Past the inquiry date", "Send a case inquiry to USCIS. Keep the date and any reference number."],
            ["Inquiry sent in the last 90 days, no fix after 60 days", "Ask the CIS Ombudsman for case assistance with DHS Form 7001."],
            ["Still no decision, or serious harm from the wait", "Talk to a licensed immigration lawyer about your options, which can include a mandamus lawsuit."],
          ],
          note: "Sources: DHS CIS Ombudsman, [How to submit a case assistance request](https://www.dhs.gov/case-assistance) and [Case assistance alerts](https://www.dhs.gov/case-assistance-alerts); USCIS, [Contact Center](https://www.uscis.gov/contactcenter). Checked December 11, 2026.",
        },
      ],
    },
    {
      id: "inquiry",
      heading: "Ask USCIS: a case inquiry, the Contact Center or an expedite",
      blocks: [
        "Once you're past the inquiry date, the CIS Ombudsman lists four ways to ask USCIS:",
        [
          "**e-Request:** USCIS's online form for a case outside normal processing times, on [egov.uscis.gov](https://egov.uscis.gov/e-request/Intro.do).",
          "**Secure message:** from your USCIS online account.",
          "**Emma:** the chat on uscis.gov, which may connect you to a live agent.",
          "**Phone:** the USCIS Contact Center at 800-375-5283 (TTY 800-767-1833). Live help runs Monday to Friday, 8 a.m. to 8 p.m. Eastern. See [how to reach a live person](/blog/uscis-phone-number-live-person).",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "Calling won't show you more than the website",
          text: "USCIS says Case Status Online and your online account have the same information the Contact Center has. Call when you need something done, such as an inquiry, an expedite or a missing notice, not to learn more about your status.",
        },
        "Your member of Congress's local office can also contact USCIS for you. See [what to do about a delayed case](/answers/contact-uscis-about-delayed-case).",
        "**Expedite request.** You don't have to wait for the inquiry date to ask USCIS to take your case out of order. You need a reason USCIS accepts, such as severe financial loss, an emergency or a clear USCIS error, and evidence for it. USCIS won't consider one for a form that has premium processing. Our [expedite guide](/blog/uscis-expedite-request) covers the five grounds and what to send.",
      ],
    },
    {
      id: "ombudsman",
      heading: "The CIS Ombudsman: help when USCIS doesn't answer",
      blocks: [
        "The Office of the Citizenship and Immigration Services Ombudsman is an independent office in the Department of Homeland Security. It isn't part of USCIS. Its job, set by law (6 U.S.C. 272), is to help people resolve problems with USCIS and to suggest fixes to how USCIS works.",
        "You ask for help with **DHS Form 7001, Request for Case Assistance**, submitted online on dhs.gov. Applicants, petitioners, employers, attorneys and accredited representatives can file it. Family members, a member of Congress's staff or a school official (DSO) can file for you with your written consent.",
        {
          kind: "table",
          caption: "When the Ombudsman can help with a slow case",
          head: ["Your situation", "Can the Ombudsman help?"],
          rows: [
            ["You contacted USCIS in the last 90 days, gave it at least 60 days, and your inquiry date has passed", "Yes"],
            ["USCIS approved your expedite request more than 60 days ago with no notice or decision since", "Yes"],
            ["Your form has a processing time set by law or regulation, such as Form N-400, an L-1 Form I-129 or a Special Immigrant Juvenile Form I-360", "Yes, even before the inquiry date, once you've contacted USCIS"],
            ["It's before your inquiry date", "No"],
            ["No posted processing time, and less than 6 months since you filed and sent an inquiry", "No"],
            ["USCIS recently denied your expedite request", "No"],
            ["Your member of Congress asked USCIS about the case less than 45 days ago", "No"],
          ],
          note: "Source: DHS CIS Ombudsman, [How to submit a case assistance request](https://www.dhs.gov/case-assistance) (updated April 13, 2026), checked December 11, 2026.",
        },
        "It can also help with notices or cards that never arrived, a child about to age out, military families, improper rejections, typos on cards, and approved petitions that weren't sent on to the Department of State.",
        {
          kind: "callout",
          tone: "warning",
          title: "What the Ombudsman can't do",
          text: "It can't make USCIS act, approve or deny a case, or give legal advice. A request doesn't extend any USCIS deadline and doesn't replace an appeal or motion, so answer a request for evidence or file an appeal on time no matter what. The Ombudsman also says to expect a wait because of the number of requests it gets.",
        },
        {
          kind: "steps",
          items: [
            { title: "Save proof that you asked USCIS", text: "The date of your e-Request, secure message or call, and any reference number." },
            { title: "Fill in DHS Form 7001 online", text: "Put the applicant or petitioner in section 5, not the beneficiary or lawyer. If a lawyer's contact details appear anywhere, include their signed Form G-28, or the request is closed." },
            { title: "Upload your documents", text: "Your receipt notice and anything that shows the problem. T, U, VAWA, asylee and refugee applicants also upload a page with a handwritten signature." },
            { title: "Keep your confirmation", text: "The Ombudsman's page lets you check the status of your request and upload more documents after you submit it." },
          ],
        },
      ],
    },
    {
      id: "holds",
      heading: "USCIS's adjudication holds and the court orders",
      blocks: [
        "Some cases weren't slow by accident. In December 2025 and January 2026, USCIS told its officers to hold certain pending cases until they had a fuller review. Here is what the official pages say, as of December 11, 2026.",
        {
          kind: "table",
          caption: "The hold memos",
          head: ["Memo", "Date", "Who it covered"],
          rows: [
            ["PM-602-0192", "December 2, 2025", "Every pending asylum application (Form I-589), from any country, and pending benefit requests from people born in or citizens of the 19 countries in Proclamation 10949"],
            ["PM-602-0194", "January 1, 2026", "Pending benefit applications from people whose nationality, country of birth or citizenship-by-investment is one of the countries in Proclamation 10998, or who travel on Palestinian Authority documents"],
          ],
          note: "Together the two proclamations list 39 countries. See [Proclamation 10949](https://www.federalregister.gov/documents/2025/06/10/2025-10669/restricting-the-entry-of-foreign-nationals-to-protect-the-united-states-from-foreign-terrorists-and) and [Proclamation 10998](https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states) for the lists. A separate memo, PM-602-0193, held Diversity Visa green card applications.",
        },
        "USCIS said the memos were based on those proclamations and meant to strengthen screening and vetting. PM-602-0194 explains that a hold let a case move through processing, but not to a final decision. In a March 2026 update, USCIS said it had lifted holds for some groups, such as certain petitions filed by U.S. citizens, certain work permits, oath ceremonies that had been rescheduled, and asylum applications from countries not on the list.",
        {
          kind: "table",
          caption: "What the courts ordered",
          head: ["Date", "Court and case", "What USCIS says the order does"],
          rows: [
            ["June 5, 2026 (final judgment June 11)", "U.S. District Court for the District of Rhode Island, Dorcas International Institute of Rhode Island v. USCIS, 26-cv-00132", "Vacated PM-602-0192, PM-602-0194 and Policy Alert PA 2025-26, agency-wide. USCIS says they \"should be treated as if they are not in effect.\""],
            ["August 24, 2026", "U.S. District Court for the Northern District of California, Red Eagle Law, L.C. v. Edlow, 26-cv-04850-CRB", "Enjoined PM-602-0192 and PM-602-0194 and ordered USCIS to decide applications \"in the normal course of USCIS' process.\" Certified a class (below)."],
            ["August 28, 2026", "U.S. District Court for the Northern District of California, Medani v. Trump, 26-cv-6332", "Temporarily vacated the Diversity Visa hold (PM-602-0193) for FY 2026 Diversity Visa selectees and their family members, for the rest of that program year."],
          ],
          note: "Source: USCIS alerts of [June 12](https://www.uscis.gov/newsroom/alerts/court-order-on-hold-policies), [August 28](https://www.uscis.gov/newsroom/alerts/recent-court-order-on-hold-policies) and [September 4, 2026](https://www.uscis.gov/newsroom/alerts/court-order-on-diversity-immigrant-visa-program-hold-policy). Checked December 11, 2026.",
        },
        "The class in the August 24 order covers people who are citizens or natives of one of the 39 countries or the Palestinian Authority, who have an asylum application or another benefit application pending with USCIS, held under PM-602-0192 or PM-602-0194, and not finally decided when the class was certified.",
        "**What USCIS says now.** In each alert USCIS says it strongly disagrees with the order but will follow it while further court review is possible. It also says it \"will issue updated instructions pending further litigation developments.\" As of December 11, 2026, USCIS's alerts page shows no newer update on these holds, and the PDFs of PM-602-0192 and PM-602-0194 on its policy memo page are now marked \"This memorandum is no longer in effect due to court orders.\"",
        {
          kind: "callout",
          tone: "info",
          title: "If you think a hold affected your case",
          text: "Use the same steps as any late case: check the inquiry date, send an inquiry, then go to the Ombudsman. If you may be in the certified class, or your case is still not moving, a licensed immigration lawyer can tell you what the orders mean for you. Court cases change, so check [USCIS's alerts page](https://www.uscis.gov/news/alerts) for anything newer than this post.",
        },
      ],
    },
    {
      id: "mandamus",
      heading: "A mandamus lawsuit, explained plainly",
      blocks: [
        "A mandamus lawsuit is a case you file in federal district court asking a judge to order a government agency to do its job. For a stuck USCIS case, the job is to make a decision. It's the last step, after asking USCIS and the Ombudsman.",
        {
          kind: "table",
          caption: "The laws behind it",
          head: ["Law", "What it says"],
          rows: [
            ["28 U.S.C. 1361 (mandamus)", "District courts can hear \"any action in the nature of mandamus\" to make a federal officer or agency \"perform a duty owed to the plaintiff.\""],
            ["5 U.S.C. 555(b)", "\"Within a reasonable time,\" each agency must \"proceed to conclude a matter presented to it.\""],
            ["5 U.S.C. 706(1)", "A court reviewing an agency shall \"compel agency action unlawfully withheld or unreasonably delayed.\""],
          ],
          note: "Source: U.S. Code, 2024 edition, on govinfo.gov. Checked December 11, 2026.",
        },
        "**It asks for a decision, not an approval.** These laws let a court order an agency to act. None of them tells USCIS which way to decide. After a lawsuit, USCIS can still approve, deny or send a request for evidence, so a weak application stays weak.",
        "**How it starts.** The U.S. Courts explain that a civil case begins when the person suing files a complaint and pays the filing fee. The fee set by law is $350 (28 U.S.C. 1914), plus a $61 administrative fee under the court fee schedule effective December 1, 2026. Someone who can't pay can ask to proceed without the fee (in forma pauperis). Lawyer's fees are separate.",
        "**Who's on the other side.** The Justice Department's Office of Immigration Litigation defends USCIS in immigration benefit cases in federal court, and the Justice Manual says it supports U.S. Attorneys' offices on \"mandamus litigation seeking to compel government action.\"",
        {
          kind: "callout",
          tone: "warning",
          title: "Do this with a lawyer",
          text: "The law lets you represent yourself in federal court (28 U.S.C. 1654), but a lawsuit has strict court rules, and it's filed against the agency that decides your case. A licensed immigration attorney can tell you whether your wait is long enough to sue over, what could go wrong, and what it will cost. [Find an immigration lawyer](/lawyers). This post isn't legal advice.",
        },
      ],
    },
    {
      id: "status",
      heading: "What the online status can and can't show",
      blocks: [
        [
          "**It shows:** the last action on your case and the next step, if there is one. A USCIS online account shows up to the last five actions.",
          "**It doesn't show:** where your file sits in line, how many cases are ahead of you, or why an officer hasn't acted. USCIS's status pages don't say a hold appears in the status, so a held case can look like any other waiting case.",
          "**It doesn't change on a schedule.** \"Case Is Being Actively Reviewed\" can last for months. See [what that status means](/guides/case-is-being-actively-reviewed).",
          "**A move isn't a decision.** If your case was transferred, a new office now has it. See [Case Was Transferred](/status-explained/case-was-transferred).",
        ],
        {
          kind: "callout",
          tone: "tip",
          title: "Don't miss the notice you're waiting for",
          text: "USCIS said on December 9, 2026 that it doesn't use address changes filed with the Postal Service, and that most noncitizens in the U.S. must report a new address to USCIS within 10 days, whether or not a case is pending. It also asks petitioners, including U.S. citizens, to report a move promptly. Change it in your USCIS online account. [How to change your address](/answers/how-to-change-address-with-uscis).",
        },
        "[Track your case](/#track) in a free TrackMyUSCIS account. We check your status with USCIS about once a day, tell you in plain English when it changes, and show whether your case is past USCIS's normal time. With a [plan](/pricing), the case page also lists these steps in order, with a message you can adapt for your inquiry.",
      ],
    },
  ],
  faq: [
    {
      q: "Why is my USCIS case stuck with no update?",
      a: "Usually because nothing new has happened yet: the status only changes at milestones. Check your inquiry date on USCIS's processing times page. If you're past it, send a case inquiry. Some cases, including all pending asylum applications and many cases from 39 listed countries, were held under PM-602-0192 or PM-602-0194, which courts have since vacated and enjoined.",
    },
    {
      q: "When can I contact the CIS Ombudsman?",
      a: "After you've asked USCIS in the last 90 days and given it at least 60 days to fix the problem. For a slow case, your inquiry date must also have passed, unless your form has a processing time set by law or USCIS approved an expedite more than 60 days ago. You file DHS Form 7001 online.",
    },
    {
      q: "Is the USCIS hold on cases from the 39 countries still in effect?",
      a: "USCIS's own policy memo page now marks both memos \"no longer in effect due to court orders.\" A Rhode Island court vacated both memos in June 2026 and a California court enjoined them on August 24, 2026. USCIS says it will follow the orders and \"issue updated instructions pending further litigation developments.\" Check its alerts page for anything newer.",
    },
    {
      q: "What is a writ of mandamus for a USCIS case?",
      a: "A federal lawsuit asking a judge to order USCIS to decide your case. It's based on 28 U.S.C. 1361 and the rule that agencies must act within a reasonable time. It can lead to a decision, not a guaranteed approval, and it's best done with an immigration lawyer.",
    },
    {
      q: "Will calling USCIS tell me more than the online status?",
      a: "No. USCIS says its online tools have the same information the Contact Center has. Call to do something, such as send an inquiry, ask for an expedite or report a missing notice.",
    },
  ],
  sources: [
    STATUS_SRC.times,
    STATUS_SRC.eRequest,
    STATUS_SRC.contactCenter,
    STATUS_SRC.caseStatus,
    STATUS_SRC.premium,
    SRC.ombudsman,
    SRC.caseAssistance,
    SRC.form7001,
    SRC.ombudsmanAlerts,
    SRC.alerts,
    SRC.dorcas,
    SRC.redEagle,
    SRC.dvHold,
    SRC.vetting,
    SRC.memos,
    SRC.pm0192,
    SRC.pm0194,
    SRC.pp10949,
    SRC.pp10998,
    SRC.address,
    SRC.mandamus,
    SRC.apa555,
    SRC.apa706,
    SRC.selfRep,
    SRC.filingFee,
    SRC.feeSchedule,
    SRC.civilCases,
    SRC.oil,
    SRC.jm,
  ],
  links: [
    { href: "/processing-times", label: "USCIS processing times by form and office" },
    { href: "/answers/contact-uscis-about-delayed-case", label: "What to do about a delayed USCIS case" },
    { href: "/answers/why-has-my-uscis-case-status-not-changed", label: "Why hasn't my USCIS case status changed?" },
    { href: "/blog/uscis-expedite-request", label: "USCIS expedite request: who qualifies and how to ask" },
    { href: "/blog/uscis-phone-number-live-person", label: "USCIS phone number: how to reach a live person" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
