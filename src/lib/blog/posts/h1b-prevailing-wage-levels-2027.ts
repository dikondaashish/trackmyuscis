/**
 * Facts read 2026-12-11 (published that day):
 * - Federal Register 2026-25225, DOL ETA final rule "Improving Wage Protections for the Temporary and Permanent
 *   Employment of Certain Foreign Nationals in the United States", 91 FR 82032, RIN 1205-AC30 (govinfo PDF read
 *   with pdftotext, and the federalregister.gov JSON): effective February 9, 2027; adopts the March 27, 2026
 *   NPRM (91 FR 15454) without changes to the regulatory text; Level I 17th to 34th, Level II 34th to 52nd,
 *   Level III 50th to 70th, Level IV 67th to 88th percentile of OEWS (II and III computed under INA 212(p)(4));
 *   covers PERM (EB-2, EB-3), H-1B, H-1B1, E-3; Section I.D implementation (PWD requests filed with the NPC on or
 *   after the effective date; LCAs filed on or after it where OEWS is the source or the employer didn't get an
 *   NPC PWD before it; approved PWDs, PERMs and LCAs not reopened, supplemented, suspended, invalidated or
 *   revoked; redeterminations and Center Director Review keep the original filing date's methodology);
 *   Section IV.E: no multi-year phase-in, no beneficiary-based grandfathering, "declines to preserve the prior
 *   methodology for transfer-related filings", a new filing may be needed to continue an existing job;
 *   private surveys, collective bargaining wages and other federal wage determinations still allowed, survey
 *   wage not converted to a percentile; ACWIA employers keep their separate comparison population; the LCA
 *   attestation (highest of actual wage or prevailing wage); Benchmark Value $130,219 vs average prevailing wage
 *   $111,717 under the old method; annualized transfers up to $6.65 billion; the 2020 IFR (45th to 95th) was set
 *   aside for skipping notice and comment; commenters raised the interaction with DHS's wage-weighted selection.
 * - DOL newsroom, March 26, 2026 release on the proposed rule.
 * Not claimed: how USCIS will measure wage levels for the FY 2028 registration under the new levels (no USCIS
 * statement found on 2026-12-11); dollar wages for any occupation (they come from DOL's wage search by job and
 * area); whether the rule will be challenged in court.
 */
import cover from "@/assets/blog/h1b-prevailing-wage-levels-2027.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const h1bPrevailingWageLevels2027: BlogPost = {
  slug: "h1b-prevailing-wage-levels-2027",
  title: "New H-1B and PERM prevailing wage levels: what changes on February 9, 2027",
  seoTitle: "New H-1B Prevailing Wage Levels 2027: What Changes",
  description:
    "DOL's final rule raises all four H-1B and PERM wage levels from February 9, 2027. The new percentiles, who they apply to, and what happens to transfers and PERM.",
  topic: "Employment-based",
  published: "2026-12-11",
  author: "karthik",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "An engineer and an HR manager look at a wall screen where a set of four bars is followed by a taller set of four bars, with a pay sheet in her hand",
  },
  answer:
    "On December 11, 2026, the Department of Labor published a final rule that raises the four prevailing wage levels used for H-1B, H-1B1, E-3 and PERM green card cases. From February 9, 2027, Level I moves from about the 17th to the 34th percentile of local wages for the job, and Level IV from about the 67th to the 88th. It applies to wage requests and Labor Condition Applications filed on or after that date, including for H-1B transfers, and doesn't reopen approvals already issued.",
  takeaways: [
    "All four levels go up: **I to the 34th percentile, II to the 52nd, III to the 70th, IV to the 88th.**",
    "Start date: **February 9, 2027.** There's no phase-in.",
    "It covers H-1B, H-1B1, E-3 and PERM (EB-2 and EB-3) cases.",
    "Approved wage determinations, PERM certifications and LCAs **aren't reopened**. New filings after February 9 use the new levels, and DOL refused to exempt H-1B transfers.",
    "The employer still pays the higher of the prevailing wage and what it pays similar workers. Private wage surveys and union wages are still allowed.",
  ],
  sections: [
    {
      id: "what-changed",
      heading: "The new wage levels",
      blocks: [
        "A prevailing wage is the minimum pay DOL sets for a job in a specific area, at one of four levels based on experience and responsibility. It comes from the Bureau of Labor Statistics' wage survey (OEWS) for that occupation and area. The rule doesn't change the survey. It changes which point in each local pay range counts as each level.",
        {
          kind: "table",
          caption: "Prevailing wage levels as a percentile of local wages for the job",
          head: ["Level", "Until February 8, 2027", "From February 9, 2027"],
          rows: [
            ["Level I (entry)", "About 17th", "34th"],
            ["Level II (qualified)", "About 34th", "52nd"],
            ["Level III (experienced)", "About 50th", "70th"],
            ["Level IV (fully competent)", "About 67th", "88th"],
          ],
          note: "Source: DOL final rule, 91 FR 82032 (December 11, 2026). A percentile of 34 means 34% of workers in that job and area earn less. Levels II and III are calculated from Levels I and IV under a formula in the law.",
        },
        "DOL says it adopted the March 2026 proposal without changing the rule's text. To show the size of the change, it compared an average prevailing wage of $111,717 under the old method with $130,219, the average pay of U.S. workers in the jobs and areas where these applications are usually filed. It estimates employers will pay up to $6.65 billion a year more in wages.",
      ],
    },
    {
      id: "when",
      heading: "When it starts and what it applies to",
      blocks: [
        "The rule takes effect on February 9, 2027 and only looks forward. DOL lists what uses the new levels and what doesn't.",
        {
          kind: "table",
          caption: "Which filings use the new levels",
          head: ["Filing", "Which levels?"],
          rows: [
            ["Prevailing wage request filed with DOL on or after February 9, 2027", "New"],
            ["LCA filed on or after February 9, 2027 using the OEWS wage", "New"],
            ["LCA filed on or after February 9 without a DOL wage determination issued before that date", "New"],
            ["LCA, wage determination or PERM already approved", "Old. DOL won't reopen, supplement or revoke it"],
            ["Request for redetermination or Center Director review filed later", "Whatever applied to the original wage request, by the date it was filed"],
          ],
          note: "Source: DOL final rule, Section I.D (Implementation). An LCA is the Labor Condition Application an employer files with DOL before any H-1B, H-1B1 or E-3 petition.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "No phase-in and no grandfathering",
          text: "Commenters asked for 12 to 36 months to adjust, a delay for small businesses, and protection for people already in the green card process. DOL turned all of them down. It says someone in a long sponsorship may meet the new levels on a later filing even though they started under the old ones.",
        },
      ],
    },
    {
      id: "who",
      heading: "What it means for your case",
      blocks: [
        [
          "**H-1B lottery winners and new petitions.** The H-1B petition needs a certified LCA. If your employer files the LCA on or after February 9, 2027, it uses the new levels. See [the H-1B lottery](/blog/h1b-lottery).",
          "**H-1B transfers.** A new employer files a new LCA, so a transfer filed after February 9 uses the new levels. DOL says it considered the effect on workers who want to change jobs and still declined to keep the old method for transfers. The rule doesn't change H-1B portability itself. More in [H-1B transfer](/blog/h1b-transfer).",
          "**Extensions and amendments.** The rule says nothing special about them. What matters is whether the employer needs a new LCA: one filed after February 9 uses the new levels. See [H-1B extensions](/blog/h1b-extension-6-year-limit).",
          "**PERM green cards.** Your employer starts with a prevailing wage request to DOL. A request filed on or after February 9 gets the new levels; a wage determination already issued isn't reopened. See [PERM processing time](/blog/perm-processing-time).",
          "**H-1B1 (Chile and Singapore) and E-3 (Australia).** They use the same LCA and the same levels.",
        ],
        "The rule doesn't change the other half of the wage promise. On every LCA, the employer attests it will pay the higher of the prevailing wage and the actual wage it pays others with similar experience and qualifications.",
      ],
    },
    {
      id: "alternatives",
      heading: "Universities, private surveys and union wages",
      blocks: [
        [
          "**Universities, affiliated nonprofits and nonprofit or government research organizations** keep their separate wage comparison group, which only includes similar employers. The new percentiles are applied within that group.",
          "**Private wage surveys** that meet DOL's standards are still allowed. DOL says a survey's wage is its mean or median as before, not converted to the new percentiles.",
          "**Collective bargaining wages** and wages set under other federal laws are still allowed too.",
        ],
      ],
    },
    {
      id: "lottery",
      heading: "The H-1B lottery and the March 2027 registration",
      blocks: [
        "Since the FY 2027 season, the H-1B lottery is weighted by wage level: the employer states the highest OEWS level the offered pay meets, and higher levels get more entries. DOL notes that commenters raised how its new levels interact with that weighted selection.",
        "The next registration, for FY 2028, would come after February 9, 2027. When we checked on December 11, 2026, USCIS hadn't said whether registrations will be measured against the new levels. If they are, the same salary could meet a lower level than it does today. We'll update this page when USCIS says.",
      ],
    },
    {
      id: "history",
      heading: "Didn't DOL try this before?",
      blocks: [
        "Yes. In 2020 DOL raised the levels to about the 45th through 95th percentiles in an interim rule, and federal courts set it aside because DOL skipped public notice and comment. A January 2021 rule set about the 35th and 90th percentiles for Levels I and IV. This time DOL proposed the rule in March 2026, took comments until May 26, 2026, and then issued it as final.",
      ],
    },
    {
      id: "track",
      heading: "After the petition is filed",
      blocks: [
        "The wage is settled before the petition reaches USCIS. Once it's filed, ask your employer for the receipt number on the I-797C notice. [Save it with us](/sign-up) and we check it with USCIS about once a day and explain each status in plain English. With a plan, we email you as soon as the status changes. See [how to check your H-1B case status](/blog/h1b-case-status).",
      ],
    },
  ],
  faq: [
    {
      q: "What are the new H-1B prevailing wage levels?",
      a: "From February 9, 2027: Level I at the 34th percentile of local wages for the job, Level II at the 52nd, Level III at the 70th and Level IV at the 88th. Before that they were about the 17th, 34th, 50th and 67th.",
    },
    {
      q: "When do the new prevailing wage levels take effect?",
      a: "February 9, 2027. They apply to prevailing wage requests and LCAs filed on or after that date. There's no phase-in.",
    },
    {
      q: "Do the new wage levels apply to H-1B transfers?",
      a: "Yes, when the new employer files its LCA on or after February 9, 2027. DOL considered keeping the old levels for transfers and declined.",
    },
    {
      q: "Will my approved PERM or LCA be redone at the new wage?",
      a: "No. DOL says it won't reopen, supplement, suspend or revoke wage determinations, PERM certifications or LCAs approved under the old levels. Later filings, such as a new LCA for an extension, use the levels in effect when they're filed.",
    },
    {
      q: "Can employers still use a private wage survey?",
      a: "Yes. Qualifying employer-provided surveys, collective bargaining wages and wages set under other federal laws are still allowed. A survey's wage is its mean or median, not converted to the new percentiles.",
    },
  ],
  sources: [
    {
      label: "Federal Register: Improving Wage Protections for the Temporary and Permanent Employment of Certain Foreign Nationals in the United States, final rule (91 FR 82032, December 11, 2026)",
      href: "https://www.federalregister.gov/documents/2026/12/11/2026-25225/improving-wage-protections-for-the-temporary-and-permanent-employment-of-certain-foreign-nationals",
    },
    {
      label: "Federal Register: the same rule as proposed (91 FR 15454, March 27, 2026)",
      href: "https://www.federalregister.gov/documents/2026/03/27/2026-06017/improving-wage-protections-for-the-temporary-and-permanent-employment-of-certain-foreign-nationals",
    },
    {
      label: "U.S. Department of Labor: proposed rule revising prevailing wage methodology for H-1B and PERM (March 26, 2026)",
      href: "https://www.dol.gov/newsroom/releases/eta/eta20260326-0",
    },
    { label: "U.S. Department of Labor: Prevailing wages (Foreign Labor Certification)", href: "https://flag.dol.gov/programs/prevailingwages" },
    { label: "U.S. Department of Labor: H-1B Labor Condition Application", href: "https://www.dol.gov/agencies/whd/laws-and-regulations/laws/ina/h1b" },
    STATUS_SRC.h1bCapSeason,
    STATUS_SRC.h1b,
  ],
  links: [
    { href: "/blog/h1b-transfer", label: "H-1B transfer: when you can start the new job" },
    { href: "/blog/h1b-lottery", label: "H-1B lottery: registration and selection" },
    { href: "/blog/perm-processing-time", label: "PERM processing time" },
    { href: "/blog/h1b-100k-fee", label: "The H-1B $100,000 fee" },
    { href: "/blog/h1b-case-status", label: "H-1B case status: how to check it" },
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
