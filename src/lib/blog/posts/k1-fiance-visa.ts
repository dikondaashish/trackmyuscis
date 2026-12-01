/**
 * Facts read 2026-12-01: USCIS "Visas for fiancé(e)s of U.S. citizens" (who qualifies; the 90-day
 * rule; the in-person meeting within 2 years and its waivers; the five steps across USCIS, the State
 * Department and CBP; the visa valid up to 6 months for one entry; K-2 children; work permits; what
 * happens if you don't marry in 90 days; the 2-year conditional card) and the Form I-129F page
 * (edition 01/20/25; the fee isn't on the page).
 * Our saved processing-time data doesn't include Form I-129F, so the post links to USCIS's tool
 * instead of quoting a number. Add the form to the monthly snapshot before quoting one.
 * Demand: "k1 visa" 10K–100K a month; "k1 visa processing time" and "k1 visa cost" 1K–10K.
 */
import cover from "@/assets/blog/k1-fiance-visa.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const k1FianceVisa: BlogPost = {
  slug: "k1-fiance-visa",
  title: "K-1 fiancé visa: the process, the 90-day rule and what comes after the wedding",
  seoTitle: "K-1 Fiancé Visa: Process, 90-Day Rule and Timeline",
  description:
    "How the K-1 fiancé visa works: who qualifies, the five steps from Form I-129F to the green card, the 90-day rule, work permits, and how to check the status.",
  topic: "Green card",
  published: "2026-12-01",
  author: "surya",
  updated: "2026-12-01",
  cover: {
    src: cover,
    alt: "A couple embrace in an airport arrivals hall, she pulling a suitcase and he holding a small bunch of flowers, with a plane outside the windows",
  },
  answer:
    "A K-1 visa lets the foreign fiancé(e) of a U.S. citizen come to the United States to get married. The U.S. citizen files Form I-129F with USCIS, the fiancé(e) then applies for the visa at a U.S. embassy or consulate, and the couple must marry within 90 days of arrival. After the wedding, the new spouse applies for a green card with Form I-485. Only U.S. citizens can use it, and the couple must generally have met in person in the 2 years before filing.",
  takeaways: [
    "Only a **U.S. citizen** can file for a fiancé(e). Permanent residents can't.",
    "You must have met in person at least once in the 2 years before filing, unless you get a waiver.",
    "The visa is valid for up to 6 months, for a single entry.",
    "You have **90 days** from arrival to marry. K-1 status can't be extended.",
    "After the wedding the spouse files Form I-485. Married less than 2 years at approval means a 2-year conditional card.",
  ],
  sections: [
    {
      id: "who-qualifies",
      heading: "Who qualifies",
      blocks: [
        "USCIS lists four requirements:",
        [
          "The petitioner is a U.S. citizen.",
          "You both intend to marry each other within 90 days of the fiancé(e)'s admission on the K-1 visa.",
          "You're both legally free to marry: any earlier marriages have ended by divorce, death or annulment.",
          "You met each other in person at least once within the 2 years before the petition is filed.",
        ],
        "USCIS can waive the in-person meeting if it would violate strict and long-established customs of the fiancé(e)'s culture, or cause extreme hardship to the U.S. citizen.",
        {
          kind: "callout",
          tone: "info",
          title: "Already married, or marrying abroad?",
          text: "Then the K-1 isn't for you. USCIS says a fiancé(e) visa isn't available if you've already married, plan to marry outside the United States, or the fiancé(e) already lives legally in the U.S. The route is a spouse petition instead. See [marriage green card](/blog/marriage-green-card).",
        },
      ],
    },
    {
      id: "steps",
      heading: "The five steps",
      blocks: [
        "Three agencies are involved: USCIS, the State Department and Customs and Border Protection (CBP). Background and security checks can happen at each stage, on both of you.",
        {
          kind: "steps",
          items: [
            {
              title: "Petition: Form I-129F with USCIS",
              text: "The U.S. citizen files Form I-129F. USCIS reviews it, may ask for more evidence, and approves or denies it. An approved petition is sent to the State Department's National Visa Center.",
            },
            {
              title: "Visa application at the embassy or consulate",
              text: "The National Visa Center forwards the petition to the U.S. embassy or consulate where the fiancé(e) lives. The fiancé(e) applies for the visa and attends an interview. If granted, the K-1 visa is valid for up to 6 months for a single entry.",
            },
            {
              title: "Arrival and inspection by CBP",
              text: "The fiancé(e) travels while the visa is valid. USCIS notes that a visa doesn't guarantee admission; a CBP officer at the port of entry decides.",
            },
            {
              title: "Marriage within 90 days",
              text: "Once admitted, you have 90 days to marry each other.",
            },
            {
              title: "Green card: Form I-485 with USCIS",
              text: "The new spouse applies to adjust status. USCIS says the couple will usually be required to appear for an interview. See [I-485 status](/blog/i-485-status-check).",
            },
          ],
        },
      ],
    },
    {
      id: "check-status",
      heading: "How to check the status",
      blocks: [
        "While the petition is with USCIS, the U.S. citizen follows it with the I-129F receipt number.",
        checkSteps("I-129F", "the petitioner"),
        "After approval the case leaves USCIS. The embassy or consulate tells you when the visa interview is scheduled, so the next news comes from there, not from USCIS.",
      ],
    },
    {
      id: "timeline",
      heading: "How long it takes",
      blocks: [
        "USCIS says each case is different, the length of the process varies, and it handles fiancé(e) petitions in the order it receives them. It publishes a current time for Form I-129F in its [processing times tool](https://egov.uscis.gov/processing-times/): choose Form I-129F and your service center.",
        "That number covers only step 1. The embassy interview, travel, the wedding and the green card application come after it. The green card stage has its own posted times: family-based I-485s ranged from 9.5 to 38.5 months depending on the field office when we checked on November 24, 2026. See the [I-485 processing time page](/processing-times/i-485).",
      ],
    },
    {
      id: "ninety-days",
      heading: "The 90-day rule",
      blocks: [
        {
          kind: "table",
          caption: "What happens in the 90 days after arrival",
          head: ["Situation", "What USCIS says"],
          rows: [
            ["You marry within 90 days", "The spouse may apply for a green card with Form I-485"],
            ["You don't marry within 90 days", "K-1 status expires automatically and can't be extended. The fiancé(e) generally must leave the United States"],
            ["They stay without marrying", "They're in violation of immigration law, which can lead to removal and affect future immigration benefits"],
            ["You marry after the 90 days", "The U.S. citizen may file Form I-130 for the spouse instead"],
            ["Applying on another basis", "Generally not possible. A K-1 fiancé(e) may not apply for a green card on any basis other than marriage to the petitioner"],
          ],
          note: "Source: USCIS, [Visas for fiancé(e)s of U.S. citizens](https://www.uscis.gov/family/family-of-us-citizens/visas-for-fiancees-of-us-citizens).",
        },
      ],
    },
    {
      id: "work",
      heading: "Working after arrival",
      blocks: [
        [
          "**Right after arrival.** The fiancé(e) may apply for a work permit with Form I-765, but USCIS says that authorization is valid only for the 90 days after entry.",
          "**With the green card application.** Filing Form I-765 together with Form I-485 gives work authorization valid for one year, which can be extended in one-year steps.",
        ],
        "The first option lasts only 90 days, so the work permit filed with the I-485 is the one that carries you through the wait. See [how to check your EAD status](/blog/ead-status-check).",
      ],
    },
    {
      id: "children",
      heading: "Children of the fiancé(e)",
      blocks: [
        "An unmarried child under 21 may come on a K-2 visa. USCIS says:",
        [
          "You must name the children on Form I-129F.",
          "They can travel with the fiancé(e) or later, but not before.",
          "They must stay unmarried and under 21 to be admitted as K-2.",
          "After you marry within the 90 days, they can apply for green cards with their own Form I-485, at the same time as the parent or after.",
        ],
      ],
    },
    {
      id: "after",
      heading: "After the green card",
      blocks: [
        "If you've been married less than two years when the I-485 is approved, USCIS grants conditional permanent residence and a green card valid for 2 years. The spouse then files Form I-751 in the 90 days before it expires. See [I-751 status](/blog/i-751-status-check).",
        "The fees for Form I-129F and Form I-485 are on USCIS's [fee schedule](https://www.uscis.gov/g-1055). The visa application fee is paid to the State Department.",
      ],
    },
  ],
  faq: [
    {
      q: "Who can apply for a K-1 fiancé visa?",
      a: "A U.S. citizen files for a foreign fiancé(e). You must both be free to marry, intend to marry within 90 days of arrival, and have met in person at least once in the 2 years before filing, unless USCIS waives that.",
    },
    {
      q: "How long does a K-1 visa take?",
      a: "USCIS says the length varies and it processes petitions in the order received. Its processing times tool shows the current time for Form I-129F. The embassy interview and the green card application come after that.",
    },
    {
      q: "What happens if we don't marry within 90 days?",
      a: "K-1 status expires automatically after 90 days and can't be extended. USCIS says the fiancé(e) generally must leave the United States.",
    },
    {
      q: "Can a K-1 fiancé(e) work in the U.S.?",
      a: "They can apply for a work permit after arriving, but it's valid only for the 90 days after entry. A work permit filed with the green card application is valid for one year.",
    },
    {
      q: "Can a green card holder file for a fiancé(e)?",
      a: "No. USCIS lists being a U.S. citizen as a requirement for the fiancé(e) petition.",
    },
    {
      q: "How long is a K-1 visa valid?",
      a: "Up to 6 months, for a single entry. The 90 days to marry start when the fiancé(e) is admitted to the United States.",
    },
  ],
  sources: [STATUS_SRC.fiance, STATUS_SRC.i129f, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/blog/marriage-green-card", label: "Marriage green card: steps, forms and timeline" },
    { href: "/blog/i-485-status-check", label: "I-485 status: check your green card application" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/blog/i-751-status-check", label: "I-751 status: removing conditions" },
  ],
};
