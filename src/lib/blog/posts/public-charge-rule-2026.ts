/**
 * Facts read 2026-12-04:
 * - Federal Register, "Public Charge Ground of Inadmissibility" final rule, 91 FR 45324 (July 20,
 *   2026): rescinds the 2022 rule; effective September 18, 2026; applies to adjustment applications
 *   postmarked or electronically submitted on or after that date; benefits received before that date
 *   are considered consistently with the 2022 rule; exemptions are statutory and stay listed on the
 *   USCIS website, Policy Manual and Form I-485; more evidence is requested by RFE or NOID.
 * - USCIS Policy Manual Vol. 8, Part G (policy alert August 18, 2026, effective September 18, 2026):
 *   Ch. 2 (means-tested benefit test and examples; Social Security, Medicare and unemployment insurance
 *   are not means-tested; receipt only when the applicant is the beneficiary; relatives' benefits not
 *   attributed, but a household member's benefit based on the applicant's low income counts under the
 *   financial factor; household members), Ch. 3 (who is subject and the exempt list), Ch. 4 (totality
 *   of the circumstances; no bright line; only a missing sufficient I-864 when required decides alone;
 *   "likely" = more likely than not), Ch. 7 (before September 18, 2026 only cash assistance for income
 *   maintenance and long-term institutionalization count; from that date any means-tested benefit,
 *   applications and approvals too; amount, duration, recency and disenrollment evidence weigh;
 *   receipt alone is not enough).
 * - USCIS alert of August 19, 2026 and the Form I-485 page (updated 12/01/2026): edition 09/18/26 only
 *   for filings on or after September 18, 2026; 01/20/25 edition rejected from that date; no grace period.
 * Demand: no Keyword Planner check yet; the top results are law-firm summaries, several out of date.
 */
import cover from "@/assets/blog/public-charge-rule-2026.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const SRC = {
  rule: {
    label: "Federal Register: Public Charge Ground of Inadmissibility, final rule (91 FR 45324, July 20, 2026)",
    href: "https://www.federalregister.gov/documents/2026/07/20/2026-14539/public-charge-ground-of-inadmissibility",
  },
  manual: {
    label: "USCIS Policy Manual: Volume 8, Part G, Public Charge Ground of Inadmissibility",
    href: "https://www.uscis.gov/policy-manual/volume-8-part-g",
  },
  concepts: { label: "USCIS Policy Manual: Volume 8, Part G, Chapter 2, Key Concepts", href: "https://www.uscis.gov/policy-manual/volume-8-part-g-chapter-2" },
  applicability: {
    label: "USCIS Policy Manual: Volume 8, Part G, Chapter 3, Applicability",
    href: "https://www.uscis.gov/policy-manual/volume-8-part-g-chapter-3",
  },
  benefits: {
    label: "USCIS Policy Manual: Volume 8, Part G, Chapter 7, Means-Tested Public Benefits",
    href: "https://www.uscis.gov/policy-manual/volume-8-part-g-chapter-7",
  },
  edition: {
    label: "USCIS: New edition of Form I-485; older editions rejected from September 18, 2026",
    href: "https://www.uscis.gov/newsroom/alerts/uscis-to-publish-new-edition-of-form-i-485-older-editions-will-be-rejected-starting-sept-18",
  },
};

export const publicChargeRule2026: BlogPost = {
  slug: "public-charge-rule-2026",
  title: "The 2026 public charge rule: what changed for green card applicants",
  seoTitle: "Public Charge Rule 2026: What Changed on Sept 18",
  description:
    "The public charge rule that took effect September 18, 2026: which benefits now count, who is exempt, the new I-485 edition and how USCIS weighs your finances.",
  topic: "Green card",
  published: "2026-12-04",
  author: "karthik",
  updated: "2026-12-04",
  cover: {
    src: cover,
    alt: "A couple at a kitchen table reads through financial papers and forms together, with a laptop showing a chart, a calculator and a small plant",
  },
  answer:
    "For green card applications filed on or after September 18, 2026, USCIS can count any means-tested public benefit you receive from that date, such as food assistance, housing help or government-funded health coverage, not just cash assistance. There's no checklist anymore: an officer weighs your age, health, family, finances, education and skills, and the affidavit of support, and decides whether you're more likely than not to depend on benefits. Applications filed before September 18, 2026 aren't covered by the new rule.",
  takeaways: [
    "The date that matters is when you **filed** the I-485, not when USCIS decides it.",
    "Benefits you received **before** September 18, 2026 count only if they were cash assistance or long-term institutional care.",
    "From September 18, 2026, applying for or being approved for a means-tested benefit can count too, not only receiving it.",
    "Social Security, Medicare and unemployment insurance are earned benefits and don't count.",
    "Refugees, asylees, TPS holders, U and T visa holders, VAWA self-petitioners and special immigrant juveniles are exempt.",
    "Only the **09/18/26** edition of Form I-485 is accepted now. Older editions are rejected.",
  ],
  sections: [
    {
      id: "what-changed",
      heading: "What changed on September 18, 2026",
      blocks: [
        "On July 20, 2026, the Department of Homeland Security published a final rule that removed the 2022 public charge regulations. It took effect on September 18, 2026. The law itself didn't change: a green card applicant who is likely at any time to become a public charge can be found inadmissible. What changed is how much room officers have to decide that.",
        {
          kind: "table",
          caption: "Public charge under the 2022 rule and under the 2026 rule",
          head: ["", "2022 rule (I-485 filed before Sept. 18, 2026)", "2026 rule (I-485 filed on or after Sept. 18, 2026)"],
          rows: [
            ["Benefits that count", "Cash assistance for income maintenance and long-term institutional care only", "Any means-tested public benefit received from September 18, 2026, plus the two above from earlier"],
            ["Applying for a benefit", "Not counted", "Applying, or being approved, on or after September 18, 2026 can be considered"],
            ["How the officer decides", "Set factors and definitions in the regulations", "The officer's judgment on the totality of your circumstances"],
            ["Form I-485 edition", "01/20/25", "09/18/26 only"],
          ],
          note: "Sources: the final rule (91 FR 45324) and USCIS Policy Manual, Volume 8, Part G.",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Filed before September 18, 2026?",
          text: "The rule applies to adjustment applications postmarked or filed online on or after September 18, 2026. If your I-485 went in earlier, the new rule doesn't apply to it, even if USCIS decides it later.",
        },
      ],
    },
    {
      id: "what-counts",
      heading: "Which benefits count now",
      blocks: [
        "USCIS doesn't publish a fixed list. Its Policy Manual tells officers that a benefit is generally **means-tested** if you qualify because your income or assets are below a limit, and **public** if a government agency or government money pays for it.",
        {
          kind: "table",
          caption: "How USCIS sorts benefits (Policy Manual, Vol. 8, Part G, Ch. 2)",
          head: ["Could count (examples USCIS gives)", "Doesn't count"],
          rows: [
            ["Cash assistance", "Social Security"],
            ["Public or assisted housing", "Medicare"],
            ["Food assistance", "Unemployment insurance"],
            ["Government-funded health coverage", "Benefits received only by your relatives, including your children"],
            ["Financial aid for college or other postsecondary education", "Benefits you applied for only on someone else's behalf"],
          ],
        },
        "A few details matter:",
        [
          "**Timing.** Only cash assistance and long-term institutional care count from before September 18, 2026. Any means-tested benefit counts from that date on.",
          "**Applications count too.** Applying for, or being approved for, a means-tested benefit on or after September 18, 2026 can be considered, even if you never received it. Evidence that you withdrew or disenrolled is considered as well.",
          "**Your family's benefits.** Benefits your children or other relatives receive aren't counted as yours. But if they qualify because your own income is under the limit, the officer can take that into account when looking at your finances.",
          "**No automatic denial.** USCIS says receiving a benefit isn't enough, on its own, to find someone a public charge. Officers look at how much, for how long and how recently, and why.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "Receiving benefits now? Talk to a lawyer before you change anything",
          text: "Whether to keep, stop or apply for a benefit depends on your whole situation, and stopping some benefits can hurt your family. A licensed immigration attorney or accredited representative can look at your case. [Find immigration lawyers near you](/lawyers).",
        },
      ],
    },
    {
      id: "how-decided",
      heading: "How the officer decides",
      blocks: [
        "There's no score or bright line. The officer must consider five factors from the law, may consider your affidavit of support, and can consider anything else in your file that's relevant, including statements you make at an interview.",
        {
          kind: "table",
          caption: "What the officer looks at",
          head: ["Factor", "What USCIS looks for"],
          rows: [
            ["Age", "How your age affects your ability to work, and your retirement plans and savings if you're near or past retirement"],
            ["Health", "Mainly your I-693 medical exam. Officers don't diagnose; they rely on the civil surgeon's report"],
            ["Family status", "Your household: spouse, parents, unmarried siblings under 21 and children you live with, plus anyone you claim as a tax dependent or who claims you"],
            ["Assets, resources and financial status", "Your household's income, assets and debts"],
            ["Education and skills", "Degrees, licenses, certificates, work experience, trade skills and English ability"],
            ["Affidavit of support (I-864)", "Where one is required, a missing or insufficient I-864 is the one thing that can decide the case by itself"],
            ["Means-tested benefits", "Any you applied for, were approved for or received, within the dates above"],
          ],
        },
        "USCIS reads \"likely\" as **more likely than not**. If the officer needs more, you'll get a request for evidence or a notice of intent to deny before a decision. Answer it by the deadline: see [what an RFE is](/answers/what-is-a-request-for-evidence).",
      ],
    },
    {
      id: "who",
      heading: "Who it applies to, and who is exempt",
      blocks: [
        "The public charge test applies to most people adjusting status, including:",
        [
          "Family-based applicants: spouses, children and parents of U.S. citizens, the family preference categories and fiancé(e)s. See our [marriage green card guide](/blog/marriage-green-card).",
          "Employment-based applicants in every preference category, including EB-1 and EB-2. See [I-485 status check](/blog/i-485-status-check).",
          "Diversity visa winners and several special immigrant groups, such as religious workers.",
        ],
        "It does **not** apply to, among others:",
        [
          "Refugees and asylees.",
          "Applicants for Temporary Protected Status (TPS).",
          "T visa (trafficking) and U visa (crime victim) holders, and VAWA self-petitioners.",
          "Special immigrant juveniles and registry applicants.",
          "Cuban Adjustment Act and certain Haitian, Nicaraguan and Central American adjustment applicants, and Afghan and Iraqi nationals who worked for the U.S. government.",
        ],
        "The full list is in the [Policy Manual, Volume 8, Part G, Chapter 3](https://www.uscis.gov/policy-manual/volume-8-part-g-chapter-3). DHS kept these exemptions because they come from the law, not from the 2022 rule.",
      ],
    },
    {
      id: "filing",
      heading: "Filing an I-485 now",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Use the 09/18/26 edition",
              text: "USCIS rejects the 01/20/25 edition for anything postmarked or filed online on or after September 18, 2026, with no grace period. The edition date is at the bottom of every page. Get the form from the [Form I-485 page](https://www.uscis.gov/i-485).",
            },
            {
              title: "Answer the financial questions fully",
              text: "The new edition asks about your household, income, assets, debts, education, skills and benefits. Gaps are what lead to RFEs.",
            },
            {
              title: "Include a strong I-864 if you need one",
              text: "Most family-based applicants need an affidavit of support from the sponsor. Check the 2026 income table in our [I-864 guide](/blog/i-864-affidavit-of-support).",
            },
            {
              title: "Send the medical exam with it",
              text: "The I-693 must go in with the I-485, and USCIS uses it for the health factor. See [I-693 medical exam](/blog/i-693-medical-exam).",
            },
            {
              title: "Keep proof of anything you stopped",
              text: "If you withdrew a benefit application or disenrolled, keep the letter or confirmation. Officers consider that evidence.",
            },
          ],
        },
        "After you file, the usual steps are biometrics, sometimes an interview, then a decision. [Save your receipt number with us](/sign-up) and we check it with USCIS about once a day, so an RFE or interview notice doesn't sit unnoticed in the mail.",
      ],
    },
  ],
  faq: [
    {
      q: "When did the new public charge rule take effect?",
      a: "On September 18, 2026. It applies to green card (I-485) applications postmarked or filed online on or after that date.",
    },
    {
      q: "Does the 2026 public charge rule apply to my pending I-485?",
      a: "Not if you filed it before September 18, 2026. The rule applies by filing date, so earlier applications are judged under the rules that applied when they were filed.",
    },
    {
      q: "Does Medicaid or SNAP count against me now?",
      a: "Government-funded health coverage and food assistance are examples USCIS gives of benefits that could count, if you received them on or after September 18, 2026. They're weighed with everything else, and receiving them doesn't by itself make you a public charge. Benefits your children receive aren't counted as yours.",
    },
    {
      q: "Do Social Security or unemployment benefits count?",
      a: "No. USCIS treats Social Security, Medicare and unemployment insurance as earned benefits, not means-tested ones.",
    },
    {
      q: "Is Form I-944 back?",
      a: "No. The financial questions are on the 09/18/26 edition of Form I-485 itself. Form I-944 isn't used.",
    },
  ],
  sources: [SRC.rule, SRC.manual, SRC.concepts, SRC.applicability, SRC.benefits, SRC.edition, STATUS_SRC.i485],
  links: [
    { href: "/forms/i-485", label: "Form I-485: green card from inside the U.S." },
    { href: "/blog/i-864-affidavit-of-support", label: "I-864 affidavit of support: 2026 income requirement" },
    { href: "/blog/green-card-interview-questions", label: "Green card interview questions" },
    { href: "/processing-times/i-485", label: "I-485 processing times" },
  ],
};
