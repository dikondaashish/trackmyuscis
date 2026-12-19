/**
 * Facts read 2026-12-01: USCIS "Green card for immediate relatives of U.S. citizen" (who is an
 * immediate relative; eligibility to adjust; a visa is always available; filing the I-485 together
 * with, during or after the I-130; the document list; work permit and advance parole), "Remove
 * conditions on permanent residence based on marriage" and "Conditional permanent residence"
 * (married less than 2 years on the day status is granted means a 2-year card; file Form I-751 in the
 * 90 days before it expires), Form I-864 page (legally binding contract; new 08/24/26 edition;
 * December 1, 2026 filing-location change), USCIS "Consular processing".
 * Processing times: saved USCIS data published December 15, 2026, checked December 19 (I-130 for a
 * U.S. citizen's spouse 27.5 months and for a permanent resident's spouse 39.5 months at field offices;
 * family-based I-485 10 to 35.5 months by field office; I-751 35 months).
 * F2A dates: December 2026 Visa Bulletin (see december-2026-visa-bulletin).
 * Fees aren't on these pages, so the post links to the fee schedule.
 * Demand: "marriage green card" 1K–10K a month; "green card through marriage" similar.
 */
import cover from "@/assets/blog/marriage-green-card.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const marriageGreenCard: BlogPost = {
  slug: "marriage-green-card",
  title: "Marriage green card: the steps, the forms and how long each part takes",
  seoTitle: "Marriage Green Card: Steps, Forms and Timeline (2026)",
  description:
    "How a marriage green card works in 2026: which forms to file, filing inside the U.S. or through a consulate, current processing times, and the 2-year card.",
  topic: "Green card",
  published: "2026-12-01",
  author: "kiran",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A married couple smile as they fill in forms at a kitchen table, with a framed wedding photo, a folder and two mugs between them",
  },
  answer:
    "A marriage green card starts with Form I-130, filed by the U.S. citizen or permanent resident spouse. If the foreign spouse is in the United States after being inspected and admitted or paroled, and is married to a U.S. citizen, they can file Form I-485 at the same time. If they're abroad, the case goes through the National Visa Center and a consulate. USCIS's posted time for a U.S. citizen's I-130 for a spouse was 27.5 months at field offices when we checked on December 19, 2026.",
  takeaways: [
    "Spouses of U.S. citizens are immediate relatives. USCIS says a visa is always available for them, so there's no Visa Bulletin wait.",
    "Inside the U.S.: Form I-130 and Form I-485 can be filed together.",
    "Outside the U.S.: Form I-130 first, then the National Visa Center and a consular interview.",
    "Posted times on December 19, 2026: I-130 for a citizen's spouse **27.5 months**; family-based I-485 **10 to 35.5 months** by office.",
    "Married less than 2 years on the day the green card is granted: the card lasts 2 years and you must file Form I-751 to keep your status.",
  ],
  sections: [
    {
      id: "two-paths",
      heading: "Two paths: inside the U.S. or through a consulate",
      blocks: [
        {
          kind: "table",
          caption: "Marriage green card paths",
          head: ["", "Adjustment of status", "Consular processing"],
          rows: [
            ["Where the foreign spouse is", "In the United States", "Outside the United States"],
            ["Forms", "I-130 and I-485, which can be filed together for a U.S. citizen's spouse", "I-130, then the online visa application through the National Visa Center"],
            ["Who decides", "USCIS", "USCIS approves the petition, then a U.S. embassy or consulate decides the visa"],
            ["Key condition", "The spouse was inspected and admitted, or inspected and paroled, into the U.S.", "The spouse attends an interview abroad"],
            ["While waiting", "Can apply for a work permit and advance parole", "Waits abroad"],
          ],
          note: "Sources: USCIS, [Green card for immediate relatives of U.S. citizen](https://www.uscis.gov/green-card/green-card-eligibility/green-card-for-immediate-relatives-of-us-citizen) and [Consular processing](https://www.uscis.gov/green-card/green-card-processes-and-procedures/consular-processing).",
        },
        "How you entered the U.S. and your immigration history decide whether adjustment is open to you. USCIS lists bars to adjustment and grounds of inadmissibility that can block a case. If you entered without inspection, overstayed, or have any arrest, talk to a licensed immigration attorney before filing. [Find an immigration lawyer](/lawyers).",
      ],
    },
    {
      id: "steps",
      heading: "The steps when you file inside the U.S.",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "File Form I-130 and Form I-485",
              text: "The U.S. citizen spouse files the I-130. The foreign spouse files the I-485, together with it, while it's pending, or after it's approved. See [Form I-130](/forms/i-130) and [Form I-485](/forms/i-485).",
            },
            {
              title: "Add the work permit and travel document",
              text: "With a pending I-485 you can file [Form I-765](/forms/i-765) for a work permit and [Form I-131](/forms/i-131) for advance parole. Read [the travel risks](/blog/i-131-status-check) before any trip.",
            },
            {
              title: "Biometrics",
              text: "USCIS mails an appointment for fingerprints and a photo. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
            },
            {
              title: "Interview, if USCIS schedules one",
              text: "USCIS reviews each case to decide whether an interview is needed. Bring the originals of what you sent, and current evidence of your life together.",
            },
            {
              title: "Decision and card",
              text: "USCIS sends a written decision. After an approval the card is produced and mailed. See [New Card Is Being Produced](/blog/new-card-is-being-produced).",
            },
          ],
        },
        "Each form has its own receipt number. Follow them with [I-130 case status](/blog/i-130-case-status), [I-485 status](/blog/i-485-status-check) and [EAD status](/blog/ead-status-check), or [track them together](/#track) in a free TrackMyUSCIS account.",
      ],
    },
    {
      id: "documents",
      heading: "What to send",
      blocks: [
        "USCIS lists these for an immediate relative applying from inside the U.S. The form instructions have the full list for your situation.",
        [
          "Form I-485, and Form I-130 or its receipt or approval notice (Form I-797).",
          "Two passport-style photographs and a copy of a government-issued photo identity document.",
          "A copy of your birth certificate.",
          "A copy of your marriage certificate, and proof that any earlier marriages ended.",
          "A copy of your passport page with the visa and the admission or parole stamp, and your Form I-94. See [how to get your I-94](/blog/how-to-get-your-i-94).",
          "Form I-864, Affidavit of Support, from the sponsoring spouse.",
          "Form I-693, the medical exam report. USCIS may reject the I-485 if a required I-693 isn't included.",
          "Certified police and court records, if you've ever been charged, arrested or convicted.",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "The Affidavit of Support is a contract",
          text: "USCIS describes Form I-864 as a legally binding contract with the U.S. government to financially support the person you sponsor. It warns that if that person receives means-tested public benefits, the agency can ask the sponsor to repay them. USCIS offers an optional online tool to check whether your income meets the requirement.",
        },
      ],
    },
    {
      id: "timeline",
      heading: "How long it takes",
      blocks: [
        {
          kind: "table",
          caption: "Posted processing times for the forms in a marriage case",
          head: ["Form", "Office", "80% of cases finished within"],
          rows: [
            ["I-130, U.S. citizen filing for a spouse", "All field offices", "27.5 months"],
            ["I-130, permanent resident filing for a spouse", "All field offices", "39.5 months"],
            ["I-485, family-based", "Your field office", "10 to 35.5 months"],
            ["I-765, work permit based on a pending I-485", "National Benefits Center / Service Center Operations", "16 months / 11.5 months"],
            ["I-131, advance parole", "Service Center Operations", "16 months"],
            ["I-751, removing conditions later", "All field offices", "35 months"],
          ],
          note: "USCIS data published December 15, 2026, checked December 19. These forms are processed at the same time, so don't add the numbers together. Find your office on our [processing times](/processing-times) pages.",
        },
        "Times vary a lot between field offices, so look up your own. If the foreign spouse is abroad, the National Visa Center and the consulate add their own steps after the I-130 is approved. See [NVC case status](/blog/nvc-case-status).",
      ],
    },
    {
      id: "lpr-spouse",
      heading: "If your spouse is a permanent resident, not a citizen",
      blocks: [
        "Spouses of green card holders are in the F2A preference category, which has yearly limits. You follow the Visa Bulletin:",
        [
          "**December 2026:** F2A is current on the Dates for Filing chart for every country, and USCIS accepts that chart this month. The Final Action date is November 22, 2026 for most countries and May 22, 2026 for Mexico.",
          "**What that means:** a spouse in the U.S. in lawful status may be able to file the I-485 now, and approval is possible once the priority date is earlier than the Final Action date.",
          "**If the sponsor becomes a citizen,** the spouse becomes an immediate relative and the yearly limit no longer applies.",
        ],
        "See the [December 2026 Visa Bulletin](/blog/december-2026-visa-bulletin) for every date.",
      ],
    },
    {
      id: "conditional",
      heading: "The 2-year conditional green card",
      blocks: [
        "USCIS says your permanent resident status is conditional if it's based on marriage and you were married less than 2 years on the day you got it. In that case:",
        [
          "The green card is valid for 2 years and can't be renewed.",
          "You must file Form I-751 in the 90 days before the card expires to remove the conditions.",
          "If the conditions aren't removed, you lose permanent resident status and become removable.",
        ],
        "The I-751 is currently one of the slowest forms. See [I-751 status and what to do during the wait](/blog/i-751-status-check).",
      ],
    },
    {
      id: "filing-changes",
      heading: "Filing changes in December 2026",
      blocks: [
        "USCIS changed the mailing locations for Form I-485, Form I-864, Form I-765 and Form I-131 on December 1, 2026. Forms sent to a previous location are accepted if postmarked on or before January 4, 2027. Form I-864 also has a new edition, dated 08/24/26. Check each form's page for the current address and edition before you mail anything; the family-based lockbox for each state is in [new USCIS mailing addresses](/blog/uscis-new-filing-addresses-december-2026). Fees are on USCIS's [fee schedule](https://www.uscis.gov/g-1055).",
      ],
    },
  ],
  faq: [
    {
      q: "How long does a marriage green card take in 2026?",
      a: "It depends on the office. In USCIS data checked December 19, 2026, the I-130 for a U.S. citizen's spouse took 27.5 months at field offices and family-based I-485s took 10 to 35.5 months depending on the field office, for 80% of cases.",
    },
    {
      q: "Can I file the I-130 and I-485 together?",
      a: "Yes, if you're the spouse of a U.S. citizen and you're in the United States after being inspected and admitted or paroled. USCIS says a visa is always available for immediate relatives.",
    },
    {
      q: "Can I work while my marriage green card is pending?",
      a: "With a pending I-485 you may apply for a work permit using Form I-765. You can work once it's approved.",
    },
    {
      q: "Why is my green card only valid for 2 years?",
      a: "Because you were married less than 2 years on the day you became a permanent resident. You remove the conditions with Form I-751, filed in the 90 days before the card expires.",
    },
    {
      q: "Do we have to attend an interview?",
      a: "USCIS reviews each adjustment case to decide whether an interview is necessary. If it schedules one, you get a notice with the date, time and location.",
    },
    {
      q: "What if my spouse is abroad?",
      a: "After USCIS approves the I-130, the case goes to the National Visa Center and then to a U.S. embassy or consulate for an immigrant visa interview.",
    },
  ],
  sources: [
    STATUS_SRC.immediateRelatives,
    STATUS_SRC.i130,
    STATUS_SRC.i485,
    STATUS_SRC.i864,
    STATUS_SRC.removeConditionsMarriage,
    STATUS_SRC.consular,
    STATUS_SRC.times,
    STATUS_SRC.fees,
  ],
  fill: "i-765",
  links: [
    { href: "/blog/uscis-new-filing-addresses-december-2026", label: "New USCIS mailing addresses from December 1, 2026" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/blog/i-130-case-status", label: "I-130 case status: check a family petition" },
    { href: "/blog/i-751-status-check", label: "I-751 status: removing conditions" },
  ],
};
