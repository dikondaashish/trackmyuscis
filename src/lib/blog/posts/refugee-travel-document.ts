/**
 * Facts read 2026-12-10:
 * - USCIS Form I-131 page (updated 12/01/2026): refugee travel documents (Part 1, Box 2 or 3) can't be
 *   filed online; filing location changed December 1, 2026 with a grace period to January 4, 2027; only
 *   the 04/22/26 edition accepted from December 21, 2026.
 * - Form I-131 instructions, edition 04/22/26: who may apply, apply and attend biometrics BEFORE leaving,
 *   filing from abroad within 1 year at USCIS's discretion, the re-availment warning for asylees
 *   (INA 208(c)(2)(D), asylum applied for on or after April 1, 1997), valid 1 year and can't be extended,
 *   no second document while one is valid, pick-up at an embassy or consulate, evidence, photos only
 *   when filing from abroad, biometrics for ages 14 to 79, invalidation, reentry permit and N-470 notes.
 * - USCIS Direct Filing Addresses for Form I-131: lockbox chart if filing from the U.S.; Refugee and
 *   International Operations if outside the U.S. less than 1 year.
 * - USCIS Fee Schedule G-1055, edition 11/30/26 (PDF): refugees $0; asylees, or residents through
 *   asylee status, $135 under 16 and $165 at 16 or older; fee waiver possible. Matches form-facts.ts.
 * - USCIS Travel Documents (updated 08/21/2026): who gets one, who must have one (including
 *   derivatives), risk of removal proceedings without one, CBP still inspects.
 * - USCIS Refugees page (updated 07/06/2026): explain how you returned safely to the country you fled.
 * - USCIS Benefits and Responsibilities of Asylees (updated 03/08/2018): asylees need prior permission.
 * - 8 CFR part 223 on govinfo.gov (annual edition revised as of January 1, 2025): 223.1(b) RTD or a
 *   valid advance parole document to return; 223.2(d) leaving before a decision doesn't affect the
 *   application; 223.3(a)(2) valid 1 year or until status expires; 223.3(c) no extension.
 * - USCIS Policy Manual Vol. 7 Part M Ch. 2 and Part L Ch. 2 (current as of December 9, 2026): time
 *   abroad doesn't count toward the 1 year of physical presence for an asylee or refugee green card.
 * - USCIS Checking your case status online: 13-character receipt number, account shows last five actions.
 * Processing time: saved USCIS data published December 15, 2026, checked December 19, 2026
 * (src/lib/processing-times-data/2026-12-19.json): "Re-entry permit or refugee travel document",
 * Service Center Operations, 16.5 months; receipt date for a case inquiry March 28, 2025.
 * NOT confirmed, so left out: a document name or number for the booklet, which countries accept it,
 * whether a national passport affects status, and any exception for short trips home.
 * Demand: "refugee travel document" 1K–10K a month; the site ranked about 55 with no dedicated page.
 */
import cover from "@/assets/blog/refugee-travel-document.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const refugeeTravelDocument: BlogPost = {
  slug: "refugee-travel-document",
  title: "Refugee travel document: who needs one, how long it's valid, the fee and the wait",
  seoTitle: "Refugee Travel Document (I-131): Validity, Fee, Wait",
  description:
    "Who needs a refugee travel document, how long it's valid, the fee for refugees and asylees, how to file Form I-131 and the risk of a trip to your home country.",
  topic: "Green card",
  published: "2026-12-10",
  author: "kiran",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A person stands at a large airport window holding a closed travel booklet, watching a plane on the runway",
  },
  answer:
    "A refugee travel document lets people with refugee or asylee status travel abroad and return to the United States. You apply on paper with Form I-131 while you're in the U.S., go to any biometrics appointment before you leave, and the document is valid for 1 year. USCIS's posted processing time was 16.5 months when we checked on December 19, 2026, so apply long before you plan to travel.",
  takeaways: [
    "If you have refugee or asylee status and no green card, you need a refugee travel document (or a valid advance parole document) to come back.",
    "It's valid for **1 year**, or until your refugee or asylee status ends if that's sooner. It can't be extended.",
    "Fee: **$0** for refugees. **$165** for asylees 16 or older, **$135** under 16 (Fee Schedule edition 11/30/26).",
    "Paper filing only. From December 21, 2026, USCIS accepts only the 04/22/26 edition of Form I-131.",
    "Processing time: **16.5 months** for 80% of cases (USCIS data published December 15, 2026, checked December 19).",
    "A trip back to the country you fled can put asylum status at risk. Get legal advice before you go.",
  ],
  sections: [
    {
      id: "who-needs-one",
      heading: "Who needs a refugee travel document",
      blocks: [
        "USCIS issues refugee travel documents to people with refugee or asylee status, and to green card holders who got their green card through that status. There's no separate \"asylee travel document\": asylees apply for the same refugee travel document.",
        {
          kind: "table",
          caption: "Do you need a refugee travel document?",
          head: ["Your situation", "What USCIS says"],
          rows: [
            ["Refugee or asylee status, no green card", "You must have one to return to the U.S. after a trip abroad, unless you have a valid advance parole document."],
            ["Derivative refugee or asylee (spouse or child)", "You must have one to return."],
            ["Green card through refugee or asylee status", "You may apply for one. USCIS says you need it to return unless you have other documents, such as your green card and a passport."],
            ["Asylum application still pending", "This isn't the right document. You need advance parole before you leave. See our [I-131 status and advance parole guide](/blog/i-131-status-check)."],
          ],
          note: "Sources: USCIS Travel Documents page, Form I-131 instructions (edition 04/22/26) and 8 CFR 223.1(b).",
        },
        "Having the document doesn't guarantee you'll get back in. A Department of Homeland Security officer at the port of entry still inspects you and decides whether you can be admitted.",
      ],
    },
    {
      id: "validity",
      heading: "How long a refugee travel document is valid",
      blocks: [
        [
          "**1 year**, or until your refugee or asylee status expires, whichever comes first.",
          "**No extensions.** When it runs out, you file a new Form I-131.",
          "**One at a time.** USCIS won't issue a new one while your old one is still valid, unless you returned it to USCIS or can show it was lost or destroyed.",
        ],
        "USCIS says the document becomes invalid if you got it through a false statement or by hiding facts, if you're ordered removed, or if the 1951 United Nations Refugee Convention stops applying to you.",
      ],
    },
    {
      id: "home-country",
      heading: "Can you travel to your home country with it?",
      blocks: [
        "The form asks directly. In Part 6 of Form I-131 you name the country you're a refugee or asylee from and say whether you plan to travel there. It also asks whether you've already been back, and whether you've received a passport, travel document or other benefit from that country since you got status here.",
        {
          kind: "callout",
          tone: "warning",
          title: "A trip back can put your status at risk",
          text: "The Form I-131 instructions warn asylees who applied for asylum on or after April 1, 1997 that their asylum status may be terminated if USCIS finds they voluntarily accepted the protection of their country of nationality again. USCIS's refugees page says that if you return to the country you fled, you must also explain how you were able to return there safely. This isn't legal advice: if you're thinking about this trip, talk to a licensed immigration attorney first. [Find an immigration lawyer](/lawyers).",
        },
        "USCIS also won't issue the document for travel to an area if a notice in the Federal Register rules that out.",
      ],
    },
    {
      id: "fee",
      heading: "Refugee travel document fee",
      blocks: [
        {
          kind: "table",
          caption: "Form I-131 fee for a refugee travel document",
          head: ["Who is filing", "Fee"],
          rows: [
            ["Refugee, or green card holder through refugee status", "$0"],
            ["Asylee, or green card holder through asylee status, 16 or older", "$165"],
            ["Asylee, or green card holder through asylee status, under 16", "$135"],
          ],
          note: "USCIS Fee Schedule, Form G-1055 edition 11/30/26. Refugees select Part 1, Item 2 or 3 and also Item 13 to get the $0 fee. Some asylee applicants can ask for a fee waiver on Form I-912. Replacing a lost, stolen or damaged document needs a new fee. See every I-131 fee on our [Form I-131 page](/forms/i-131).",
        },
      ],
    },
    {
      id: "how-to-apply",
      heading: "How to apply from inside the U.S.",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Use the current form",
              text: "Fill in the 04/22/26 edition of Form I-131. From December 21, 2026, USCIS rejects earlier editions.",
            },
            {
              title: "Pick the right box",
              text: "Part 1, Item 2 if you hold refugee or asylee status. Item 3 if you're a green card holder through that status. Then complete Part 6, the refugee travel document questions.",
            },
            {
              title: "Attach proof of your status",
              text: "A copy of the document USCIS issued showing your refugee or asylee status, or the immigration judge's order granting you asylum.",
            },
            {
              title: "Mail it on paper",
              text: "Refugee travel documents can't be filed online. USCIS sends you to its lockbox chart for the address based on where you live. The filing location changed on December 1, 2026; forms sent to an old address are accepted if postmarked by January 4, 2027.",
            },
            {
              title: "Go to biometrics before you leave",
              text: "Applicants aged 14 to 79 may be asked for fingerprints and a photo at an Application Support Center. USCIS sends the appointment in writing. If you skip it or leave the U.S. first, USCIS may deny the application. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
            },
            {
              title: "Choose where it goes",
              text: "It can be mailed to your U.S. address, or sent to a U.S. embassy, consulate or USCIS international office for you to pick up. You have to ask for pick-up when you file, and not every embassy or consulate offers it.",
            },
          ],
        },
      ],
    },
    {
      id: "processing-time",
      heading: "Refugee travel document processing time",
      blocks: [
        {
          kind: "table",
          caption: "Form I-131 processing time for a refugee travel document",
          head: ["USCIS category", "Office", "80% of cases finished within"],
          rows: [["Re-entry permit or refugee travel document", "Service Center Operations", "16.5 months"]],
          note: "USCIS data published December 15, 2026, checked December 19, 2026. USCIS reports reentry permits and refugee travel documents as one category. See the current number on our [I-131 processing time page](/processing-times/i-131).",
        },
        "The same data lists March 28, 2025 as the receipt date for a case inquiry: if USCIS received your I-131 before that date, you can ask USCIS about it.",
        "Once your biometrics are done, the regulation says leaving the U.S. before a decision doesn't affect the application. If you asked for pick-up abroad when you filed, the document can wait for you at a U.S. embassy or consulate. If you have an urgent reason to travel sooner, see [how a USCIS expedite request works](/blog/uscis-expedite-request).",
      ],
    },
    {
      id: "without-one",
      heading: "If you travel without one",
      blocks: [
        "USCIS says that if you leave without a refugee travel document, you may not be able to reenter the U.S., or you may be placed in removal proceedings before an immigration judge.",
        "If you're already abroad, USCIS may let you file from outside the U.S., at its discretion. You must file within 1 year of your last departure and mail it to USCIS Refugee and International Operations in Washington, D.C. USCIS says it won't automatically accept or approve it. Include a statement covering:",
        [
          "Why you left without applying first.",
          "Whether you meant to give up your refugee or asylee status when you left.",
          "Where you've traveled since, and why.",
          "What you've done while outside the U.S.",
          "Proof of when you last left the U.S.",
        ],
        "When filing from abroad, you also send two identical color passport-style photos, and biometrics may be taken at a U.S. embassy, consulate or USCIS international office.",
      ],
    },
    {
      id: "green-card-holders",
      heading: "If you have, or are getting, a green card",
      blocks: [
        [
          "**Green card through asylum or refugee status:** you can still apply for a refugee travel document (Part 1, Item 3), and the same fees apply.",
          "**Long trips:** the I-131 instructions say long or frequent absences can count as abandoning permanent residence. A reentry permit protects you from that being based on the length of your absence alone.",
          "**Citizenship:** an absence of 1 year or more generally breaks the continuous residence you need to naturalize. If you plan to be away that long, you may be able to file Form N-470 to protect it.",
          "**Applying for your green card:** asylees and refugees need 1 year of physical presence in the U.S. USCIS's Policy Manual says time spent abroad doesn't count toward it.",
        ],
      ],
    },
    {
      id: "track",
      heading: "How to track your pending I-131",
      blocks: [
        checkSteps("I-131"),
        "Your I-131 has its own receipt number. If you filed it with a green card application, use the I-131 number, not the I-485 one. Status messages are explained on our [status explained](/status-explained) page.",
        "With a wait this long, the status can sit on the same message for months. [Save your receipt number with us](/sign-up) and we check it with USCIS about once a day and tell you in plain English what each new status means.",
      ],
    },
  ],
  faq: [
    {
      q: "How long is a refugee travel document valid?",
      a: "1 year, or until your refugee or asylee status expires if that comes first. It can't be extended, so you file a new Form I-131 when it runs out.",
    },
    {
      q: "Can I travel to my home country with a refugee travel document?",
      a: "Form I-131 asks whether you plan to. The instructions warn that asylum status may be terminated if USCIS finds you voluntarily accepted your home country's protection again, and USCIS says you must explain how you returned there safely. Talk to an immigration attorney before you go.",
    },
    {
      q: "How much does a refugee travel document cost?",
      a: "Refugees pay $0. Asylees, and green card holders through asylee status, pay $165 at 16 or older and $135 under 16, under the USCIS Fee Schedule edition 11/30/26.",
    },
    {
      q: "How long does a refugee travel document take?",
      a: "USCIS's posted time was 16.5 months for 80% of cases at Service Center Operations, in data published December 15, 2026 and checked December 19. Apply well before you plan to travel.",
    },
    {
      q: "Can I apply for a refugee travel document if I already left the U.S.?",
      a: "Possibly. USCIS may accept it at its discretion if you file within 1 year of your last departure and explain why you didn't apply first and that you didn't intend to give up your status.",
    },
  ],
  sources: [
    STATUS_SRC.i131,
    {
      label: "USCIS: Instructions for Form I-131 (edition 04/22/26, PDF)",
      href: "https://www.uscis.gov/sites/default/files/document/forms/i-131instr.pdf",
    },
    {
      label: "USCIS: Direct filing addresses for Form I-131",
      href: "https://www.uscis.gov/i-131-addresses",
    },
    STATUS_SRC.travelDocuments,
    { label: "USCIS: Fee Schedule, Form G-1055 (edition 11/30/26, PDF)", href: "https://www.uscis.gov/sites/default/files/document/forms/g-1055.pdf" },
    { label: "USCIS: Refugees", href: "https://www.uscis.gov/humanitarian/refugees-and-asylum/refugees" },
    {
      label: "USCIS: Benefits and responsibilities of asylees",
      href: "https://www.uscis.gov/humanitarian/refugees-and-asylum/asylum/benefits-and-responsibilities-of-asylees",
    },
    {
      label: "8 CFR part 223, Reentry permits, refugee travel documents, and advance parole documents (govinfo.gov, revised as of January 1, 2025)",
      href: "https://www.govinfo.gov/app/details/CFR-2025-title8-vol1/CFR-2025-title8-vol1-part223",
    },
    {
      label: "USCIS Policy Manual: Volume 7, Part M, Chapter 2 (asylee adjustment eligibility)",
      href: "https://www.uscis.gov/policy-manual/volume-7-part-m-chapter-2",
    },
    {
      label: "USCIS Policy Manual: Volume 7, Part L, Chapter 2 (refugee adjustment eligibility)",
      href: "https://www.uscis.gov/policy-manual/volume-7-part-l-chapter-2",
    },
    STATUS_SRC.times,
    STATUS_SRC.caseStatus,
  ],
  links: [
    { href: "/forms/i-131", label: "Form I-131: travel documents" },
    { href: "/processing-times/i-131", label: "Form I-131 processing time" },
    { href: "/blog/i-131-status-check", label: "I-131 status: check your advance parole or travel document" },
    { href: "/blog/uscis-expedite-request", label: "USCIS expedite request: who qualifies" },
    { href: "/guides/what-happens-after-biometrics", label: "What happens after biometrics" },
  ],
};
