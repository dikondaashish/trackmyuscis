/**
 * Facts read 2026-12-11:
 * - USCIS "TN USMCA Professionals" page (last updated 06/04/2025): the five eligibility conditions;
 *   Canadians apply to CBP at certain designated ports of entry or a pre-clearance/pre-flight station
 *   with proof of citizenship, an employer letter and a credentials evaluation if applicable, or the
 *   employer can file Form I-129 for a Canadian outside the U.S. ("Premium Processing Service is
 *   available"); Mexicans need a TN visa from a U.S. embassy or consulate; initial stay up to 3 years;
 *   extension on Form I-129 or leave and reapply at the border; TD spouse and unmarried children under
 *   21 can't work but can study, TD stay no longer than the TN's; Mexican TD needs a new TD visa to
 *   return after an extension once the TD visa has expired.
 * - USCIS Policy Manual Vol. 2 Part P, Chapters 1 to 6 (current as of December 9, 2026; policy alert
 *   June 4, 2025): CBP has primary authority for TN admission; USCIS handles extensions, changes of
 *   status and I-129s for Canadians abroad; USMCA kept NAFTA's immigration terms and an identical
 *   profession list (the Manual still cites "NAFTA Appendix 1603.D.1"); self-employment doesn't qualify;
 *   "temporary entry" means entry without the intent to establish permanent residence; Canadians
 *   usually don't need a visa but State can issue one on request; experience can't replace a required
 *   degree; foreign degrees need an evaluation; state licensing; increments of up to 3 years with no
 *   limit on the number of grants "provided he or she intends to remain temporarily"; change of
 *   status evidence; H-1B/L-1 to TN without regard to their time limits; Canadian J-1 subject to the
 *   2-year rule can't change to TN in the U.S.; new or added employer not authorized until USCIS
 *   approves; same-employer branch moves need nothing, a separately incorporated affiliate needs a new
 *   I-129; no cumulative limit; TD dependents don't have to be Canadian or Mexican, file Form I-539,
 *   can't work, may study full time; occupation notes (computer systems analysts exclude programmers,
 *   registered nurses need a state license and a TruMerit or equivalent certificate, physicians
 *   teaching or research only, scientific technicians work in direct support of a professional).
 * - 8 CFR 214.6 on govinfo.gov (annual edition revised as of January 1, 2025): now cites "Appendix 2
 *   to Annex 16-A of Chapter 16 of the USMCA" for the profession list; definitions; documentation in
 *   (d)(3); admission "for a period not to exceed three years"; (h)(1)(ii) must be in the U.S. when
 *   the extension is filed; (h)(1)(iii) extensions up to 3 years; (h)(1)(iv) "no specific limit on the
 *   total period of time"; (h)(2) readmission at the border for a new 3-year period; (i) change or
 *   add employers; (j) TD rules.
 * - 8 CFR 274a.12 on govinfo.gov (same edition): (b)(19) TN; (b)(20) up to 240 days with the same
 *   employer after the I-94 expires if the extension was timely filed.
 * - CBP "Traveling on a TN or L1 Visa from Canada?" (last modified May 30, 2024): 14 ports designated
 *   for first-time TN and L-1 applicants, 4 of them preclearance; not required. CBP "For Canadian and
 *   Mexican Citizens" (last modified Aug 25, 2026): permanent residents of Canada and Mexico can't get TN.
 * - USCIS premium processing page (updated 11/10/2026): TN-1 (Canada) and TN-2 (Mexico) designated
 *   since July 30, 2001, no end date; 15 business days for most I-129 classifications; no premium for
 *   dependents' Form I-539.
 * - USCIS Fee Schedule G-1055, edition 11/30/26 (PDF): I-129 E-1, E-2, E-2C, E-3 or TN $1,015 paper,
 *   $965 online, plus additional fees; small employer or nonprofit $510; Asylum Program Fee $600
 *   regular, $300 small employer, $0 nonprofit; I-907 for TN $2,965; I-539 $470 paper, $420 online.
 *   Matches src/lib/form-facts.ts.
 * - USCIS Form I-129 page (edition 09/09/26; filing location changed December 1, 2026, grace period to
 *   January 4, 2027) and Forms Available to File Online (updated 12/07/2026): TN petitions (all
 *   categories) can be filed online, and I-907 can be filed online for a pending TN petition.
 * Processing time: saved USCIS data published December 15, 2026, checked December 19, 2026
 * (src/lib/processing-times-data/2026-12-19.json): "TN - United States-Mexico-Canada Agreement
 * (USMCA, formerly NAFTA) professional", Service Center Operations, 5.5 months; case inquiry date
 * April 21, 2026. The snapshot has no Form I-539 rows, so no TD time is quoted.
 * NOT confirmed, so left out: travel.state.gov (not read), so no consular steps, visa fee or
 * appointment waits for Mexican applicants; the CBP fee amount Canadians pay at the border; how long
 * CBP takes; the term "dual intent" (no official page read today uses it), and how a green card
 * filing affects TN; whether TD children can stay after turning 21.
 * Demand: "tn visa" 10K–100K a month, "tn requirements" 1K–10K, plus "tn visa extension" and
 * "tn visa processing time" (docs/keyword-research-all-visas.md). The site had nothing on TN.
 */
import cover from "@/assets/blog/tn-visa.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const tnVisa: BlogPost = {
  slug: "tn-visa",
  title: "TN visa in 2026: who qualifies, how to apply, extensions and processing time",
  seoTitle: "TN Visa 2026: Requirements, Extension, Processing Time",
  description:
    "TN status for Canadian and Mexican professionals: the USMCA profession list, applying at the border or a consulate, I-129 extensions, fees and the USCIS wait.",
  topic: "Employment-based",
  published: "2026-12-11",
  author: "charlie",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A traveler with a briefcase hands a plain folder to an officer at a border inspection point, with mountains in the distance",
  },
  answer:
    "TN status lets citizens of Canada and Mexico work in the U.S. in a profession on the USMCA list, for a U.S. employer, for up to 3 years at a time with no limit on renewals. Canadians usually apply to a CBP officer at a port of entry or preclearance station, and Mexicans first get a TN visa at a U.S. embassy or consulate. Extensions and changes of employer inside the U.S. go to USCIS on Form I-129, which took 5.5 months for 80% of TN cases in USCIS data we checked on December 19, 2026.",
  takeaways: [
    "You must be a **citizen** of Canada or Mexico. CBP says permanent residents of those countries can't get TN.",
    "Your job must be on the USMCA profession list, the U.S. role must need that professional, and you must have the listed degree or credential.",
    "Self-employment doesn't qualify. The work must be prearranged for a U.S. employer or entity.",
    "Each grant is for **up to 3 years**. USCIS says there's no limit on the total time in TN while you keep working in a TN occupation.",
    "A new or added employer: you can't start until USCIS approves the new Form I-129, or you get a new admission at the border or a new visa.",
    "Fee for Form I-129: **$1,015** on paper or **$965** online, plus a $600 Asylum Program Fee for most employers. Premium processing: **$2,965** for 15 business days (Fee Schedule edition 11/30/26).",
    "Spouses and children get TD status. They can study but can't work.",
  ],
  sections: [
    {
      id: "who-qualifies",
      heading: "Who qualifies for TN",
      blocks: [
        "TN isn't in the usual visa list of U.S. law. It comes from the trade agreement between the United States, Mexico and Canada (USMCA), which replaced NAFTA on July 1, 2020. USCIS says the USMCA kept NAFTA's immigration terms and the same list of professions, so the TN name didn't change.",
        "USCIS lists five conditions. You may qualify if:",
        [
          "You're a citizen of Canada or Mexico.",
          "Your profession is on the USMCA list.",
          "The U.S. position requires someone in that profession.",
          "You'll work in a prearranged full-time or part-time job for a U.S. employer or entity.",
          "You have the qualifications for the profession: the degree, license or experience the list asks for.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "Your own company doesn't count",
          text: "The regulation says TN doesn't allow you to set up a business or practice in the U.S. where you'd be, in substance, self-employed. Working for a company you own or control as the sole or controlling shareholder counts as self-employment. USCIS points business owners to the E treaty trader and investor categories instead.",
        },
      ],
    },
    {
      id: "professions",
      heading: "The TN profession list and credentials",
      blocks: [
        "The list is printed in full in [8 CFR 214.6(c)](https://www.govinfo.gov/content/pkg/CFR-2025-title8-vol1/xml/CFR-2025-title8-vol1-sec214-6.xml). The regulation now calls it Appendix 2 to Annex 16-A of Chapter 16 of the USMCA. USCIS's Policy Manual still uses the old NAFTA name, Appendix 1603.D.1, and says the two lists are identical. It has four groups: general professions, medical and allied professionals, scientists and teachers.",
        {
          kind: "table",
          caption: "Some common TN professions and the minimum credential",
          head: ["Profession", "Minimum credential on the list"],
          rows: [
            ["Engineer", "Bachelor's or Licenciatura degree, or a state or provincial license"],
            ["Computer Systems Analyst", "Bachelor's or Licenciatura degree, or a post-secondary diploma or certificate plus 3 years' experience"],
            ["Accountant", "Bachelor's or Licenciatura degree, or C.P.A., C.A., C.G.A. or C.M.A."],
            ["Management Consultant", "Bachelor's or Licenciatura degree, or 5 years' experience as a management consultant or in a related field"],
            ["Scientific Technician/Technologist", "Theoretical knowledge of a listed science plus the ability to solve practical problems in it"],
            ["Registered Nurse", "State or provincial license, or Licenciatura degree"],
            ["Pharmacist", "Bachelor's or Licenciatura degree, or a state or provincial license"],
            ["Physician (teaching or research only)", "M.D. or Doctor en Medicina, or a state or provincial license"],
            ["University or college teacher", "Bachelor's or Licenciatura degree"],
            ["Economist, Graphic Designer, Lawyer, Biologist, Chemist and others", "See the full list in 8 CFR 214.6(c)"],
          ],
          note: "Source: 8 CFR 214.6(c), annual edition revised as of January 1, 2025, read December 11, 2026.",
        },
        "USCIS's Policy Manual adds some rules people often miss:",
        [
          "**A required degree can't be replaced by experience.** Where the list offers an alternative, such as a diploma plus experience, you can use it.",
          "**Foreign degrees need an evaluation.** A degree from outside Canada, Mexico or the U.S. must come with a credentials evaluation.",
          "**The job title doesn't decide it.** Officers look at the main duties. For example, the Manual says computer systems analyst doesn't include programmers.",
          "**Licensed work needs the state license.** A registered nurse also needs a state nursing license or temporary authorization and a certificate from TruMerit (formerly CGFNS) or an equivalent body.",
          "**Physicians can't do direct patient care** in TN, except care incidental to teaching or research.",
          "**Scientific technicians** must work in direct support of a professional in one of the listed sciences.",
        ],
      ],
    },
    {
      id: "how-to-apply",
      heading: "Three ways to get TN status",
      blocks: [
        "Where you apply depends on your citizenship and where you are. Only the third route, and the optional petition for a Canadian abroad, is a USCIS case with a receipt number.",
        {
          kind: "table",
          caption: "How TN is granted",
          head: ["Route", "Who uses it", "Who decides", "USCIS case?"],
          rows: [
            ["At a port of entry or preclearance station", "Canadian citizens", "A CBP officer, at the border", "No"],
            ["TN visa at a U.S. embassy or consulate, then entry at a port", "Mexican citizens outside the U.S.", "The State Department, then CBP", "No"],
            ["Form I-129 petition", "Anyone in the U.S. extending TN, changing employers or changing status to TN; optional for a Canadian abroad", "USCIS", "Yes"],
          ],
          note: "Sources: USCIS TN USMCA Professionals page and Policy Manual Vol. 2, Part P.",
        },
        {
          kind: "steps",
          items: [
            {
              title: "Canadians: apply at the border",
              text: "You don't need a petition or a visa first. You apply to a CBP officer at certain ports of entry or at a pre-clearance or pre-flight inspection station. Bring proof of Canadian citizenship, a letter from the employer and a credentials evaluation if you need one, and be ready to pay any fees. CBP has designated 14 ports, 4 of them preclearance locations, for first-time TN and L-1 applicants; you may use any port on the Canadian border, but CBP encourages the designated ones.",
            },
            {
              title: "Mexicans: get a TN visa first",
              text: "A Mexican citizen outside the U.S. must apply for a TN visa at a U.S. embassy or consulate in Mexico, then apply for admission at a port of entry with a valid passport and the visa. The State Department runs the visa step, not USCIS.",
            },
            {
              title: "Optional for Canadians abroad: a USCIS petition",
              text: "A U.S. employer may file Form I-129 for a Canadian outside the U.S. If USCIS approves it, you show the approval notice and proof of citizenship to CBP, and should carry a copy of the petition and its documents.",
            },
          ],
        },
        "The employer letter matters on every route. The regulation says it should state your profession on the list, a description of the work with a short summary of daily duties if appropriate, how long you'll stay, your degrees or credentials and how you'll be paid.",
        "Whichever route you use, the officer must be satisfied that your stay is temporary. If you're admitted, check your I-94 record for the class and end date. See [how to get your I-94](/blog/how-to-get-your-i-94).",
      ],
    },
    {
      id: "length-of-stay",
      heading: "How long TN lasts",
      blocks: [
        "Each admission, extension or change of status is for up to 3 years. The regulation says there's \"no specific limit\" on the total time you can spend in TN, as long as you keep doing TN work at a professional level for a U.S. employer or entity and keep your status. The Policy Manual adds that there's no limit on the number of grants \"provided he or she intends to remain temporarily.\"",
        {
          kind: "callout",
          tone: "info",
          title: "What official sources say about intent",
          text: "The rules define temporary entry as entry \"without the intent to establish permanent residence.\" You must show the officer that your assignment ends at a predictable time and that you'll leave when it's done. None of the USCIS, CBP or regulation pages we read today uses the term \"dual intent\" for TN. If you're thinking about a green card, talk to an immigration attorney before you file anything. [Find an immigration lawyer](/lawyers).",
        },
      ],
    },
    {
      id: "extension",
      heading: "TN extension: two options",
      blocks: [
        "Before your I-94 end date, you can renew in one of two ways.",
        [
          "**Inside the U.S., through USCIS.** Your employer files Form I-129 for an extension of stay. You must be in the U.S. when it's filed. USCIS can approve up to 3 more years. The evidence is a letter describing the continuing job and proof your license is still valid, if the job needs one.",
          "**At the border.** You leave before your status expires and apply again at a port of entry with a new employer letter. Canadians do this with a CBP officer. Mexicans need a valid, unexpired TN visa to be readmitted.",
        ],
        {
          kind: "callout",
          tone: "tip",
          title: "Working while the extension is pending",
          text: "Under 8 CFR 274a.12(b)(20), if the employer filed the extension on time, you can keep working for the same employer for up to 240 days after your I-94 expires. If USCIS denies the extension in that time, the permission ends when you're notified of the denial.",
        },
        "If you need to travel while the petition is pending, the regulation lets the employer ask USCIS to notify the consulate or port of entry of the approval.",
      ],
    },
    {
      id: "change-employer",
      heading: "Changing or adding an employer",
      blocks: [
        "TN works differently from an [H-1B transfer](/blog/h1b-transfer). There's no rule that lets you start once the new petition is filed.",
        [
          "**Through USCIS.** The new employer files Form I-129 with a letter describing the work, how long it will take and the pay. USCIS says work for the new or added employer **isn't authorized until it approves** the petition.",
          "**At the border.** A Canadian can leave and apply for readmission with the new employer's documents. A Mexican can leave and apply for a new TN visa with them.",
          "**Same employer, new location.** A move to another branch or office of the same employer to do the same work needs no filing. A move to a separately incorporated subsidiary or affiliate needs a new petition.",
        ],
        "Changing status to TN from another status in the U.S. also uses Form I-129. USCIS says someone in H-1B or L-1 may change to TN without regard to those categories' time limits. A Canadian J-1 subject to the 2-year home residence rule can't change to TN inside the U.S. but may leave and seek readmission as a TN.",
      ],
    },
    {
      id: "fees",
      heading: "Fees for a TN petition",
      blocks: [
        {
          kind: "table",
          caption: "Form I-129 fees for TN (Fee Schedule edition 11/30/26)",
          head: ["Fee", "Amount"],
          rows: [
            ["Form I-129, TN petition, on paper", "$1,015"],
            ["Form I-129, TN petition, online", "$965"],
            ["Form I-129, small employer or nonprofit", "$510"],
            ["Asylum Program Fee, regular petitioner", "+ $600"],
            ["Asylum Program Fee, small employer", "+ $300"],
            ["Asylum Program Fee, nonprofit", "+ $0"],
            ["Premium processing (Form I-907), TN", "$2,965"],
            ["Form I-539 for a TD spouse or child, paper / online", "$470 / $420"],
          ],
          note: "Source: USCIS Fee Schedule, Form G-1055, edition 11/30/26. The employer pays the petition fees. USCIS accepts TN petitions online. Add up a filing with our [USCIS fee calculator](/uscis-fee-calculator).",
        },
        "Canadians applying at the border pay CBP's inspection fee there. We didn't confirm the amount from an official page today, so we don't quote it. The visa fee for Mexican applicants is set by the State Department.",
        "If the employer mails the petition: USCIS changed the Form I-129 filing location on December 1, 2026, and accepts petitions sent to a previous location if postmarked on or before January 4, 2027.",
      ],
    },
    {
      id: "processing-time",
      heading: "TN processing time at USCIS",
      blocks: [
        {
          kind: "table",
          caption: "Form I-129 TN processing time",
          head: ["Form I-129 type", "80% of cases finished within"],
          rows: [
            ["TN (USMCA professional), Service Center Operations", "5.5 months"],
            ["With premium processing", "Action within 15 business days"],
          ],
          note: "USCIS data published December 15, 2026, checked December 19, 2026. The same data lists April 21, 2026 as the receipt date for a case inquiry: if USCIS received the TN petition before that date, you can ask USCIS about it. See our [I-129 processing time page](/processing-times/i-129).",
        },
        "Premium processing is available for both TN-1 (Canada) and TN-2 (Mexico). The employer requests it with Form I-907. Within 15 business days USCIS approves, denies, or issues a request for evidence or a notice of intent to deny. More on [how premium processing works](/answers/what-is-uscis-premium-processing).",
        "There's no USCIS processing time for a border or consulate application, because USCIS isn't involved.",
      ],
    },
    {
      id: "track",
      heading: "Tracking a TN petition",
      blocks: [
        "Once USCIS accepts a Form I-129, the employer gets a receipt notice (Form I-797C) with a 13-character receipt number. Ask for a copy. It shows the petition was filed, which matters for the 240-day work rule, and it's how you follow the case. [What is a receipt number?](/answers/what-is-a-uscis-receipt-number)",
        "[Track your case](/#track) in a free TrackMyUSCIS account to see each status change on the I-129, and on a TD family member's I-539, in plain words.",
      ],
    },
    {
      id: "td-dependents",
      heading: "TD status for your spouse and children",
      blocks: [
        [
          "**Who:** your spouse and unmarried children under 21, coming with you or joining later. USCIS says they don't have to be Canadian or Mexican.",
          "**Work:** TD dependents can't work in the U.S.",
          "**School:** they may study, including full time.",
          "**Length:** never longer than your TN period.",
          "**Visa:** they need a valid TD visa unless they're visa-exempt.",
          "**Extension:** they file Form I-539, with proof of your TN status. Premium processing isn't available for dependents' I-539s.",
        ],
        "USCIS adds one travel point. If a Mexican TD dependent's extension is approved but the TD visa has expired, they need a new TD visa from a U.S. embassy or consulate before returning.",
      ],
    },
  ],
  faq: [
    {
      q: "What are the requirements for a TN visa?",
      a: "You must be a citizen of Canada or Mexico, your profession must be on the USMCA list, the U.S. job must need that professional, the work must be prearranged for a U.S. employer or entity, and you must have the listed degree or credential. Self-employment doesn't qualify.",
    },
    {
      q: "How long is a TN visa valid?",
      a: "TN status is granted for up to 3 years at a time. The regulation sets no limit on the total time in TN as long as you keep doing TN work and maintain status, and you must show your stay is temporary each time.",
    },
    {
      q: "How do I extend TN status?",
      a: "Either your employer files Form I-129 with USCIS while you're in the U.S., or you leave before your status expires and apply again at a port of entry (Canadians) or with a valid TN visa (Mexicans). If the I-129 is filed on time, you can keep working for the same employer for up to 240 days after your I-94 expires.",
    },
    {
      q: "How long does TN processing take?",
      a: "At USCIS, 80% of TN petitions were finished within 5.5 months in data published December 15, 2026 and checked December 19. Premium processing gets action within 15 business days. Border and consulate applications aren't USCIS cases.",
    },
    {
      q: "Can I change employers on TN?",
      a: "Yes, but not until USCIS approves the new employer's Form I-129, or you get a new admission at the border or a new TN visa. Moving to another branch of the same employer to do the same work needs no filing.",
    },
  ],
  sources: [
    { label: "USCIS: TN USMCA professionals", href: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/tn-usmca-professionals" },
    { label: "USCIS Policy Manual: Volume 2, Part P, USMCA Professionals (TN), Chapters 1 to 6", href: "https://www.uscis.gov/policy-manual/volume-2-part-p" },
    {
      label: "8 CFR 214.6, citizens of Canada or Mexico seeking temporary entry under USMCA (govinfo.gov, revised as of January 1, 2025)",
      href: "https://www.govinfo.gov/content/pkg/CFR-2025-title8-vol1/xml/CFR-2025-title8-vol1-sec214-6.xml",
    },
    {
      label: "8 CFR 274a.12(b)(20), working up to 240 days while an extension is pending (govinfo.gov, revised as of January 1, 2025)",
      href: "https://www.govinfo.gov/content/pkg/CFR-2025-title8-vol1/xml/CFR-2025-title8-vol1-sec274a-12.xml",
    },
    { label: "U.S. Customs and Border Protection: Traveling on a TN or L1 visa from Canada?", href: "https://www.cbp.gov/travel/canadian-and-mexican-citizens/traveling-tn-or-l1-visa-canada" },
    { label: "U.S. Customs and Border Protection: For Canadian and Mexican citizens", href: "https://www.cbp.gov/travel/canadian-and-mexican-citizens" },
    STATUS_SRC.i129,
    { label: "USCIS: Forms available to file online", href: "https://www.uscis.gov/file-online/forms-available-to-file-online" },
    STATUS_SRC.premium,
    { label: "USCIS: Fee Schedule, Form G-1055 (edition 11/30/26, PDF)", href: "https://www.uscis.gov/sites/default/files/document/forms/g-1055.pdf" },
    STATUS_SRC.times,
  ],
  links: [
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/processing-times/i-129", label: "Form I-129 processing time" },
    { href: "/answers/what-is-uscis-premium-processing", label: "What is USCIS premium processing?" },
    { href: "/blog/how-to-get-your-i-94", label: "How to get your I-94" },
    { href: "/blog/h1b-transfer", label: "H-1B transfer: when you can start the new job" },
    { href: "/uscis-fee-calculator", label: "USCIS fee calculator" },
  ],
};
