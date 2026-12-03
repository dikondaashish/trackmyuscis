/**
 * Facts read 2026-12-03 on uscis.gov:
 * - Form I-864P page (updated 02/27/2026): poverty guidelines effective March 1, 2026, tables for the
 *   48 contiguous states (with D.C., Puerto Rico, the U.S. Virgin Islands, Guam and the Northern
 *   Mariana Islands), Alaska and Hawaii, at 100% (active-duty sponsor of a spouse or child) and 125%.
 *   The page also carries an unlabeled first table with 2023 amounts ($19,720 for two); it is NOT used
 *   here. The contiguous-state amounts match HHS's 2026 poverty guidelines (aspe.hhs.gov, checked the
 *   same day: $21,640 for a household of two).
 * - Form I-864 page (updated 12/01/2026): filing location changed December 1, 2026, prior locations
 *   accepted for forms postmarked on or before January 4, 2027; edition 08/24/26 only from October 1,
 *   2026; the new edition's privacy release lets USCIS ask consumer reporting agencies for
 *   information, and a credit freeze can delay the case; the reminder that the affidavit is a legally
 *   binding contract; the required-evidence checklist.
 * - Form I-864 instructions (08/24/26): who must sign, household size, income of household members
 *   and the intending immigrant, assets (5x the shortfall; 3x for a U.S. citizen's spouse or child 18
 *   or older), joint sponsors (no more than two), when the obligation ends (citizenship, 40 quarters,
 *   death, loss of permanent residence; divorce does not end it), exemptions (40 quarters; children
 *   who acquire citizenship under INA 320).
 * - Form I-864EZ page and instructions (08/24/26): who may use it.
 * - Form I-864A page: same new edition and credit-report release.
 * - Fee schedule G-1055 (edition 11/30/26): I-864, I-864A and I-864EZ are $0 at USCIS.
 * The State Department fee for affidavits reviewed by NVC is not quoted (travel.state.gov can't be
 * read automatically); the post links to it.
 * Demand (Keyword Planner, US, monthly): i864, i 864, i864p, i 864p 10K–100K each; affidavit of
 * support, i 864a, i 864ez, i 864 instructions 1K–10K.
 */
import cover from "@/assets/blog/i-864-affidavit-of-support.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const SRC = {
  i864: { label: "USCIS: Form I-864, Affidavit of Support Under Section 213A of the INA", href: "https://www.uscis.gov/i-864" },
  i864p: { label: "USCIS: Form I-864P, HHS Poverty Guidelines for Affidavit of Support", href: "https://www.uscis.gov/i-864p" },
  instructions: {
    label: "USCIS: Instructions for Form I-864 (edition 08/24/26)",
    href: "https://www.uscis.gov/sites/default/files/document/forms/i-864instr.pdf",
  },
  i864ez: { label: "USCIS: Form I-864EZ", href: "https://www.uscis.gov/i-864ez" },
  i864a: { label: "USCIS: Form I-864A, Contract Between Sponsor and Household Member", href: "https://www.uscis.gov/i-864a" },
  hhs: { label: "HHS: 2026 poverty guidelines", href: "https://aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines" },
  dosFees: { label: "U.S. Department of State: Fees for visa services", href: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/fees/fees-visa-services.html" },
};

export const i864AffidavitOfSupport: BlogPost = {
  slug: "i-864-affidavit-of-support",
  title: "I-864 affidavit of support: the 2026 income requirement, with examples",
  seoTitle: "I-864 Income Requirements 2026 (I-864P Table)",
  description:
    "How much a sponsor must earn for Form I-864 in 2026: the I-864P table by household size, worked examples, using assets or a joint sponsor, and the new credit check.",
  topic: "Green card",
  published: "2026-12-03",
  author: "kiran",
  updated: "2026-12-03",
  cover: {
    src: cover,
    alt: "A couple at a kitchen table go over household finances together, with a laptop showing a bar chart, tax papers, pay stubs and a calculator",
  },
  answer:
    "In 2026 a sponsor generally needs a household income of at least 125% of the federal poverty guidelines: $27,050 for a household of two in the 48 contiguous states, plus $7,100 for each extra person. Those figures took effect March 1, 2026. If your income falls short, you can add a household member's income, use assets worth three or five times the shortfall, or bring in a joint sponsor.",
  takeaways: [
    "**Household of two: $27,050. Four: $41,250.** Alaska and Hawaii have higher amounts.",
    "Active-duty members of the armed forces sponsoring a spouse or child need only 100%: $21,640 for two.",
    "Household size counts you, your spouse, children under 21, tax dependents, everyone you're sponsoring now and anyone you still support under an earlier I-864.",
    "Since October 1, 2026 USCIS only accepts the 08/24/26 edition, which lets it check your credit report. Lift any credit freeze if asked.",
    "The promise lasts until the immigrant becomes a citizen or has 40 quarters of U.S. work. Divorce doesn't end it.",
  ],
  sections: [
    {
      id: "income-table",
      heading: "The 2026 income requirement by household size",
      blocks: [
        "Find your household size in the first column. The 125% column is the minimum for almost every sponsor.",
        {
          kind: "table",
          caption: "Form I-864P: 48 contiguous states, D.C., Puerto Rico, U.S. Virgin Islands, Guam and Northern Mariana Islands (from March 1, 2026)",
          head: ["Household size", "125%: most sponsors", "100%: active-duty sponsor of a spouse or child"],
          rows: [
            ["2", "$27,050", "$21,640"],
            ["3", "$34,150", "$27,320"],
            ["4", "$41,250", "$33,000"],
            ["5", "$48,350", "$38,680"],
            ["6", "$55,450", "$44,360"],
            ["7", "$62,550", "$50,040"],
            ["8", "$69,650", "$55,720"],
            ["Each extra person", "+$7,100", "+$5,680"],
          ],
          note: "Source: [USCIS Form I-864P](https://www.uscis.gov/i-864p). The amounts match the Department of Health and Human Services' 2026 poverty guidelines.",
        },
        {
          kind: "table",
          caption: "Alaska and Hawaii, 125% (most sponsors)",
          head: ["Household size", "Alaska", "Hawaii"],
          rows: [
            ["2", "$33,813", "$31,113"],
            ["3", "$42,688", "$39,275"],
            ["4", "$51,563", "$47,438"],
            ["5", "$60,438", "$55,600"],
            ["6", "$69,313", "$63,763"],
            ["Each extra person", "+$8,875", "+$8,163"],
          ],
          note: "Households of 7 and 8, and the 100% amounts, are on the [I-864P page](https://www.uscis.gov/i-864p).",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Which year's table applies?",
          text: "USCIS updates the I-864P table once a year. These amounts took effect March 1, 2026. Use the table in effect when the affidavit is filed, and check the I-864P page again before you sign.",
        },
      ],
    },
    {
      id: "household-size",
      heading: "How to count your household size",
      blocks: [
        "Most mistakes on Form I-864 start here. Count these people, wherever they live:",
        [
          "**You**, the sponsor.",
          "**Your spouse.**",
          "**Your children under 21.**",
          "**Anyone else you claimed as a dependent** on your most recent federal tax return.",
          "**Everyone you're sponsoring on this affidavit**, including a spouse or children immigrating with the main applicant.",
          "**Anyone you sponsored before** with Form I-864 or I-864EZ whom you still have to support.",
        ],
        "You can also add parents, siblings or adult children who live with you, but only if you need their income and they sign Form I-864A.",
        {
          kind: "table",
          caption: "Worked examples (48 contiguous states, 125%)",
          head: ["Situation", "Household size", "Income needed"],
          rows: [
            ["U.S. citizen sponsoring a spouse, no children", "2", "$27,050"],
            ["U.S. citizen with a spouse and one child, sponsoring a parent", "4", "$41,250"],
            ["Permanent resident sponsoring a spouse and two children who immigrate too", "4", "$41,250"],
            ["Same, plus one person still supported under an earlier I-864", "5", "$48,350"],
          ],
        },
      ],
    },
    {
      id: "not-enough",
      heading: "If your income isn't enough",
      blocks: [
        "Your income alone doesn't have to meet the line. The instructions allow any mix of these:",
        {
          kind: "steps",
          items: [
            {
              title: "Add a household member's income",
              text: "A spouse or a relative who lives with you, or a dependent on your tax return, can add their income by signing Form I-864A. They must be 18 or older and become jointly responsible with you.",
            },
            {
              title: "Count the immigrant's own income",
              text: "It counts if it will continue from the same source after they get their green card. A spouse's income counts wherever they live now. Any other relative must already live with you.",
            },
            {
              title: "Use assets",
              text: "Assets must be worth at least five times the shortfall, or three times if you're a U.S. citizen sponsoring your spouse or a child 18 or older. They must be convertible to cash within a year. A car counts only if you own another working car you didn't list.",
            },
            {
              title: "Add a joint sponsor",
              text: "Any U.S. citizen, permanent resident or U.S. national, 18 or older and living in the U.S., can be a joint sponsor. They don't have to be related to you. They must meet the requirement for their own household on their own, without adding your income. You can have no more than two.",
            },
          ],
        },
        {
          kind: "table",
          caption: "How much in assets? Example: household of two, income $20,000",
          head: ["Sponsor", "Shortfall", "Assets needed"],
          rows: [
            ["U.S. citizen sponsoring a spouse (3 times)", "$27,050 − $20,000 = $7,050", "$21,150"],
            ["U.S. citizen sponsoring a parent (5 times)", "$7,050", "$35,250"],
          ],
          note: "Assets of a household member who signs Form I-864A and the immigrant's own assets can be added together.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The petitioner always signs",
          text: "Even when a joint sponsor covers the income, the person who filed the petition must still complete and sign their own Form I-864.",
        },
      ],
    },
    {
      id: "credit-check",
      heading: "New in 2026: the credit report check",
      blocks: [
        "USCIS published a new edition of Form I-864, I-864A and I-864EZ on August 31, 2026. Since October 1, 2026 it only accepts the **08/24/26 edition**. An I-485 filed with an older edition isn't rejected, but USCIS treats the affidavit as missing evidence, which usually means a request for evidence and a longer wait.",
        "The new edition includes a privacy release that lets USCIS request information about the sponsor from consumer reporting agencies. If you have a credit or security freeze, USCIS may not be able to get what it needs. Lift the freeze promptly if USCIS asks, or the case can be delayed.",
        {
          kind: "callout",
          tone: "info",
          title: "New mailing address since December 1, 2026",
          text: "If you mail Form I-864 to USCIS on its own, check the current lockbox address on the [I-864 page](https://www.uscis.gov/i-864). USCIS accepts forms sent to the old addresses if they're postmarked on or before January 4, 2027. If it goes with an I-485, follow the I-485 filing address.",
        },
      ],
    },
    {
      id: "which-form",
      heading: "I-864, I-864EZ or I-864A?",
      blocks: [
        {
          kind: "table",
          caption: "The three forms (all free to file with USCIS)",
          head: ["Form", "Who uses it"],
          rows: [
            ["I-864", "Every sponsor who can't use the short form, including all joint sponsors and anyone using assets or a household member's income"],
            ["I-864EZ", "The petitioner, when the relative is the only person on the petition and the income is all salary or pension shown on W-2s"],
            ["I-864A", "A household member who adds their income or assets, and becomes jointly responsible"],
          ],
          note: "USCIS charges no fee for these forms. For an immigrant visa case at the National Visa Center, the State Department charges its own fee: see its [fees page](https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/fees/fees-visa-services.html).",
        },
        "Send a copy of your most recent federal tax return with every W-2 and 1099, or an explanation of why you didn't have to file. The checklist on the I-864 page also allows the last three years of returns, six months of pay stubs and a letter from your employer if they help you qualify.",
      ],
    },
    {
      id: "obligation",
      heading: "What you're promising, and when it ends",
      blocks: [
        "Form I-864 is a legally binding contract with the U.S. government. If the person you sponsor receives federal means-tested benefits such as SNAP (food stamps), Medicaid, SSI, TANF or CHIP, the agency can ask you to repay them and can sue you if you don't.",
        "The obligation ends when the sponsored immigrant:",
        [
          "becomes a U.S. citizen,",
          "has 40 qualifying quarters of work in the U.S. (about 10 years; a spouse's or parent's work can count toward this),",
          "stops being a permanent resident, or",
          "dies, or the sponsor dies.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "Divorce doesn't end it",
          text: "The instructions say plainly that divorce does not end the sponsorship obligation.",
        },
      ],
    },
    {
      id: "after-filing",
      heading: "After you file",
      blocks: [
        "For a green card filed from inside the U.S., the affidavit goes in with the Form I-485 and is reviewed as part of that case. If USCIS needs more about your income, it can send a request for evidence: answer it by the deadline on the notice. For a visa through a consulate, the National Visa Center reviews it before the interview is scheduled. See [NVC case status](/blog/nvc-case-status).",
        "The green card case itself is where the wait is: family-based I-485s took from 9.5 to 38.5 months at field offices in USCIS's November 2026 numbers. [Track the I-485 receipt number](/sign-up) to see each status change and how long cases like yours usually take.",
      ],
    },
  ],
  faq: [
    {
      q: "How much income do I need to sponsor my spouse in 2026?",
      a: "For a household of two in the 48 contiguous states, $27,050 a year (125% of the poverty guidelines). Add $7,100 for each extra person in your household. Active-duty service members need $21,640.",
    },
    {
      q: "Is there a fee for Form I-864?",
      a: "No. USCIS charges $0 for Forms I-864, I-864A and I-864EZ. Immigrant visa cases at the National Visa Center pay a separate State Department fee.",
    },
    {
      q: "Can someone who isn't related to me be a joint sponsor?",
      a: "Yes. A joint sponsor can be any U.S. citizen, permanent resident or U.S. national who is 18 or older, lives in the U.S. and meets the income requirement for their own household on their own.",
    },
    {
      q: "Do I count the person I'm sponsoring in my household size?",
      a: "Yes. Everyone you sponsor on the affidavit counts, even if they live abroad today.",
    },
    {
      q: "Does the I-864 obligation end after a divorce?",
      a: "No. It ends only when the immigrant becomes a citizen, has 40 quarters of U.S. work, stops being a permanent resident, or when either of you dies.",
    },
  ],
  sources: [SRC.i864p, SRC.i864, SRC.instructions, SRC.i864ez, SRC.i864a, SRC.hhs, STATUS_SRC.fees, STATUS_SRC.i485, SRC.dosFees],
  links: [
    { href: "/blog/marriage-green-card", label: "Marriage green card: steps, forms and timeline" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
    { href: "/forms/i-485", label: "Form I-485: green card from inside the U.S." },
    { href: "/processing-times/i-485", label: "I-485 processing times" },
  ],
};
