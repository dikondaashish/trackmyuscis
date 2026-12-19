/**
 * Facts read 2026-12-10 from uscis.gov:
 * - DACA page (uscis.gov/DACA, updated 01/24/2025): alert on the Fifth Circuit's January 17, 2025 decision
 *   (renewals and their work permits accepted and processed under 8 CFR 236.22 and 236.23; initial requests
 *   accepted but not processed; current grants and EADs valid until they expire); "majority of DACA renewal
 *   requests within 120 days"; file 120 to 150 days before the expiration date on the I-797 DACA approval
 *   notice, and earlier doesn't mean faster; Forms I-821D, I-765 and I-765WS with the correct fees or the
 *   request is rejected; no fee waivers, only narrow fee exemptions approved before filing; biometrics notice;
 *   Account Acceptance Notice for a USCIS online account; decision notice, EAD arrives separately; travel needs
 *   advance parole after DACA is approved.
 * - Form I-821D page (updated 06/01/2026): edition 01/20/25; fee on the Fee Schedule; the $85 I-821D fee isn't
 *   refunded if the form is filed only to replace a lost EAD; replacement EAD = I-765 alone, box 1.b.
 * - DACA litigation FAQ (updated 12/31/2024): what counts as a renewal vs an initial request; initial requests on
 *   hold, no refunds; inquiry after 105 days; a lapse means no DACA for the gap; future court orders may change
 *   renewals and USCIS will publish revised information; advance parole still accepted for current recipients.
 * - DACA FAQ (updated 10/30/2025): Q52 to Q58 (renewal window, early filing can shorten the new period, renewal
 *   guidelines, unlawful presence and no work authorization during a lapse, no new documents normally needed,
 *   online filing for renewals only); Q19 and Q20 (no renewal while holding a status or a valid parole,
 *   including parole in place); advance parole can be filed with a renewal, at a separate address.
 * - Filing tips for DACA (updated 04/30/2025) and Direct Filing Addresses for Form I-821D (updated 09/24/2024).
 * - Form I-765 page (updated 12/01/2026): edition 08/21/25 still accepted, 09/15/26 not accepted; DACA package.
 * - Fee Schedule, Form G-1055 edition 11/30/26 (PDF): I-821D $85; I-765 (c)(33) $520 paper / $470 online with
 *   no Pub. L. 119-21 fee on that row; I-131 advance parole with an approved I-821D $630 paper / $580 online.
 * - Fifth Circuit opinion, Texas v. United States, No. 23-40653 (January 17, 2025), the copy USCIS links: limits
 *   the injunction, including the vacatur of the Final Rule, to Texas; keeps DACA's forbearance; preserves the
 *   stay for existing recipients; remands to the district court. USCIS's pages read today describe no
 *   Texas-only change to renewals, so the post says only that and points to the DACA page.
 * - Case Status Online page (receipt number format, last five actions in an online account).
 * Processing times: our monthly snapshots (src/lib/processing-times-data, checked December 19, 2026) have no
 * I-821D or (c)(33) row, so no 80% figure is quoted. The (c)(33) medians come from USCIS's historical page as
 * saved in src/lib/processing-times-history.ts (read November 28, 2026; the page refuses curl, so not re-read).
 * Demand: "daca renewal" 10K to 100K a month in Keyword Planner.
 */
import cover from "@/assets/blog/daca-renewal-2026.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

const SRC = {
  daca: {
    label: "USCIS: Consideration of Deferred Action for Childhood Arrivals (DACA)",
    href: "https://www.uscis.gov/DACA",
  },
  i821d: { label: "USCIS: Form I-821D, Consideration of Deferred Action for Childhood Arrivals", href: "https://www.uscis.gov/i-821d" },
  litigation: {
    label: "USCIS: DACA litigation information and frequently asked questions",
    href: "https://www.uscis.gov/humanitarian/consideration-of-deferred-action-for-childhood-arrivals-daca/daca-litigation-information-and-frequently-asked-questions",
  },
  faq: {
    label: "USCIS: DACA frequently asked questions",
    href: "https://www.uscis.gov/humanitarian/consideration-of-deferred-action-for-childhood-arrivals-daca/frequently-asked-questions",
  },
  tips: {
    label: "USCIS: Filing tips for Deferred Action for Childhood Arrivals",
    href: "https://www.uscis.gov/humanitarian/consideration-of-deferred-action-for-childhood-arrivals-daca/filing-tips-for-deferred-action-for-childhood-arrivals",
  },
  addresses: {
    label: "USCIS: Direct filing addresses for Form I-821D",
    href: "https://www.uscis.gov/forms/all-forms/direct-filing-addresses-for-form-i-821d-consideration-of-deferred-action-for-childhood-arrivals",
  },
  feePdf: { label: "USCIS: Fee Schedule, Form G-1055, edition 11/30/26 (PDF)", href: "https://www.uscis.gov/sites/default/files/document/forms/g-1055.pdf" },
  fifthCircuit: {
    label: "U.S. Court of Appeals for the Fifth Circuit: Texas v. United States, No. 23-40653, January 17, 2025 (PDF, as posted by USCIS)",
    href: "https://www.uscis.gov/sites/default/files/document/legal-docs/23-40653-CV0.pdf",
  },
  historic: { label: "USCIS: Historical national median processing times", href: "https://egov.uscis.gov/processing-times/historic-pt" },
};

export const dacaRenewal2026: BlogPost = {
  slug: "daca-renewal-2026",
  title: "DACA renewal in 2026: when to file, the fee, how long it takes and how to check your I-821D status",
  seoTitle: "DACA Renewal 2026: Fee, When to File, Processing Time",
  description:
    "USCIS is still processing DACA renewals. See when to file (120 to 150 days before expiry), the $555 or $605 fee, how long it takes and how to check your status.",
  topic: "Case status",
  published: "2026-12-10",
  author: "karthik",
  updated: "2026-12-10",
  cover: {
    src: cover,
    alt: "A young adult at a kitchen table smiles at a calendar on their phone, with a laptop and a folder of papers in front of them",
  },
  answer:
    "Yes, you can still renew DACA. When we checked uscis.gov on December 10, 2026, USCIS said it is accepting and processing DACA renewals and the work permits filed with them, but not processing first-time requests. USCIS strongly encourages you to file 120 to 150 days before your current DACA expires, and the fees are $85 for Form I-821D plus $520 for Form I-765 by mail ($605) or $470 online ($555).",
  takeaways: [
    "Renew with **Form I-821D, Form I-765 and Form I-765WS** together. USCIS rejects a package missing any of them or the correct fees.",
    "File **120 to 150 days** before the expiration date on your I-797 DACA approval notice. Filing earlier doesn't make it faster.",
    "Fees: **$85 + $520 = $605** on paper, or **$85 + $470 = $555** online. There are no fee waivers for DACA.",
    "USCIS's goal is to decide renewals within **120 days**. After **105 days** you can send an online inquiry.",
    "If your DACA expires before the renewal is approved, you can't work and you have no DACA for the gap.",
  ],
  sections: [
    {
      id: "can-you-renew",
      heading: "Can you still renew DACA in 2026?",
      blocks: [
        "Yes. This is what USCIS says on its DACA pages, read on December 10, 2026:",
        {
          kind: "table",
          caption: "What USCIS is doing with DACA requests",
          head: ["Request", "Does USCIS accept it?", "Does USCIS decide it?"],
          rows: [
            ["Renewal, with its work permit (Form I-765)", "Yes", "Yes, under the DACA regulations at 8 CFR 236.22 and 236.23"],
            ["First-time (initial) request", "Yes", "No. It stays on hold while the court order is in effect, and USCIS isn't issuing refunds"],
            ["Advance parole (Form I-131) for a current recipient", "Yes", "Yes"],
            ["Replacement of a lost, stolen or damaged DACA work permit", "Yes", "Yes"],
          ],
          note: "Source: USCIS, [DACA](https://www.uscis.gov/DACA) and [DACA litigation FAQ](https://www.uscis.gov/humanitarian/consideration-of-deferred-action-for-childhood-arrivals-daca/daca-litigation-information-and-frequently-asked-questions).",
        },
        "USCIS also says current grants of DACA and DACA work permits stay valid until they expire, unless they're individually terminated. You don't need to file anything until it's time to renew.",
        {
          kind: "callout",
          tone: "info",
          title: "Renewal or initial request?",
          text: "USCIS treats your request as a renewal if you have DACA now, or if your last DACA expired less than one year ago. If it expired more than one year ago, or your last DACA was terminated, it counts as an initial request, which USCIS will accept but not process for now. USCIS notes your receipt notice may still say renewal even when it has treated the request as initial.",
        },
      ],
    },
    {
      id: "when-to-file",
      heading: "When to file your DACA renewal",
      blocks: [
        "USCIS strongly encourages filing **between 120 and 150 days (4 to 5 months)** before the expiration date on your current Form I-797 DACA approval notice. That date is also when your work permit expires.",
        [
          "**Earlier than 150 days:** USCIS will accept it, but says it won't be decided faster. Your new DACA period can overlap the old one, so it may last less than a full 2 years from your current expiration date.",
          "**Later than 120 days:** there's more risk your DACA and work permit expire before USCIS decides.",
          "**After it has expired, but within one year:** you can still file a renewal.",
          "**More than one year after it expired:** it's an initial request, which USCIS isn't processing.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "If your DACA runs out while you wait",
          text: "USCIS says it keeps processing a renewal you filed on time, but you don't have DACA for the time between your old period ending and the new one starting. You can't work during that gap until you get a new card, and you build up unlawful presence unless you were under 18 when you filed. That's why the 120 to 150 day window matters.",
        },
      ],
    },
    {
      id: "fee",
      heading: "DACA renewal fee in 2026",
      blocks: [
        {
          kind: "table",
          caption: "DACA renewal fees on USCIS's Fee Schedule (edition 11/30/26)",
          head: ["Form", "Paper filing", "Online filing"],
          rows: [
            ["Form I-821D", "$85", "$85"],
            ["Form I-765, category (c)(33) DACA", "$520", "$470"],
            ["Total for a renewal", "$605", "$555"],
            ["Form I-131 advance parole, if you have approved DACA (optional)", "$630", "$580"],
          ],
          note: "Source: USCIS, [Fee Schedule (Form G-1055)](https://www.uscis.gov/g-1055), read December 10, 2026. Check the schedule again before you pay, because fees change.",
        },
        "USCIS says there are **no fee waivers** for DACA requests or the work permits filed with them. It offers a few fee exemptions, for example for some people under 18 who are homeless or in foster care with income under 150% of the poverty level. An exemption has to be requested with a letter and evidence, and approved, **before** you file without a fee.",
        "Replacing a lost card isn't a renewal. If your DACA is still valid and you only need a new card, USCIS says to file Form I-765 alone and check box 1.b. If you add Form I-821D, USCIS will deny it and keep the $85.",
      ],
    },
    {
      id: "how-to-renew",
      heading: "How to renew DACA, step by step",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Check you can renew",
              text: "USCIS considers a renewal if you met the first-time guidelines, haven't traveled outside the U.S. without advance parole since August 15, 2012, have lived in the U.S. continuously since your last approved request, and have no felony, \"significant misdemeanor\" or 3 or more other misdemeanor convictions, and don't pose a threat to national security or public safety. You can't renew while you hold a lawful status or a valid parole, including parole in place.",
            },
            {
              title: "Fill in the three forms",
              text: "Form I-821D (edition 01/20/25), Form I-765 (edition 08/21/25) and the Form I-765WS worksheet, which shows your economic need to work. Write your name and date of birth exactly the same way on every form, and sign both the I-821D and the I-765.",
            },
            {
              title: "Answer every required question",
              text: "USCIS rejects an I-821D with required fields left blank, such as the renewal box, your last DACA expiration date, your A-Number, your name, address or date of birth, or any of the yes-or-no questions in Part 4. For a renewal, list only addresses and trips since your last approved I-821D.",
            },
            {
              title: "File online or by mail",
              text: "Renewals can be filed online with a USCIS online account. Paper packages go to the lockbox for your state on USCIS's [I-821D filing addresses page](https://www.uscis.gov/forms/all-forms/direct-filing-addresses-for-form-i-821d-consideration-of-deferred-action-for-childhood-arrivals). USCIS says you usually don't need new documents for a renewal, unless you have new ones about removal proceedings or criminal history.",
            },
            {
              title: "Go to biometrics",
              text: "USCIS mails an appointment notice for fingerprints and a photo. Missing or rescheduling it slows your case, and a missed appointment can lead to a denial. See [what happens at a biometrics appointment](/answers/uscis-biometrics-appointment).",
            },
          ],
        },
      ],
    },
    {
      id: "processing-time",
      heading: "How long a DACA renewal takes",
      blocks: [
        "USCIS says its goal is to decide DACA renewals **within 120 days**, and that it decides the majority of them in that time. It doesn't promise a date for any single case.",
        {
          kind: "table",
          caption: "USCIS national median time for DACA work permits, by fiscal year",
          head: ["Fiscal year", "Median (half of cases finished within)"],
          rows: [
            ["2021", "1.9 months"],
            ["2022", "0.5 months"],
            ["2023", "1.0 months"],
            ["2024", "1.8 months"],
            ["2025", "0.5 months"],
            ["2026 (October 1, 2025 to September 30, 2026)", "3.8 months"],
          ],
          note: "USCIS's line is \"Based on an approved, concurrently filed, I-821D (DACA) (c)(33)\" on its [historical processing times page](https://egov.uscis.gov/processing-times/historic-pt), as we read it on November 28, 2026. These are medians for the whole country, so they aren't comparable with the 80% figures on our [I-765 processing time page](/processing-times/i-765).",
        },
        "USCIS lists what can slow a renewal down: a missed or rescheduled biometrics appointment, background check issues, travel abroad that needs explaining, a name or date of birth that doesn't match, or an incomplete package that leads to a request for evidence.",
        {
          kind: "callout",
          tone: "tip",
          title: "Pending more than 105 days?",
          text: "USCIS says you can send an inquiry about a DACA renewal once it has been pending more than 105 days, through its [e-Request tool](https://egov.uscis.gov/e-request/Intro.do). See [how to ask USCIS about a delayed case](/answers/contact-uscis-about-delayed-case).",
        },
      ],
    },
    {
      id: "check-status",
      heading: "How to check your I-821D status",
      blocks: [
        checkSteps("I-821D"),
        "If you filed on paper, USCIS says it mails an Account Acceptance Notice with instructions to set up a USCIS online account for your DACA case. It keeps processing your request even if you never use the account. See [how the online account access code works](/blog/uscis-online-account-access-code).",
      ],
    },
    {
      id: "statuses",
      heading: "What your DACA renewal status means",
      blocks: [
        "USCIS doesn't publish a glossary of status messages. This is our plain-language summary of the ones DACA renewals usually show. Every message is on our [status explained](/status-explained) page.",
        [
          "**Case Was Received:** USCIS accepted your renewal. The receipt notice is in the mail or in your online account.",
          "**Fingerprints Were Taken:** your biometrics are done. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
          "**Request for Additional Evidence Was Sent:** answer by the deadline on the notice. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
          "**Case Was Approved:** USCIS renewed your DACA. You get a written decision notice, and the work permit comes separately in the mail.",
          "**Card Was Mailed To Me:** your new work permit is on its way. See [how to track your EAD to your mailbox](/blog/ead-status-check).",
        ],
        "A renewal can go quiet for weeks between steps, which is when people check the USCIS site over and over. [Save your receipt number with us](/sign-up) and we check it with USCIS about once a day and show you, in plain English, what each new status means. With a plan, we email you as soon as it changes, so a request for evidence never sits unseen while your expiration date gets closer.",
      ],
    },
    {
      id: "court-cases",
      heading: "The court cases, and what they mean if you live in Texas",
      blocks: [
        "DACA has been in court for years. In short: a federal court in Texas ruled the 2022 DACA Final Rule unlawful but kept it running for people who first got DACA before July 16, 2021. That is why USCIS can renew DACA but can't approve first-time requests.",
        "On January 17, 2025, the U.S. Court of Appeals for the Fifth Circuit mostly agreed with that ruling, but limited the injunction to Texas, left DACA's protection from removal (\"forbearance\") in place, kept the stay for existing recipients and sent the case back to the district court.",
        "On December 10, 2026, USCIS's pages said only that, under that order, it continues to accept and process renewals and their work permits. They don't describe a separate renewal rule for people who live in Texas. USCIS also says future court orders may affect renewals, and that it will publish revised information if anything changes.",
        {
          kind: "callout",
          tone: "warning",
          title: "Check the official page before you file",
          text: "Read the alerts at the top of USCIS's [DACA page](https://www.uscis.gov/DACA) on the day you file, especially if you live in Texas. If you have any arrests, past travel without advance parole or a removal order, talk to a licensed immigration attorney first. [Find an immigration lawyer](/lawyers). This post is general information, not legal advice.",
        },
      ],
    },
    {
      id: "travel",
      heading: "Travel while your renewal is pending",
      blocks: [
        "Don't leave the U.S. without advance parole. USCIS says that if you travel without it and then enter without inspection, it may terminate your DACA, and that people who leave without advance parole run a significant risk of not being able to return.",
        "You can file Form I-131 for advance parole at the same time as your renewal, but it goes to a different address. USCIS won't issue advance parole for a period past your DACA expiration date, and it will deny the I-131 if your DACA has expired and you have no renewal pending. See [I-131 status and travel risks](/blog/i-131-status-check).",
      ],
    },
  ],
  faq: [
    {
      q: "Is USCIS accepting DACA renewals in 2026?",
      a: "Yes. When we checked on December 10, 2026, USCIS said it is accepting and processing DACA renewal requests and the work permit applications filed with them. It is accepting first-time requests but not processing them.",
    },
    {
      q: "How much is the DACA renewal fee?",
      a: "$85 for Form I-821D plus $520 for Form I-765 if you file on paper ($605 in total), or $470 for Form I-765 if you file online ($555 in total), on USCIS's Fee Schedule edition 11/30/26. There are no fee waivers for DACA.",
    },
    {
      q: "When should I renew DACA?",
      a: "USCIS strongly encourages filing 120 to 150 days (4 to 5 months) before the expiration date on your current I-797 DACA approval notice. Filing earlier won't get you a faster decision.",
    },
    {
      q: "How long does a DACA renewal take?",
      a: "USCIS says its goal is to decide renewals within 120 days. Its historical data showed a national median of 3.8 months for DACA work permits in fiscal year 2026, as we read it on November 28, 2026. You can send an inquiry after 105 days.",
    },
    {
      q: "Can I work if my DACA expires while my renewal is pending?",
      a: "No. USCIS says that if your DACA expires before your renewal is approved, you aren't authorized to work until you receive a new work permit, and you don't have DACA for that gap.",
    },
  ],
  sources: [
    SRC.daca,
    SRC.i821d,
    SRC.litigation,
    SRC.faq,
    SRC.tips,
    SRC.addresses,
    STATUS_SRC.i765,
    STATUS_SRC.fees,
    SRC.feePdf,
    SRC.fifthCircuit,
    SRC.historic,
    STATUS_SRC.caseStatus,
    STATUS_SRC.eRequest,
  ],
  links: [
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
    { href: "/processing-times/i-765", label: "Form I-765 processing time by category" },
    { href: "/blog/ead-status-check", label: "EAD status check: track your work permit" },
    { href: "/blog/i-131-status-check", label: "I-131 status: advance parole and travel risks" },
    { href: "/answers/contact-uscis-about-delayed-case", label: "How to contact USCIS about a delayed case" },
  ],
};
