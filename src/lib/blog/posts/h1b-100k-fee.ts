/**
 * Facts read 2026-12-10 (every page fetched and read that day):
 * - USCIS "H-1B Specialty Occupations" (updated 09/21/2026): the court-order alert (D. Mass. order of June 8, 2026 in
 *   State of California v. Mullin, 1:25-cv-13829, vacating the guidance; First Circuit denied a stay July 24, 2026; DHS
 *   complying while it considers next steps; plans to collect if the order is lifted), the 9-11 Biometric Fee alert,
 *   and the proclamation section: who is subject, the change of status / extension / amendment rules, pay.gov, pay
 *   before filing, proof of payment scheduled or an exception, denial without it, the four exception conditions and
 *   the DHS exceptions mailbox, and Step 2 (proof for the specific beneficiary filed with the I-129).
 * - USCIS newsroom "H-1B FAQ" (updated 07/28/2026): one-time fee on a new petition, no change to renewal fees, no
 *   effect on travel by current visa holders, includes the lottery.
 * - USCIS newsroom "Presidential Proclamation on Restriction on Entry of Certain Nonimmigrant Workers" (updated
 *   06/15/2026): proof from pay.gov or an exception at filing; denial without it.
 * - USCIS Director's memo of September 20, 2025 (PDF): doesn't apply to petitions filed before the effective date,
 *   currently approved petitions or validly issued H-1B visas.
 * - Federal Register: Proclamation 10973, signed September 19, 2025, 90 FR 46027 (September 24, 2025); and
 *   Proclamation 11069, signed September 18, 2026, 91 FR 60497 (September 23, 2026), extending the 2025 proclamation
 *   until 12:00 a.m. EDT on September 21, 2027, effective 12:01 a.m. EDT September 21, 2026; "over 700 petitions".
 *   Read in full from federalregister.gov.
 * - White House: Proclamation 11069 page and the September 18, 2026 fact sheet ("renews the $100,000 fee").
 * - USCIS "H and L Filing Fees for Form I-129" (updated 09/09/2026): ACWIA, Fraud Prevention and Detection, Pub. L.
 *   114-113 and Asylum Program Fee rules.
 * - USCIS Fee Schedule G-1055, edition 11/30/26 (PDF): I-129 H-1B $780 paper / $730 online ($460 small employer or
 *   nonprofit), Asylum Program Fee $600/$300/$0, Fraud fee $500, Pub. L. 114-113 $4,000 (filed on or before
 *   September 30, 2027), ACWIA $1,500 or $750, the $100,000 line (pay.gov before filing), registration $215,
 *   I-907 for H-1B $2,965. Matches src/lib/form-facts.ts.
 * - USCIS "H-1B cap season" (updated 11/09/2026) and "H-1B electronic registration process" (updated 09/21/2026):
 *   $215 registration fee, FY 2027 window March 4–19, 2026, cap filing from April 1; no FY 2028 dates and no
 *   statement on how the payment applies to the FY 2028 season.
 * - USCIS Form I-129 page (updated 12/01/2026): same court-order alert.
 * - USCIS "How do I request premium processing?" (updated 11/10/2026): H-1B listed; I-129 action within 15
 *   business days.
 * Not on any official page we could read, so left out: whether DHS is collecting the payment on new filings right
 * now (USCIS says only that it is "complying" with the order); any USCIS mention of Proclamation 11069 (none of the
 * USCIS pages above name the extension); refund rules for payments already made; whether a worker may reimburse the
 * employer; how the payment applies to FY 2028 cap petitions; the ACWIA headcount threshold. state.gov's H-1B FAQ
 * returned an error, so nothing from the State Department is quoted. Executive Order 14431 (same day as the
 * extension, layoffs scrutiny) is out of scope.
 * Demand (Keyword Planner, US, monthly): "h1b 100k fee" 1K–10K; also "h1b 100000 fee who pays", "does the 100k fee
 * apply to extensions", "h1b fee change of status", "h1b proclamation fee exemption".
 */
import cover from "@/assets/blog/h1b-100k-fee.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const h1b100kFee: BlogPost = {
  slug: "h1b-100k-fee",
  title: "The H-1B $100,000 fee: who pays, who doesn't, and where it stands in court",
  seoTitle: "H-1B $100K Fee: Who Pays, Extensions and Exceptions",
  description:
    "Who owes the H-1B $100,000 payment, why extensions and changes of status inside the U.S. don't, how employers pay on pay.gov, exceptions, and the court order.",
  topic: "Employment-based",
  published: "2026-12-10",
  author: "karthik",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "An HR manager and an engineer study a printed spreadsheet across a conference table, with a laptop showing a bar chart between them",
  },
  answer:
    "The $100,000 H-1B payment comes from a presidential proclamation of September 19, 2025, which was extended in September 2026 until September 21, 2027. USCIS says it applies to new H-1B petitions for workers outside the U.S. who don't have a valid H-1B visa, and not to extensions, amendments or changes of status for people inside the U.S. that USCIS grants. A federal court vacated USCIS's guidance on the payment on June 8, 2026, and DHS says it is complying with that order while it considers next steps.",
  takeaways: [
    "The employer (the petitioner) pays it on pay.gov **before** filing the H-1B petition, and files proof with the petition.",
    "It's aimed at workers **outside the U.S.** without a valid H-1B visa, and at petitions that ask for consular or port-of-entry notification.",
    "Extensions, amendments, transfers filed as extensions, and changes of status such as F-1 to H-1B don't owe it **if USCIS grants them**.",
    "If USCIS finds the person can't get the change or extension, for example because they left the U.S. before it was decided, the payment applies.",
    "A court vacated USCIS's guidance on June 8, 2026. DHS is complying with the order but says it will collect the payment if the order is lifted.",
  ],
  sections: [
    {
      id: "what-it-is",
      heading: "What the $100,000 payment is",
      blocks: [
        "It isn't a USCIS filing fee. It comes from a presidential proclamation titled Restriction on Entry of Certain Nonimmigrant Workers. The proclamation restricts the entry of H-1B workers unless their petition is accompanied or supplemented by a payment of $100,000.",
        {
          kind: "table",
          caption: "The two proclamations",
          head: ["", "What the official text says"],
          rows: [
            ["Original", "Proclamation 10973, signed September 19, 2025, published at 90 FR 46027 on September 24, 2025"],
            ["Took effect", "12:01 a.m. Eastern daylight time on September 21, 2025, for 12 months"],
            ["Extension", "Proclamation 11069, signed September 18, 2026, published at 91 FR 60497 on September 23, 2026"],
            ["Now runs until", "12:00 a.m. Eastern daylight time on September 21, 2027, unless it's extended again"],
          ],
          note: "Sources: the Federal Register and the White House. The 2026 proclamation says the $100,000 payment had been made for over 700 petitions since September 2025.",
        },
        "USCIS's H-1B page still describes the rules under the September 2025 proclamation and doesn't mention the 2026 extension. The Fee Schedule dated November 30, 2026 still lists the $100,000 as an added payment for H-1B petitions.",
      ],
    },
    {
      id: "court-order",
      heading: "Is it being collected right now?",
      blocks: [
        {
          kind: "callout",
          tone: "warning",
          title: "A court order vacated the guidance",
          text: "USCIS reports that on June 8, 2026, the U.S. District Court for the District of Massachusetts vacated the agency guidance implementing the $100,000 payment, in State of California v. Mullin, 1:25-cv-13829. DHS asked the First Circuit for a stay pending appeal, and the First Circuit denied it on July 24, 2026. DHS says it strongly disagrees but will comply with the order while it considers next steps, and that if the order is later lifted, it still plans to collect the payment.",
        },
        "USCIS doesn't spell out on its pages what complying means for a petition filed today. That's a question for the employer's immigration attorney on the day the petition is filed. If you don't have one, [find an immigration lawyer](/lawyers).",
      ],
    },
    {
      id: "who-pays",
      heading: "Who must pay and who doesn't",
      blocks: [
        "The employer pays. USCIS's instructions are addressed to the petitioner, and the proclamation tells employers to get and keep proof of payment before filing for someone outside the U.S. Whether a petition owes it depends on where the worker is and what the petition asks for.",
        {
          kind: "table",
          caption: "Petitions filed at or after 12:01 a.m. Eastern on September 21, 2025",
          head: ["Situation", "Does the $100,000 apply?"],
          rows: [
            ["New petition for a worker outside the U.S. without a valid H-1B visa", "Yes, unless DHS grants an exception"],
            ["Petition for someone in the U.S. that asks for consular notification, port-of-entry notification or pre-flight inspection", "Yes"],
            ["Change of status inside the U.S., such as F-1 to H-1B, that USCIS grants", "No"],
            ["Extension of stay or amendment inside the U.S. that USCIS grants", "No"],
            ["Change of status, extension or amendment that USCIS finds the person isn't eligible for", "Yes, paid as USCIS instructs"],
            ["Person who already holds a currently valid H-1B visa", "No"],
            ["Petition filed before September 21, 2025, or already approved", "No"],
          ],
          note: "Source: USCIS, [H-1B specialty occupations](https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations), and the USCIS Director's memo of September 20, 2025.",
        },
      ],
    },
    {
      id: "inside-us",
      heading: "Extensions, transfers and change of status",
      blocks: [
        "These are the cases most people searching for the fee care about. USCIS says the proclamation doesn't apply to a petition asking for an amendment, change of status or extension of stay for someone inside the U.S. when USCIS grants it.",
        [
          "**Extensions.** A petition to extend your H-1B stay inside the U.S. doesn't owe the payment if it's granted. USCIS's FAQ says the proclamation doesn't change the fees for H-1B renewals and calls the $100,000 a one-time fee on a new petition. More on [H-1B extensions and the 6-year limit](/blog/h1b-extension-6-year-limit).",
          "**Transfers.** USCIS's rules don't name transfers. A new employer's petition for someone already here in H-1B status is usually filed as a request to extend their stay, so the same rule applies. Ask the attorney how yours is filed. See [H-1B transfer](/blog/h1b-transfer).",
          "**F-1 or OPT to H-1B.** A change of status from F-1 inside the U.S. doesn't owe the payment if USCIS grants it. See [the cap-gap extension](/blog/h1b-cap-gap-opt).",
          "**Travelling later.** USCIS says a person whose in-U.S. petition was granted isn't treated as subject to the payment if they later leave, apply for a visa on the approved petition, or come back on a current H-1B visa.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "Leaving before the decision can change the answer",
          text: "USCIS says the payment applies if it decides the person isn't eligible for the change of status, extension or amendment. Its examples: the person isn't in a valid nonimmigrant status, or leaves the U.S. before a change of status request is decided. Talk to the employer's attorney before you travel while a change of status is pending.",
        },
      ],
    },
    {
      id: "how-to-pay",
      heading: "How and when it's paid",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "The employer pays on pay.gov first",
              text: "USCIS tells petitioners to use the pay.gov form called H-1B Visa Payment to Remove Restriction. The Fee Schedule says not to send this payment with the petition.",
            },
            {
              title: "Then it files the petition with proof",
              text: "The Form I-129 must include proof from pay.gov that the payment has been scheduled for that specific worker, or evidence of an exception from the Secretary of Homeland Security.",
            },
            {
              title: "No proof means a denial",
              text: "USCIS says petitions that owe the payment and are filed without that proof will be denied.",
            },
          ],
        },
        "The usual USCIS filing fees are paid separately, with the petition, as for any H-1B filing.",
      ],
    },
    {
      id: "exceptions",
      heading: "National interest exceptions",
      blocks: [
        "The proclamation lets the Secretary of Homeland Security exempt an individual worker, all workers at a company, or all workers in an industry, if hiring them is in the national interest and doesn't threaten U.S. security or welfare.",
        "USCIS describes this as an extraordinarily rare exception. The Secretary must find all four of these:",
        [
          "The worker's presence in the U.S. as an H-1B worker is in the national interest.",
          "No American worker is available to fill the role.",
          "The worker doesn't pose a threat to the security or welfare of the United States.",
          "Making the employer pay would significantly undermine the interests of the United States.",
        ],
        "The employer, not the worker, asks for it, by emailing the request and all supporting evidence to DHS at H1BExceptions@hq.dhs.gov. If the exception is granted, the evidence of it goes in with the petition in place of the pay.gov proof.",
      ],
    },
    {
      id: "lottery",
      heading: "The lottery and the FY 2028 season",
      blocks: [
        "Registering for the lottery costs $215 per person on USCIS's Fee Schedule. USCIS's pages tie the $100,000 to the petition filed after selection, not to the registration, and its FAQ says the payment covers lottery petitions too.",
        "The proclamation as extended runs until September 21, 2027. The last registration window ran March 4 to March 19, 2026, and cap petitions could be filed from April 1. USCIS hadn't posted dates for the FY 2028 registration when we checked on December 10, 2026, and hasn't said how the payment will apply to that season while the court order stands. Separately, DHS proposed on August 25, 2026 a $103,265 fee on every cap-subject H-1B petition. It's only a proposal: it isn't final and nobody pays it today. We'll update this page if that changes. More in [the H-1B lottery guide](/blog/h1b-lottery).",
      ],
    },
    {
      id: "regular-fees",
      heading: "The regular H-1B fees",
      blocks: [
        "The $100,000 sits on top of the usual filing fees. Which ones apply depends on the employer and the kind of petition.",
        {
          kind: "table",
          caption: "H-1B fees on USCIS's Fee Schedule, edition 11/30/26",
          head: ["Fee", "Amount", "When it applies"],
          rows: [
            ["Registration (cap cases)", "$215 per person", "Each lottery registration"],
            ["Form I-129, H-1B", "$780 paper, $730 online", "Every petition; $460 for a small employer or nonprofit"],
            ["Asylum Program Fee", "$600, $300 or $0", "$300 for 25 or fewer full-time equivalent employees; $0 for nonprofits"],
            ["Fraud Prevention and Detection Fee", "$500", "First H-1B approval for the worker, or a change of employer"],
            ["ACWIA fee", "$1,500 or $750", "Depends on how many workers the employer has; universities and some nonprofits are exempt"],
            ["Public Law 114-113 fee", "$4,000", "Employers with 50 or more U.S. employees, more than half in H-1B or L status"],
            ["Premium processing (optional)", "$2,965", "Form I-907, for action within 15 business days"],
            ["Proclamation payment", "$100,000", "Only petitions it covers, paid on pay.gov before filing"],
          ],
          note: "Source: USCIS [Fee Schedule (G-1055)](https://www.uscis.gov/g-1055) and its page on H and L filing fees. Amendments that don't extend the worker's stay skip the ACWIA and Public Law 114-113 fees. The [USCIS fee calculator](/uscis-fee-calculator) adds up the I-129 fees.",
        },
      ],
    },
    {
      id: "track",
      heading: "After the petition is filed",
      blocks: [
        "Your employer gets the notices, not you. Ask for the receipt number on the I-797C receipt notice. [Save it with us](/sign-up) and we check it with USCIS about once a day and explain each status in plain English. With a plan, we email you as soon as the status changes, so a request for evidence or a denial never sits unseen. See [how to check your H-1B case status](/blog/h1b-case-status).",
      ],
    },
  ],
  faq: [
    {
      q: "Who pays the H-1B $100,000 fee?",
      a: "The employer that files the petition. USCIS tells petitioners to pay it on pay.gov before filing and to include proof that the payment was scheduled for that worker.",
    },
    {
      q: "Does the $100,000 fee apply to H-1B extensions?",
      a: "Not when USCIS grants the extension for someone inside the U.S. USCIS says the proclamation doesn't apply to extensions, amendments or changes of status inside the U.S. that it grants, and its FAQ says the fee doesn't change renewal fees.",
    },
    {
      q: "Do F-1 students changing status to H-1B pay the $100,000?",
      a: "Not if USCIS grants the change of status inside the U.S. It applies if USCIS finds the student ineligible for the change, for example because they left the U.S. before it was decided.",
    },
    {
      q: "Can an employer get an exception from the $100,000 payment?",
      a: "Only from the Secretary of Homeland Security, in what USCIS calls extraordinarily rare cases: national interest, no American worker available, no security threat, and payment would significantly undermine U.S. interests. Employers email H1BExceptions@hq.dhs.gov.",
    },
    {
      q: "Is the $100,000 H-1B fee still in effect?",
      a: "The proclamation was extended until September 21, 2027. But a court vacated USCIS's guidance on June 8, 2026, the First Circuit refused to pause that order, and DHS says it's complying while it considers next steps. Ask the employer's attorney before filing.",
    },
  ],
  sources: [STATUS_SRC.h1bCapFeeProposal, 
    STATUS_SRC.h1b,
    {
      label: "Federal Register: Proclamation 10973, Restriction on Entry of Certain Nonimmigrant Workers (90 FR 46027)",
      href: "https://www.federalregister.gov/documents/2025/09/24/2025-18601/restriction-on-entry-of-certain-nonimmigrant-workers",
    },
    {
      label: "Federal Register: Proclamation 11069, Restriction on Entry of Certain Nonimmigrant Workers (91 FR 60497)",
      href: "https://www.federalregister.gov/documents/2026/09/23/2026-19554/restriction-on-entry-of-certain-nonimmigrant-workers",
    },
    {
      label: "The White House: Restriction on Entry of Certain Nonimmigrant Workers (September 18, 2026)",
      href: "https://www.whitehouse.gov/presidential-actions/2026/09/restriction-on-entry-of-certain-nonimmigrant-workers-faad/",
    },
    { label: "USCIS: H-1B FAQ", href: "https://www.uscis.gov/newsroom/alerts/h-1b-faq" },
    {
      label: "USCIS: Presidential Proclamation on Restriction on Entry of Certain Nonimmigrant Workers",
      href: "https://www.uscis.gov/newsroom/alerts/presidential-proclamation-on-restriction-on-entry-of-certain-nonimmigrant-workers",
    },
    {
      label: "USCIS: Director's memo on the proclamation, September 20, 2025 (PDF)",
      href: "https://www.uscis.gov/sites/default/files/document/memos/H1B_Proc_Memo_FINAL.pdf",
    },
    {
      label: "USCIS: H and L filing fees for Form I-129",
      href: "https://www.uscis.gov/forms/all-forms/h-and-l-filing-fees-for-form-i-129-petition-for-a-nonimmigrant-worker",
    },
    STATUS_SRC.fees,
    STATUS_SRC.h1bCapSeason,
    STATUS_SRC.h1bRegistration,
    STATUS_SRC.i129,
    STATUS_SRC.premium,
  ],
  links: [
    { href: "/blog/h1b-transfer", label: "H-1B transfer: when you can start the new job" },
    { href: "/blog/h1b-cap-gap-opt", label: "Cap-gap: from OPT to H-1B" },
    { href: "/blog/h1b-lottery", label: "H-1B lottery: registration and selection" },
    { href: "/blog/h1b-case-status", label: "H-1B case status: how to check it" },
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/uscis-fee-calculator", label: "USCIS fee calculator" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
