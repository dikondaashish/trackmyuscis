/**
 * Facts read 2026-12-10:
 * - Federal Register API and full text, final rule "Removal of Automatic Extensions for Certain Employment
 *   Authorization Documents" (FR Doc. 2026-20955, 91 FR 65306–65368, published and effective October 14, 2026,
 *   DHS Docket USCIS-2025-0271, RIN 1615-AD05): adopts the October 30, 2025 interim final rule as final
 *   without change; 8 CFR 274a.13(d) now covers only renewals filed before October 30, 2025 (up to 540 days);
 *   new 274a.13(e) ends automatic extensions for renewals filed on or after that date "unless otherwise
 *   provided by law" or by a TPS Federal Register notice; incident-to-status EADs (274a.12(a)) expire on the
 *   card date but the right to work lasts as long as the status (L-2 example, I-94 marked L-2S); (c) EADs
 *   end the day after the card date ((c)(9) example: card expires May 30, 2026, renewal filed February 4,
 *   2026, can't work on or after May 31, 2026 until approved); combo card: no extension of the advance
 *   parole part; DHS "will not be implementing remedial actions" for lapses; filing early, no prohibition on
 *   filing more than 180 days ahead but USCIS doesn't postdate the new card; expedite requests possible;
 *   USCIS "will continue to explore" premium processing for affected groups; DHS estimate of 20,000 to
 *   33,000 lapsed EADs in an 18-month window starting May 2027; history (180 days from 2016, 540 days in
 *   2022, 2024 and the December 13, 2024 permanent rule).
 * - Federal Register API and full text, interim final rule (FR Doc. 2025-19702, 90 FR 48799, effective
 *   October 30, 2025): the regulation text of 274a.13(d) heading and (e); the list of categories that were
 *   eligible (A03, A05, A07, A08, A10, A12/C19, A17, A18, C08, C09, C10, C16, C20, C22, C24, C26, C31).
 * - USCIS M-274 Handbook for Employers: 5.0, 5.1, 5.2, 5.3 (updated 07/07/2026: pre-October 30, 2025
 *   renewals up to 540 days, the matching category rule, I-94 for A17/A18/C26, add 540 days to the "Card
 *   Expires" date, "EAD EXT", TPS extensions by Federal Register notice or individual notice), 4.4
 *   Acceptable Receipts (updated 10/09/2024: only replacement, refugee, ADIT and certain parolee receipts),
 *   13.0 (updated 11/19/2025: no receipt for an initial grant), 13.3 List C (I-94 issued to work-authorized
 *   nonimmigrants), 6.1 Reverification (updated 10/08/2026: reverify no later than the expiry date; you
 *   can't keep employing someone without proof).
 * - USCIS I-9 Central news item on the interim final rule (updated 10/30/2025): the I-797C for a renewal
 *   filed on or after October 30, 2025 says it isn't evidence of employment authorization.
 * - USCIS news release "DHS Ends Automatic Extension of Employment Authorization" (October 29, 2025) and the
 *   archived Automatic EAD Extension page (category table with I-94 limits for A17, A18, C26).
 * - USCIS Form I-765 page (updated 12/01/2026): renewal "up to 180 days before"; "at least 90 days before
 *   the expiration"; no backdating or postdating of the renewal card. H-4 EAD page: no renewal more than
 *   180 days before the card expires (it still links the old automatic-extension page).
 * - USCIS TPS page (updated 12/10/2026): TPS EADs extended by Federal Register notice or individual notice;
 *   H.R. 1 limits.
 * - USCIS Expedite Requests page (updated 09/08/2026); premium processing page (updated 11/10/2026: I-765
 *   premium only for (c)(3)(A), (B), (C)).
 * Processing times: src/lib/processing-times-data/2026-12-19.json (USCIS data published December 15, 2026,
 * checked December 19, 2026).
 * Left out: the eCFR blocks curl and govinfo's newest Title 8 edition (2025) predates the rule, so the
 * regulation is quoted from the rule texts. No court challenge to the rule appeared on the official pages
 * read, so none is mentioned. No E-spouse (A17) row in the processing-time data, so no number for it.
 * Demand: "ead automatic extension" 1K–10K a month (Keyword Planner, US), plus "ead automatic extension
 * ended", "540 day extension ead", "ead extension rule 2026", "can I keep working if my EAD expires".
 */
import cover from "@/assets/blog/ead-automatic-extension.jpg";
import type { BlogPost } from "../types";
import { OPT_SRC } from "./opt-sources";

const M274 =
  "https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274";
const M274_5 = `${M274}/50-automatic-extensions-of-employment-authorization-andor-employment-authorization-documents-eads-in`;

const SRC = {
  finalRule: {
    label: "Federal Register: Removal of Automatic Extensions for Certain Employment Authorization Documents, final rule (91 FR 65306, October 14, 2026)",
    href: "https://www.federalregister.gov/documents/2026/10/14/2026-20955/removal-of-automatic-extensions-for-certain-employment-authorization-documents",
  },
  ifr: {
    label: "Federal Register: Removal of the Automatic Extension of Employment Authorization Documents, interim final rule (90 FR 48799, October 30, 2025)",
    href: "https://www.federalregister.gov/documents/2025/10/30/2025-19702/removal-of-the-automatic-extension-of-employment-authorization-documents",
  },
  newsRelease: {
    label: "USCIS: DHS Ends Automatic Extension of Employment Authorization (October 29, 2025)",
    href: "https://www.uscis.gov/newsroom/news-releases/dhs-ends-automatic-extension-of-employment-authorization",
  },
  archived: {
    label: "USCIS: Automatic EAD Extension (archived page)",
    href: "https://www.uscis.gov/archive/automatic-employment-authorization-document-ead-extension",
  },
  m274Section5: { label: "USCIS Handbook for Employers (M-274), 5.0 Automatic extensions in limited circumstances", href: M274_5 },
  m274Section52: {
    label: "USCIS Handbook for Employers (M-274), 5.2 Form I-9 for automatically extended EADs",
    href: `${M274_5}/52-how-to-complete-form-i-9-for-eads-automatically-extended-based-on-a-pending-form-i-765`,
  },
  m274Receipts: {
    label: "USCIS Handbook for Employers (M-274), 4.4 Acceptable receipts",
    href: `${M274}/40-completing-section-2-employer-review-and-verification/44-acceptable-receipts`,
  },
  m274Reverify: {
    label: "USCIS Handbook for Employers (M-274), 6.1 Reverifying employment authorization",
    href: `${M274}/60-completing-supplement-b-reverification-and-rehire-of-form-i-9/61-reverifying-employment-authorization-for-current-employees`,
  },
  i9News: {
    label: "USCIS I-9 Central: Interim final rule ends automatic extension of certain EADs",
    href: "https://www.uscis.gov/i-9-central/form-i-9-related-news/interim-final-rule-published-to-end-the-practice-of-automatically-extending-certain-employment",
  },
  tps: { label: "USCIS: Temporary Protected Status", href: "https://www.uscis.gov/humanitarian/temporary-protected-status" },
};

export const eadAutomaticExtension: BlogPost = {
  slug: "ead-automatic-extension",
  title: "EAD automatic extension in 2026: it ended, who's still covered and what to do now",
  seoTitle: "EAD Automatic Extension Ended: 2026 Rules Explained",
  description:
    "The 540-day EAD automatic extension ended for renewals filed on or after October 30, 2025, and a final rule kept it. Who's still covered and what to do now.",
  topic: "Employment-based",
  published: "2026-12-10",
  author: "karthik",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A worried woman at a home desk holds up a blank card while checking a calendar on her laptop",
  },
  answer:
    "The EAD automatic extension is gone for renewals filed on or after October 30, 2025. A final rule published on October 14, 2026 (91 FR 65306) kept that change with no edits. If you filed your renewal before October 30, 2025, you keep the old extension of up to 540 days; otherwise you can work past your card's date only if your status itself lets you, a law or a TPS notice extends it, or USCIS approves your renewal in time.",
  takeaways: [
    "Filed on or after October 30, 2025: no automatic extension. Your card and, for most categories, your right to work end on the card's date.",
    "Filed before October 30, 2025: the extension of up to 540 days from the \"Card Expires\" date still applies while the renewal is pending.",
    "Your I-797C receipt notice for a new renewal says it isn't proof that you can work, and employers can't accept it for Form I-9.",
    "USCIS recommends filing a renewal up to 180 days before your card expires. Filing early is the only protection the rule leaves.",
    "TPS extensions by Federal Register notice and the separate STEM OPT 180-day rule aren't part of this change.",
  ],
  sections: [
    {
      id: "what-changed",
      heading: "What changed, and when",
      blocks: [
        "For years, filing an EAD renewal on time kept your old card working while USCIS decided. That ended in two steps.",
        {
          kind: "table",
          caption: "How the EAD automatic extension ended",
          head: ["Date", "What happened", "Where to read it"],
          rows: [
            ["October 30, 2025", "An interim final rule ended automatic extensions for renewals filed on or after that day. It took effect the same day.", "90 FR 48799"],
            ["October 14, 2026", "A final rule, \"Removal of Automatic Extensions for Certain Employment Authorization Documents,\" adopted the interim rule as final without any changes. It took effect the day it was published.", "91 FR 65306"],
          ],
          note: "Both rules change 8 CFR 274a.13. Paragraph (d), the up-to-540-day extension, now covers only renewals filed before October 30, 2025. New paragraph (e) covers renewals filed on or after that date.",
        },
        "DHS says the reason is vetting: it wants to check each applicant again before granting more time to work. The final rule also says DHS \"will not be implementing remedial actions\" if someone's work permission lapses while a renewal is pending.",
        {
          kind: "callout",
          tone: "info",
          title: "Where the 540 days came from",
          text: "A 2016 rule gave certain renewal applicants up to 180 days. DHS raised that to 540 days for a time in May 2022 and April 2024, then made 540 days permanent in a rule published December 13, 2024. The October 2025 rule ended it for new filings.",
        },
      ],
    },
    {
      id: "who-is-covered",
      heading: "Who still has an automatic extension",
      blocks: [
        "The rule doesn't take away extensions people already had, and it leaves a few other routes in place.",
        {
          kind: "table",
          caption: "Your situation and what the rule means for you",
          head: ["Your situation", "Automatic extension?", "What shows your employer"],
          rows: [
            ["Renewal received by USCIS before October 30, 2025, filed before your card expired, in an eligible category", "Yes. Up to 540 days from the \"Card Expires\" date, or until USCIS decides, whichever comes first.", "Your expired-looking EAD plus the I-797C receipt notice in the same category"],
            ["Same, but you're an H-4 (C26), E (A17) or L-2 (A18) spouse", "Yes, but it also ends when your I-94 ends, if that's sooner.", "EAD, I-797C and your unexpired I-94"],
            ["Renewal filed on or after October 30, 2025", "No", "Only a new EAD or another acceptable Form I-9 document"],
            ["TPS (A12 or C19)", "Only if a TPS Federal Register notice or an individual notice from USCIS extends it", "EAD plus that notice, if your employer needs it"],
            ["STEM OPT extension filed on time", "A separate 180-day rule still applies", "See our [STEM OPT 180-day guide](/blog/stem-opt-pending-180-days)"],
          ],
          note: "Categories that could get the 540-day extension for renewals filed before October 30, 2025: A03, A05, A07, A08, A10, A12 or C19, A17, A18, C08, C09, C10, C16, C20, C22, C24, C26 and C31.",
        },
        "**Work permission that comes with your status.** Some people are allowed to work because of their status, not because of the card. The rule calls this \"incident to status.\" DHS names refugees, asylees and L-2 spouses as examples. For them, the card still expires on its date, but the right to work lasts as long as the status does. The catch is proof: an expired card no longer counts for Form I-9. The rule gives the example of an L-2 spouse showing an unexpired I-94 marked L-2S instead.",
        "**Work permission that needs USCIS approval.** Most other categories, such as (c)(9) for a pending green card, (c)(8) for a pending asylum case and (c)(26) for H-4 spouses, are different. The card and the right to work both end the day after the date on the card.",
        {
          kind: "callout",
          tone: "warning",
          title: "Combo card holders",
          text: "If your green card EAD also says \"Serves as I-512 Advance Parole,\" no automatic extension ever covered the travel part of the card. Plan any trip around the date printed on it.",
        },
      ],
    },
    {
      id: "keep-working",
      heading: "Can you keep working if your EAD expires?",
      blocks: [
        "If you filed your renewal on or after October 30, 2025, and your work permission comes from the card, no. The final rule walks through this exact case:",
        {
          kind: "steps",
          items: [
            { title: "February 4, 2026", text: "A green card applicant with a (c)(9) card that expires May 30, 2026 files the renewal." },
            { title: "May 30, 2026", text: "If USCIS approves the renewal by this date, there's no break in work permission." },
            { title: "May 31, 2026", text: "If it's still pending, the person can't work from this day on, unless they're allowed to work on some other basis." },
            { title: "When it's approved", text: "They can go back to work during the dates printed on the new card." },
          ],
        },
        "DHS estimates that between 20,000 and 33,000 EADs will lapse in one 18-month window starting in May 2027 because of this rule. A lapse doesn't cancel your pending application. It means a gap in pay until the new card comes.",
        "If a gap is likely, talk to your employer early. If you're unsure whether you're allowed to work on another basis, a licensed immigration attorney can look at your papers. [Find an immigration lawyer](/lawyers).",
      ],
    },
    {
      id: "form-i-9",
      heading: "The I-797C receipt notice and Form I-9",
      blocks: [
        "Your receipt notice still matters. It proves you filed and gives you the receipt number to track the case. But what it means for your job depends on its date.",
        [
          "**\"Received Date\" before October 30, 2025:** the notice plus your expired-looking EAD is still valid proof during the extension. Employers write \"EAD EXT\" on Form I-9 and the new end date, which is 540 days after the \"Card Expires\" date (or the I-94 end date for A17, A18 and C26, if sooner).",
          "**\"Received Date\" on or after October 30, 2025:** USCIS says the notice states it isn't evidence of employment authorization. It can't be used alone or together with an expired EAD.",
        ],
        "Form I-9's receipt rule doesn't help here either. The receipts employers can accept are only for replacing a lost, stolen or damaged document, plus a few refugee, green card and parolee receipts. A receipt for a work permit application isn't on that list.",
        {
          kind: "callout",
          tone: "info",
          title: "What your employer has to do",
          text: "USCIS's employer handbook says employers must reverify work permission no later than the day it expires, and can't keep employing someone who doesn't show current proof. The employee can show any acceptable List A or List C document, so a new EAD or, where it applies, an unexpired I-94 for a status that allows work.",
        },
      ],
    },
    {
      id: "renew-early",
      heading: "If your card is expiring: file as early as you can",
      blocks: [
        "Filing early is the one thing the rule leaves in your hands. DHS says the longer you wait, the more likely a gap becomes.",
        {
          kind: "steps",
          items: [
            {
              title: "Find your window",
              text: "USCIS generally recommends filing a renewal up to 180 days before your current EAD expires, and its Form I-765 page also says to file at least 90 days before. Some categories have their own rules, so check yours. H-4 spouses can't file more than 180 days before the card expires.",
            },
            {
              title: "Know the trade-off",
              text: "USCIS doesn't backdate or postdate the new card to start when the old one ends. File very early and the new card's dates overlap the old ones, so you lose some time. DHS says that's the price of a lower risk of a gap.",
            },
            {
              title: "Send a complete application",
              text: "DHS stresses filing with all the evidence USCIS needs, so a request for evidence doesn't add months. Use the current edition of [Form I-765](/forms/i-765).",
            },
            {
              title: "Track the I-765 from day one",
              text: "Watch for a biometrics notice, a request for evidence or an approval, and answer fast. [Save your receipt number with us](/sign-up) and we check it with USCIS about once a day and tell you in plain English what each new status means.",
            },
          ],
        },
      ],
    },
    {
      id: "processing-times",
      heading: "How long renewals are taking",
      blocks: [
        "Compare your category's time with the months left on your card. If the posted time is longer than what you have, a gap is likely without an expedite.",
        {
          kind: "table",
          caption: "Form I-765 processing times for categories that often renew",
          head: ["Category", "Who it's for", "80% of cases finished within"],
          rows: [
            ["(c)(9)", "Pending green card application (I-485)", "11.5 to 16 months"],
            ["(c)(26), filed with the H-4 extension", "H-4 spouses of H-1B workers", "7.5 months"],
            ["(c)(26), filed alone", "H-4 spouses of H-1B workers", "18.5 months"],
            ["(a)(18)", "L-2 spouses of L-1 workers", "18 months"],
            ["(c)(8), renewal", "Pending asylum application", "18.5 months"],
            ["(c)(10)", "Suspension of deportation, cancellation of removal, NACARA", "14.5 months"],
            ["(c)(11)", "Parole", "17.5 months"],
            ["(a)(5)", "People granted asylum", "2.5 months"],
            ["TPS El Salvador, (a)(12) or (c)(19)", "TPS", "19.5 months"],
            ["All other categories", "Everything not listed separately", "9.5 to 19 months"],
          ],
          note: "USCIS data published December 15, 2026, checked December 19, 2026. Where two numbers are shown, they come from the two USCIS offices that handle the category. See the current numbers on our [I-765 processing time page](/processing-times/i-765).",
        },
        "Each number is how long 80% of recently finished cases took. Your case can be faster or slower. For the full path from filing to the card in your mailbox, see [EAD status check](/blog/ead-status-check).",
      ],
    },
    {
      id: "speed-up",
      heading: "Can you speed up a renewal?",
      blocks: [
        [
          "**Premium processing:** for Form I-765, USCIS offers it only for OPT and STEM OPT (categories (c)(3)(A), (B) and (C)). The final rule says USCIS will keep exploring premium processing for other groups, but none has been added. See [OPT premium processing](/blog/opt-premium-processing-2026).",
          "**Expedite request:** anyone can ask. USCIS decides case by case and usually wants documents. Job loss \"may be sufficient\" to show severe financial loss, depending on your situation, but needing work permission on its own isn't enough. A request is weaker if the urgency comes from filing late. See [how to ask for an expedite](/blog/uscis-expedite-request).",
          "**Case inquiry:** once your case is past the posted time for its category, you can ask USCIS about it. See [what to do about a delayed case](/answers/contact-uscis-about-delayed-case).",
        ],
        "When you're counting days to a card date, you don't want to miss a notice. [Track your case](/#track) in a free TrackMyUSCIS account to see each status change on your I-765 and what it means.",
      ],
    },
  ],
  faq: [
    {
      q: "Did the EAD automatic extension end?",
      a: "Yes, for renewals filed on or after October 30, 2025. A final rule published October 14, 2026 (91 FR 65306) kept the change without edits. Extensions by law or by a TPS Federal Register notice aren't affected.",
    },
    {
      q: "Do I still get the 540-day extension?",
      a: "Only if USCIS received your renewal before October 30, 2025, you filed it before your card expired, and your category was eligible. It lasts up to 540 days from the \"Card Expires\" date or until USCIS decides, and for H-4, E and L-2 spouses it can't go past the I-94 end date.",
    },
    {
      q: "Can I keep working if my EAD expires while my renewal is pending?",
      a: "Not if you filed on or after October 30, 2025 and your work permission comes from the card, as with (c)(9), (c)(8) or (c)(26). You must stop on the day after the card's date and can return once the new card is approved. People who can work because of their status, such as refugees or L-2 spouses, keep that right but need other proof for Form I-9.",
    },
    {
      q: "Can my employer accept my I-797C receipt notice?",
      a: "Only for a renewal received before October 30, 2025, shown with your expired-looking EAD (and your I-94 if you're an H-4, E or L-2 spouse). A receipt notice for a later renewal says it isn't evidence of employment authorization.",
    },
    {
      q: "When should I file my EAD renewal?",
      a: "USCIS generally recommends up to 180 days before your card expires, and its Form I-765 page says at least 90 days before. Some categories have their own timing, and H-4 spouses can't file more than 180 days early.",
    },
  ],
  sources: [
    SRC.finalRule,
    SRC.ifr,
    SRC.newsRelease,
    SRC.archived,
    SRC.m274Section5,
    SRC.m274Section52,
    SRC.m274Receipts,
    SRC.m274Reverify,
    SRC.i9News,
    OPT_SRC.i765,
    OPT_SRC.h4ead,
    SRC.tps,
    OPT_SRC.stem,
    OPT_SRC.premium,
    OPT_SRC.expedite,
    OPT_SRC.times,
  ],
  fill: "i-765",
  links: [
    { href: "/processing-times/i-765", label: "Form I-765 processing time by category" },
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
    { href: "/blog/ead-delays-2026", label: "EAD taking too long? What you can do" },
    { href: "/blog/h4-ead-2026", label: "H-4 EAD in 2026: processing time and renewals" },
    { href: "/blog/uscis-expedite-request", label: "USCIS expedite request: who qualifies and how to ask" },
  ],
};
