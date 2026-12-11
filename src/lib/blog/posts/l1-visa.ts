/**
 * Facts read 2026-12-11 (every page fetched and read that day):
 * - USCIS "L-1A Intracompany Transferee Executive or Manager" (updated 08/31/2026): the 9-11 Biometric Fee alert
 *   (covered employers pay it on all L-1 petitions from September 9, 2026, except amendments that don't extend
 *   status), employer and employee qualifications, executive and managerial capacity, new offices (premises, 1 year
 *   abroad as executive or manager, support the position within 1 year), period of stay (1 year new office, 3 years
 *   otherwise, extensions of up to 2 years, 7-year maximum), L-2 family, L-2S on the I-94 since January 30, 2022,
 *   older L-2 I-94 plus USCIS notice, optional EAD, blanket petition criteria and Form I-129S.
 * - USCIS "L-1B Intracompany Transferee Specialized Knowledge" (updated 08/31/2026): same fee alert, definition of
 *   specialized knowledge, L-1 Visa Reform Act rule for work at another employer's site, new offices (premises and
 *   ability to pay), 5-year maximum.
 * - USCIS Policy Manual, Volume 2, Part L (current as of December 9, 2026): Chapter 2 (eligibility, a manager abroad
 *   may come as L-1B and vice versa, blanket petition rules, L-2 spouses employment authorized incident to status
 *   since November 12, 2021, L-2 children may study but not work, L status ends with the qualifying job); Chapter 6
 *   (managerial, function manager, executive and specialized knowledge definitions; new office; the 1-year foreign
 *   employment rule: time abroad only, measured on the filing date of the initial petition, B-1/B-2 visits subtracted,
 *   time working in the U.S. for the group as a principal on an employment-based petition pauses the 3-year window,
 *   L-2, F-1/OPT, unrelated employers and not working do not, a break over 2 years ends eligibility); Chapter 7
 *   (filing no more than 6 months before the start date, Fraud fee cases, Public Law 114-113 fee and covered
 *   employers); Chapter 10 (5/7-year limits, H and L time combined including earlier employers, 1 year outside the
 *   U.S. to reset, exceptions, extensions in up to 2-year steps, blanket petition 3 years then indefinite, 6 months as
 *   a manager to move from the 5-year to the 7-year limit).
 * - USCIS Policy Manual, Volume 6, Part F, Chapter 4 (current as of December 9, 2026): multinational executive or
 *   manager (EB-1C): no labor certification, 1 of the previous 3 years abroad, U.S. employer doing business 1 year,
 *   new offices not eligible, branch offices of a foreign company can't file, prior L-1A approval not binding, purely
 *   specialized knowledge doesn't qualify.
 * - USCIS EB-1 page (updated 01/24/2025): multinational manager requirements, ability to pay.
 * - 8 CFR 214.2(l), govinfo.gov, edition of January 1, 2025: (3)(iii)–(vii) evidence and new offices, (7) validity
 *   (3 years, 1 year for a new office), (12) limits and exceptions, (14) extensions including new offices and blanket
 *   petitions, (15) extension of stay (filed together, physically present, 2-year increments, 6-month promotion rule),
 *   (16) seeking a green card is not a reason to deny an L-1 or L-2 request. Its (7)(ii) still says L-2 spouses need
 *   employment authorization; USCIS's 2021 policy above replaced that in practice, so it isn't quoted.
 * - 8 CFR 214.1(l)(2), govinfo.gov, edition of January 1, 2025: the 60-day period covers L-1 and dependents.
 * - 8 CFR 274a.12(b)(12) and (b)(20), govinfo.gov, edition of January 1, 2025: L-1 is in (b)(12); 240 days of work for
 *   the same employer after the stay expires while a timely extension is pending; a denial ends it.
 * - Federal Register, 91 FR 51360 (August 10, 2026, effective September 9, 2026), full text: the 9-11 Biometric Fee is
 *   the Public Law 114-113 fee ($4,500 for L-1), now owed by covered employers on all extension petitions too, not only
 *   when the Fraud fee applies; amendments that don't extend status are exempt; petitions filed on or before
 *   September 30, 2027.
 * - USCIS Fee Schedule G-1055, edition 11/30/26 (PDF): I-129 L $1,385 paper / $1,335 online, $695 small employer or
 *   nonprofit; Asylum Program Fee $600 / $300 small employer / $0 nonprofit; Fraud fee $500 (collected by the State
 *   Department through the beneficiary for blanket L visa applicants); Pub. L. 114-113 fee $4,500; I-129S $0 plus
 *   additional fees; I-907 for L-1 and blanket L $2,965, for I-140 E13 $2,965; I-539 $470 / $420; I-765 $520 / $470;
 *   I-140 $715 / $665 (matches src/lib/form-facts.ts).
 * - USCIS "How do I request premium processing?" (updated 11/10/2026): L-1A, L-1B and blanket L (LZ) get action within
 *   15 business days; I-140 E13 within 45; the clock resets after an RFE or NOID; no premium processing for a
 *   dependent's Form I-539, which is decided with the I-129 when operationally feasible.
 * - USCIS Form I-129 page (updated 12/01/2026): edition 09/09/26, fee alert, blanket L extensions and changes of status
 *   need Form I-129S, a packaged I-539 and I-765 for an L-2 are reviewed after the I-129.
 * From the site's stored data:
 * - USCIS processing times published November 20, 2026, saved 2026-12-08 (src/lib/processing-times-data): I-129
 *   "Intracompany transferees and blanket L" 5.5 months, I-765 (a)(18) 18 months, I-140 E13 29.5 months, all at
 *   Service Center Operations. There is no I-539 row in the snapshot, so no L-2 extension time is quoted.
 * - Visa Bulletin for December 2026 (src/lib/visa-bulletin-data.json, checked 2026-12-02): EB-1 final action dates.
 * Left out: the 30-day decision language in 8 CFR 214.2(l)(7) and the Policy Manual (it doesn't match posted times);
 * L-1 approval or denial counts; consular interview and visa reciprocity details (state.gov not read); the expired
 * Canadian L-1 pilot; how USCIS defines a small employer (not on the fee schedule); any L-1 equivalent of H-1B
 * portability (none described on the pages read); whether every L petition can be filed online (the fee schedule
 * lists an online fee; the I-129 page says only certain classifications can be filed online).
 * Demand (Keyword Planner, US, monthly): "l1 visa" 10K–100K; "l1a", "l1b" 1K–10K; also "l2 ead".
 */
import cover from "@/assets/blog/l1-visa.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const PM = "https://www.uscis.gov/policy-manual/volume-2-part-l";
const L1A = "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager";
const L1B = "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1b-intracompany-transferee-specialized-knowledge";

export const l1Visa: BlogPost = {
  slug: "l1-visa",
  title: "L-1 visa in 2026: L-1A vs L-1B, the one-year rule, fees, L-2 work and the green card",
  seoTitle: "L-1 Visa 2026: L-1A vs L-1B, Fees and L-2 Work",
  description:
    "How the L-1 visa works in 2026: L-1A vs L-1B, the one-year-abroad rule, new offices, the 7- and 5-year limits, the $4,500 fee, L-2 spouse work and EB-1C.",
  topic: "Employment-based",
  published: "2026-12-11",
  author: "karthik",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A man in a navy blazer with a rolling suitcase shakes hands with a smiling colleague in a blue dress in a bright office corridor with glass meeting rooms and blue armchairs",
  },
  answer:
    "The L-1 visa lets a company with offices abroad move an employee to a related office in the United States. L-1A is for managers and executives and allows up to 7 years; L-1B is for employees with specialized knowledge of the company and allows up to 5. The U.S. employer files Form I-129, and the employee must have worked for the company group outside the U.S. for one continuous year in the three years before the petition is filed.",
  takeaways: [
    "L-1A: managers and executives, up to 7 years. L-1B: specialized knowledge, up to 5 years. Time in H-1B counts against both limits.",
    "The year abroad must be one continuous year of full-time work outside the U.S. for the company group, in a manager, executive or specialized knowledge role.",
    "A new U.S. office gets a first approval of up to 1 year. To extend, it must show it has been doing business for that year.",
    "Since September 9, 2026, employers with 50 or more U.S. workers, more than half in H-1B or L status, pay the $4,500 9-11 Biometric Fee on L-1 extensions too.",
    "L-2 spouses can work without an EAD. An unexpired I-94 marked L-2S is proof of work authorization for Form I-9.",
    "L-1A managers and executives can go for a green card through EB-1C, which needs no PERM labor certification.",
  ],
  sections: [
    {
      id: "what-is-l1",
      heading: "What the L-1 visa is",
      blocks: [
        "L-1 is a temporary work status for intracompany transferees: people moving from a company's office abroad to its office in the U.S. It can also send someone to open a U.S. office the company doesn't have yet.",
        "The employer files Form I-129, Petition for a Nonimmigrant Worker, for the employee. USCIS says the employer must:",
        [
          "**Have a qualifying relationship** with the foreign company: a parent, branch, subsidiary or affiliate. Contracts, licensing and franchise deals don't count.",
          "**Be doing business** in the U.S. and in at least one other country, directly or through a related company, for the whole time the employee is in L-1 status. Doing business means regularly providing goods or services, not just having an office or agent. It doesn't have to be international trade.",
        ],
        "The employee must have worked for the company group abroad for one continuous year in the last three years, and must be coming to work as a manager, an executive or a specialized knowledge employee.",
      ],
    },
    {
      id: "l1a-vs-l1b",
      heading: "L-1A vs L-1B in plain words",
      blocks: [
        {
          kind: "table",
          caption: "L-1A and L-1B side by side",
          head: ["", "L-1A", "L-1B"],
          rows: [
            ["Who it's for", "Managers and executives", "Employees with specialized knowledge of the company"],
            ["First approval", "Up to 3 years (1 year for a new office)", "Up to 3 years (1 year for a new office)"],
            ["Extensions", "Up to 2 years at a time", "Up to 2 years at a time"],
            ["Maximum stay", "7 years", "5 years"],
            ["Green card without PERM", "Possible through EB-1C", "Only if the job also counts as managerial or executive"],
          ],
          note: "Sources: USCIS L-1A and L-1B pages and the [USCIS Policy Manual, Volume 2, Part L](https://www.uscis.gov/policy-manual/volume-2-part-l).",
        },
        "**Manager.** USCIS uses a narrower meaning than everyday English. A manager either manages people who are themselves supervisors, professionals or managers (with power to hire and fire, or recommend it), or manages an essential function of the company at a senior level without staff under them. That second kind is called a function manager. A first-line supervisor of non-professional staff doesn't qualify.",
        "**Executive.** Someone who directs the management of the company or a major part of it, sets its goals and policies, makes decisions with wide latitude, and answers only to top executives, the board or the owners. USCIS says all four must be true.",
        "**Specialized knowledge.** Either special knowledge of the company's products, services, research, equipment, techniques or management that is uncommon in the industry, or advanced knowledge of the company's own processes and procedures that goes beyond what most of its employees have.",
        "For both, the job must be mainly manager, executive or specialized knowledge work, not everyday tasks alongside other staff. Your role abroad and your role in the U.S. don't have to match: USCIS says a manager abroad can come as L-1B, and the other way round.",
        {
          kind: "callout",
          tone: "info",
          title: "L-1B at a client's site",
          text: "If an L-1B employee will work mainly at another company's site, the employer must show it still controls and supervises the employee, and that the work needs knowledge specific to the employer. It can't be labor for hire for the other company.",
        },
      ],
    },
    {
      id: "one-year-rule",
      heading: "The one-year-in-three-years rule",
      blocks: [
        "This is the rule most L-1 questions come down to. Here's how USCIS's Policy Manual applies it:",
        [
          "**It's counted on the day the first L-1 petition is filed.** Look back three years from that date. Extensions, and switches between L-1A and L-1B, rely on that first filing.",
          "**Only time outside the U.S. counts.** The year must be full-time work for the company group while physically abroad. Time in the U.S. doesn't count, even if the foreign office kept paying you.",
          "**The year must be in a qualifying role.** You must have mainly worked as a manager, executive or specialized knowledge employee during it. For an L-1A new office, it must have been as a manager or executive.",
          "**Short business or tourist trips don't break it.** Days on B-1 or B-2 visits are subtracted. USCIS's example: someone with 60 days of U.S. trips in their first year abroad needs 60 more days of work abroad.",
          "**Working in the U.S. for the same group pauses the clock.** If you worked for the group in the U.S. as the main beneficiary of a work petition, such as H-1B, that time doesn't count toward the year but stretches the three-year window back.",
          "**Other U.S. time doesn't stretch the window.** Time in L-2 or F-1 status doesn't, even OPT with the same company. Time in the U.S. not working, or working for an unrelated employer, breaks the continuous year. A break of more than two years in the three years before filing means you can't meet the rule until you build a new year abroad.",
        ],
      ],
    },
    {
      id: "new-office",
      heading: "New-office L-1 petitions",
      blocks: [
        "A new office is a U.S. operation that has been doing business for less than a year. It doesn't have to be doing business when the petition is filed, but the employer must show more up front.",
        {
          kind: "table",
          caption: "What a new-office petition must show",
          head: ["L-1A (manager or executive)", "L-1B (specialized knowledge)"],
          rows: [
            ["Office space for the new office has been secured", "Office space for the new office has been secured"],
            ["One continuous year abroad as a manager or executive in the last three years, with authority over the new operation", "The U.S. business is or will be a qualifying organization"],
            ["Within one year of approval, the office will support a manager or executive job: its scope, structure and financial goals, the size of the U.S. investment and the foreign company's ability to pay", "The employer can pay the employee and start doing business in the U.S."],
          ],
          note: "Source: [8 CFR 214.2(l)(3)(v) and (vi)](https://www.govinfo.gov/link/cfr/8/214?sectionnum=2&year=mostrecent&link-type=pdf).",
        },
        "A new-office petition is approved for up to one year. To extend it, the employer files a new petition showing the U.S. business has been doing business for the past year, what you did that year and will do next, the staff and their wages (for L-1A), and the U.S. operation's finances.",
        "If you own the company or are a major stockholder, the rule asks for proof that your U.S. work is temporary and that you'll be transferred to a job abroad when it ends.",
      ],
    },
    {
      id: "stay-and-extensions",
      heading: "How long you can stay and how extensions work",
      blocks: [
        "The first approval is for up to 3 years, or up to 1 year for a new office. After that, the employer can extend in steps of up to 2 years until you reach 7 years (L-1A) or 5 years (L-1B).",
        [
          "**H-1B time counts.** USCIS adds your H and L time together, including time with earlier employers. USCIS's example: 2 years in H-1B, then 3 in L-1B, adds up to the 5-year L-1B limit, so no more L extension.",
          "**Moving from L-1B to L-1A.** You can reach the 7-year limit only if you've worked as a manager or executive for at least 6 months, and USCIS approved the change in an amended, new or extended petition when it happened.",
          "**Starting over.** Once you reach the limit, you need a year living and physically present outside the U.S. before you can be readmitted in H or L status or get a new L petition approved. Brief business or tourist trips don't break that year, but don't count toward it.",
          "**The exceptions.** The limit doesn't apply if your U.S. work is seasonal, intermittent or six months a year or less and you don't live in the U.S. continually, or if you live abroad and commute for part-time work.",
        ],
        {
          kind: "steps",
          items: [
            {
              title: "The employer files Form I-129",
              text: "It asks to extend both the petition and your stay on the same form, before the current petition expires. You must be in the U.S. when it's filed. A new-office extension needs the evidence above.",
            },
            {
              title: "Keep working while it's pending",
              text: "If the extension is filed on time, you can keep working for the same employer for up to 240 days after your I-94 date while USCIS decides. A denial ends that right.",
            },
            {
              title: "Follow the case",
              text: "The employer gets a receipt notice (Form I-797C) with a receipt number. Use it to [track your I-129](/#track) and see what each update means.",
            },
          ],
        },
        "Your L-1 status depends on your job with the employer that petitioned for you. If it ends, USCIS says your L status (and your family's L-2 status) is no longer valid. The 60-day grace period rule covers L-1 workers and their families: you aren't treated as out of status for up to 60 consecutive days, or until your validity period ends if that's sooner. You can't work during it, but you can apply to extend or change status if you're eligible. See [how the 60-day grace period works](/blog/h1b-layoff-60-day-grace-period).",
      ],
    },
    {
      id: "blanket-l",
      heading: "Blanket L petitions",
      blocks: [
        "A blanket L petition is for large international companies. The company gets its group approved once, then moves people without filing a new I-129 with USCIS for each person. USCIS says a company can use it if:",
        [
          "It and every company included are in commercial trade or services (so not churches or other noncommercial groups);",
          "Its U.S. office has been doing business for a year or more;",
          "It has three or more domestic and foreign branches, subsidiaries and affiliates; and",
          "The group had at least 10 L-1 approvals in the last 12 months, or U.S. subsidiaries or affiliates with combined annual sales of at least $25 million, or at least 1,000 U.S. employees.",
        ],
        "Under a blanket approval, the employer fills out Form I-129S for each person, who takes it to the U.S. consulate with the approval notice when applying for the L-1 visa. Canadians can present it at certain ports of entry. The consular officer still decides if that person qualifies, and an L-1B under a blanket must be a specialized knowledge professional.",
        "A blanket petition is first approved for 3 years. The company can ask to extend it indefinitely by filing up to 6 months before it expires. To extend a blanket L employee's stay inside the U.S., USCIS says the employer files Form I-129 together with Form I-129S, or the I-129 may be rejected.",
      ],
    },
    {
      id: "l2",
      heading: "L-2 spouses and children: status and work",
      blocks: [
        "Your spouse and unmarried children under 21 can come with you or join you later in L-2 status, usually with the same end date as yours. They apply for L-2 visas abroad, or file Form I-539 to extend or change status in the U.S.",
        "If Form I-539 is filed together with your I-129, USCIS reviews it after the I-129. Premium processing isn't available for a dependent's I-539; USCIS says it decides them at the same time only when that's operationally feasible, and in many cases it isn't.",
        {
          kind: "table",
          caption: "Can L-2 family members work?",
          head: ["Who", "Work", "Proof for Form I-9"],
          rows: [
            ["L-2 spouse, I-94 marked L-2S", "Yes, as part of L-2 status (since November 12, 2021)", "Unexpired I-94 marked L-2S (issued since January 30, 2022)"],
            ["L-2 spouse, older I-94 marked L-2", "Yes", "Unexpired I-94 plus USCIS's notice about the new code"],
            ["L-2 spouse who wants a card", "Yes", "Optional EAD from Form I-765 ($520 on paper, $470 online)"],
            ["L-2 child", "No, but may go to school", "Not applicable"],
          ],
          note: "Source: USCIS [L-1A page](https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager) and Policy Manual, Volume 2, Part L, Chapter 2.",
        },
        "Because the right to work comes with L-2 status, not with the card, an expired L-2 EAD doesn't end it. Your I-94 marked L-2S can be shown as proof instead. Our post on [the EAD auto-extension rule](/blog/ead-automatic-extension) covers this, and [how to get your I-94](/blog/how-to-get-your-i-94) shows where to download it.",
        "USCIS's posted time for an L-2 spouse's EAD (category (a)(18)) was 18 months for 80% of cases, in data published November 20, 2026.",
      ],
    },
    {
      id: "fees",
      heading: "L-1 fees in 2026",
      blocks: [
        "The employer pays the petition fees. These are from USCIS's Fee Schedule, edition 11/30/26.",
        {
          kind: "table",
          caption: "L-1 petition fees (Form I-129)",
          head: ["Fee", "Amount", "When it applies"],
          rows: [
            ["Form I-129, L petition", "$1,385 paper, $1,335 online", "Every petition; $695 for a small employer or nonprofit"],
            ["Asylum Program Fee", "$600, $300 or $0", "$300 for a small employer, $0 for a nonprofit"],
            ["Fraud Prevention and Detection Fee", "$500", "First L-1 approval for the employee, or a move to a different employer. Under a blanket petition it's paid to the State Department when the employee applies for the visa"],
            ["Public Law 114-113 fee (9-11 Biometric Fee)", "$4,500", "Employers with 50 or more U.S. employees, more than half in H-1B or L status; petitions filed on or before September 30, 2027"],
            ["Form I-129S (blanket L)", "$0, plus the Fraud fee and the $4,500 fee when they apply", "Each person moved under a blanket petition"],
            ["Premium processing (optional)", "$2,965", "Form I-907, for action within 15 business days"],
          ],
          note: "Source: [USCIS Fee Schedule (G-1055)](https://www.uscis.gov/g-1055). The Fraud fee and the $4,500 fee can't be waived and aren't refunded if the petition is denied.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "What changed on September 9, 2026",
          text: "A DHS rule ([91 FR 51360](https://www.federalregister.gov/documents/2026/08/10/2026-16231/9-11-response-and-biometric-entry-exit-fee-for-h-1b-and-l-1-visas)) now makes covered employers pay the $4,500 fee on every L-1 extension, including extensions with the same employer. Before, it applied only to first petitions and changes of employer. The only exception is an amended petition that doesn't extend the employee's stay. It applies to I-129s postmarked or filed online on or after September 9, 2026.",
        },
        "For family: Form I-539 for L-2 status is $470 on paper or $420 online. The L-2 spouse's optional EAD is $520 on paper or $470 online.",
      ],
    },
    {
      id: "processing-time",
      heading: "How long an L-1 petition takes",
      blocks: [
        {
          kind: "table",
          caption: "L-1 and related processing times",
          head: ["Case", "80% of cases finished within"],
          rows: [
            ["Form I-129, intracompany transferees and blanket L", "5.5 months"],
            ["Form I-129 L-1A, L-1B or blanket L with premium processing", "Action within 15 business days"],
            ["Form I-765, L-2 spouse (a)(18)", "18 months"],
            ["Form I-140, multinational executive or manager (E13)", "29.5 months"],
            ["Form I-140 E13 with premium processing", "Action within 45 business days"],
          ],
          note: "USCIS data published November 20, 2026, checked December 8, at Service Center Operations. USCIS doesn't split the L-1 row into L-1A, L-1B, new or extension. See our [I-129 processing time page](/processing-times/i-129).",
        },
        "With premium processing, action means an approval, a denial, a request for evidence, a notice of intent to deny, or a fraud investigation. If USCIS asks for more evidence, the 15 days start again when it gets the response. More on [how premium processing works](/answers/what-is-uscis-premium-processing).",
        "The employer can't file more than 6 months before your start date.",
      ],
    },
    {
      id: "green-card",
      heading: "From L-1A to a green card (EB-1C)",
      blocks: [
        "L-1A managers and executives may be able to move to a green card through EB-1C, the multinational executive or manager category (USCIS code E13). The U.S. employer files Form I-140. There's no PERM labor certification.",
        [
          "**You worked abroad as a manager or executive** for a related company for at least 1 year in the 3 years before the petition, or before your most recent lawful admission if you already work for the U.S. employer.",
          "**The U.S. employer has been doing business for at least 1 year** and offers you a permanent manager or executive job. It must be a U.S. legal entity: USCIS says a foreign company's U.S. branch that isn't its own legal entity can't file.",
          "**A new office can't use it.** You must be coming to an existing U.S. business.",
          "**An L-1A approval helps but doesn't decide it.** USCIS says it's relevant but not binding; the I-140 is judged on its own.",
          "**L-1B is harder.** Purely specialized knowledge work doesn't qualify. An L-1B may qualify only if their work abroad and their U.S. job also count as managerial or executive.",
          "**Seeking a green card doesn't hurt your L-1.** The rule says filing for a labor certification, an immigrant petition or adjustment of status isn't a reason to deny an L-1 or L-2 petition, extension or admission.",
        ],
        "The I-140 costs $715 on paper or $665 online, plus the Asylum Program Fee. Premium processing for E13 is $2,965 and gets action within 45 business days. After approval, the wait depends on the Visa Bulletin: in December 2026, EB-1 is current for every country except India (February 1, 2023) and China (August 1, 2023). See the [latest Visa Bulletin dates](/visa-bulletin) and [how to check an I-140](/blog/i-140-status-check).",
        "An immigration attorney can tell you whether your role is likely to qualify. You can [find one here](/lawyers). This page is general information, not legal advice.",
      ],
    },
  ],
  faq: [
    {
      q: "What's the difference between L-1A and L-1B?",
      a: "L-1A is for managers and executives and allows up to 7 years. L-1B is for employees with specialized knowledge of the company's products or processes and allows up to 5 years. Both are filed by the U.S. employer on Form I-129.",
    },
    {
      q: "How long can you stay in the U.S. on an L-1 visa?",
      a: "The first approval is up to 3 years (1 year for a new office), with extensions of up to 2 years at a time, to a total of 7 years for L-1A or 5 years for L-1B. Time in H-1B counts toward those limits.",
    },
    {
      q: "Can an L-2 spouse work without an EAD?",
      a: "Yes. Since November 12, 2021, USCIS treats L-2 spouses as allowed to work because of their status. An unexpired I-94 marked L-2S is proof for Form I-9; the EAD is optional. L-2 children can't work.",
    },
    {
      q: "How long does an L-1 petition take?",
      a: "USCIS's posted time for L-1 and blanket L petitions was 5.5 months for 80% of cases in data published November 20, 2026. With premium processing ($2,965), USCIS takes action within 15 business days.",
    },
    {
      q: "Can I get a green card on an L-1A?",
      a: "Yes, often through EB-1C. The U.S. employer files Form I-140 with no PERM labor certification, if you worked abroad as a manager or executive for 1 of the last 3 years and the U.S. company has been doing business for at least a year. New offices don't qualify.",
    },
  ],
  sources: [
    { label: "USCIS: L-1A Intracompany Transferee Executive or Manager", href: L1A },
    { label: "USCIS: L-1B Intracompany Transferee Specialized Knowledge", href: L1B },
    { label: "USCIS Policy Manual: Volume 2, Part L, Intracompany Transferees (L)", href: PM },
    { label: "USCIS Policy Manual: Volume 2, Part L, Chapter 2, General Eligibility", href: `${PM}-chapter-2` },
    { label: "USCIS Policy Manual: Volume 2, Part L, Chapter 6, Key Concepts", href: `${PM}-chapter-6` },
    { label: "USCIS Policy Manual: Volume 2, Part L, Chapter 7, Filing", href: `${PM}-chapter-7` },
    { label: "USCIS Policy Manual: Volume 2, Part L, Chapter 10, Period of Stay", href: `${PM}-chapter-10` },
    {
      label: "USCIS Policy Manual: Volume 6, Part F, Chapter 4, Multinational Executive or Manager",
      href: "https://www.uscis.gov/policy-manual/volume-6-part-f-chapter-4",
    },
    {
      label: "USCIS: Employment-Based Immigration, First Preference EB-1",
      href: "https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1",
    },
    {
      label: "8 CFR 214.2(l), Intracompany transferees (govinfo.gov)",
      href: "https://www.govinfo.gov/link/cfr/8/214?sectionnum=2&year=mostrecent&link-type=pdf",
    },
    {
      label: "8 CFR 214.1(l)(2), the 60-day period (govinfo.gov)",
      href: "https://www.govinfo.gov/link/cfr/8/214?sectionnum=1&year=mostrecent&link-type=pdf",
    },
    {
      label: "8 CFR 274a.12(b)(20), working up to 240 days while an extension is pending (govinfo.gov)",
      href: "https://www.govinfo.gov/link/cfr/8/274a?sectionnum=12&year=mostrecent&link-type=pdf",
    },
    STATUS_SRC.biometricFeeRule,
    STATUS_SRC.i129,
    STATUS_SRC.premium,
    STATUS_SRC.fees,
    STATUS_SRC.times,
  ],
  links: [
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/processing-times/i-129", label: "Form I-129 processing time" },
    { href: "/blog/ead-automatic-extension", label: "EAD automatic extension in 2026: who is still covered" },
    { href: "/blog/h1b-transfer", label: "H-1B transfer: when you can start the new job" },
    { href: "/blog/eb1a-criteria", label: "EB-1A criteria and timeline in 2026" },
    { href: "/processing-times/i-140", label: "Form I-140 processing time" },
  ],
};
