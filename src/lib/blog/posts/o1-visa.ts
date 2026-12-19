/**
 * Facts read 2026-12-11:
 * - USCIS "O-1 Visa: Individuals with Extraordinary Ability or Achievement" (updated 03/03/2023): O-1A, O-1B, O-2
 *   and O-3; who files (U.S. employer, U.S. agent, or a foreign employer through a U.S. agent); not more than one
 *   year early, at least 45 days before the start date; the written advisory opinion (consultation), its exceptions,
 *   the 2-year waiver for artists and the watermark tip; contract or summary of an oral agreement; itinerary;
 *   initial stay up to 3 years, extensions in increments up to 1 year, 10 days before and after; extension
 *   filings; O-3 can't work but may study; changing employers; athletes traded (30 days); return transportation.
 * - USCIS Policy Manual, Volume 2, Part M (chapters 1–9, current as of December 9, 2026):
 *   Ch. 2 eligibility for each O type; Ch. 3 petitioners (no self-petition, but a company the worker owns may file;
 *   agent rules for multiple employers); Ch. 4 the standards, the two-step review (criteria, then totality), the
 *   8 O-1A and 6 O-1B criteria with examples, comparable evidence (not for O-1B MPTV), the totality factors, no age
 *   limit on "sustained" acclaim, and working in a related occupation; Ch. 6 O-3 (same period, no work);
 *   Ch. 7 required evidence and the consultation table (O-1A and O-1B Arts: peer group or expert; MPTV: union and
 *   management; advisory, not binding; a negative opinion doesn't automatically deny; one O-1 per petition, up to
 *   25 O-2s); Ch. 8 decision on Form I-797, denials with appeal rights, and that a labor certification or preference
 *   petition is no reason to deny; Ch. 9 validity up to 3 years, 10 days before and after, 60-day period after a job
 *   ends (no work in it), extensions up to 1 year for the same event or up to 3 for a new one, no limit on the number
 *   of extensions, change of status (no work in O until approved), change of employer.
 * - 8 CFR 214.2(o), govinfo.gov, edition of January 1, 2025: (3)(ii) definitions, (3)(iii) O-1A criteria,
 *   (3)(iv) O-1B arts criteria with comparable evidence, (3)(v) MPTV criteria (no comparable-evidence clause),
 *   (5) consultation, (6)(iii) validity up to 3 years, (6)(iv) O-3, (10) admission, (12) extension of stay,
 *   (13) a labor certification or preference petition doesn't block O-1 and the person may seek permanent residence.
 * - USCIS Fee Schedule G-1055, edition 11/30/26 (PDF, Appendix A and the I-907 and I-539 rows): O petition $1,055
 *   paper / $1,005 online; small employer or nonprofit $530; Asylum Program Fee $600 / $300 small employer / $0
 *   nonprofit; I-907 for O $2,965 (the beneficiary can't file it); I-907 for I-140 EB-1 $2,965; I-539 $470 / $420.
 *   (src/lib/form-facts.ts has no O row, so the O fee comes from the schedule itself.)
 * - USCIS "How do I request premium processing?" (updated 11/10/2026): O-1 and O-2 in the 15-business-day I-129
 *   list; what counts as action; the clock resets after an RFE or NOID; only the petitioner or its representative
 *   signs Form I-907; no premium processing for dependents' Form I-539; E11 I-140 in 15 business days.
 * - USCIS Form I-129 page (updated 12/01/2026): edition 09/09/26; filing location changed December 1, 2026, with
 *   forms postmarked by January 4, 2027 accepted at the old locations; carry the I-797 approval when traveling.
 * - USCIS "Forms Available to File Online" (updated 12/07/2026): O petitions (all categories) can be filed online by
 *   PDF upload, and Form I-907 can be added online to a pending O petition with an IOE receipt.
 * - USCIS Policy Manual, Volume 6, Part F, Chapter 2 (current as of December 9, 2026): a prior O-1 approval is
 *   relevant to an EB-1A petition but not determinative; the arts "distinction" standard differs from EB-1A's.
 * - USCIS Policy Manual, Volume 6, Part F, Chapter 5 (current as of December 9, 2026): an EB-2 national interest
 *   waiver petitioner may self-petition.
 * From the site's stored data:
 * - USCIS processing times published December 15, 2026, saved 2026-12-19 (src/lib/processing-times-data):
 *   I-129 "O - Extraordinary ability", Service Center Operations, 17 months; case-inquiry receipt date March 28, 2025.
 * Not quoted: approval or denial rates or counts (no official O-specific data file read); Department of State visa
 * fees and consular wait times; the O-2 and P categories beyond a line; any judgment of how strong a given record is.
 * Demand: "o1 visa" 10K–100K a month; "o1a", "o1b" (rising) and "o1 to green card" 1K–10K.
 */
import cover from "@/assets/blog/o1-visa.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const PM = "https://www.uscis.gov/policy-manual/volume-2-part-m";
const O1_PAGE =
  "https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement";
const CFR = "https://www.govinfo.gov/link/cfr/8/214?sectionnum=2&year=mostrecent&link-type=pdf";

export const o1Visa: BlogPost = {
  slug: "o1-visa",
  title: "O-1 visa in 2026: O-1A vs O-1B, the criteria, fees and processing time",
  seoTitle: "O-1 Visa 2026: O-1A vs O-1B, Criteria, Fees, Timeline",
  description:
    "The O-1 visa in plain words: O-1A vs O-1B, the evidence criteria, the advisory opinion, who files, fees, premium processing, the wait and the green card path.",
  topic: "Employment-based",
  published: "2026-12-11",
  author: "charlie",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A researcher presents to a small audience in a bright conference room, pointing to an abstract chart on a large screen",
  },
  answer:
    "The O-1 is a temporary work visa for people with extraordinary ability: O-1A covers the sciences, education, business and athletics, and O-1B covers the arts and film or TV. A U.S. employer or agent files Form I-129 with proof of a major award or at least 3 of the listed criteria, plus a written advisory opinion from a peer group or expert. The filing fee is $1,055 on paper or $1,005 online plus a $600 Asylum Program Fee for most employers; premium processing ($2,965) gets action within 15 business days, while USCIS's figures published December 15, 2026 show 17 months for 80% of O petitions.",
  takeaways: [
    "O-1A is for the sciences, education, business and athletics. O-1B is for the arts, and for film and TV.",
    "You need a major award, or evidence meeting at least 3 criteria (8 for O-1A, 6 for O-1B). USCIS then looks at the whole record.",
    "You can't file for yourself. A U.S. employer, a U.S. agent, or a company you own files Form I-129.",
    "The petition needs a written advisory opinion from a peer group, union or expert in your field.",
    "The first approval lasts up to 3 years. Extensions come in steps of up to 1 year, with no limit on how many.",
    "Your spouse and children under 21 get O-3 status. They can study but can't work on it.",
  ],
  sections: [
    {
      id: "what-is-o1",
      heading: "What the O-1 visa is",
      blocks: [
        "The O-1 is a nonimmigrant (temporary) visa for people with extraordinary ability or achievement who are coming to the U.S. to keep working in their field. Congress added the O category in the Immigration Act of 1990.",
        {
          kind: "table",
          caption: "The O classifications",
          head: ["Classification", "Who it's for"],
          rows: [
            ["O-1A", "Extraordinary ability in the sciences, education, business or athletics"],
            ["O-1B (Arts)", "Extraordinary ability in the arts, such as fine arts, visual arts, culinary arts and performing arts"],
            ["O-1B (MPTV)", "Extraordinary achievement in the motion picture or television industry"],
            ["O-2", "Essential support staff who travel with an O-1 artist or athlete for a specific event or performance"],
            ["O-3", "The spouse and unmarried children under 21 of an O-1 or O-2"],
          ],
          note: "Sources: [USCIS O-1 page](" + O1_PAGE + ") and [USCIS Policy Manual, Volume 2, Part M](" + PM + ").",
        },
        "The rule counts behind-the-scenes people as part of the arts too. Its examples include directors, set, lighting and sound designers, choreographers, conductors, arrangers, costume designers and makeup artists.",
      ],
    },
    {
      id: "o1a-vs-o1b",
      heading: "O-1A vs O-1B in plain words",
      blocks: [
        "The biggest difference is the bar. O-1A asks whether you're near the very top of your field. O-1B (Arts) asks whether you're distinguished, which the rule describes as prominent, renowned, leading or well-known. O-1B for film and TV asks for a record of extraordinary achievement in that industry.",
        {
          kind: "table",
          caption: "O-1A and O-1B side by side",
          head: ["What", "O-1A", "O-1B (Arts)", "O-1B (Film and TV)"],
          rows: [
            ["Fields", "Sciences, education, business, athletics", "Any creative field, including fine, visual, culinary and performing arts", "Motion picture and TV productions, including streaming movies, web series and commercials"],
            ["Standard", "One of the small percentage at the very top of the field", "Distinction: skill and recognition substantially above the usual", "Skill and recognition significantly above the usual: outstanding, notable or leading"],
            ["One-time award route", "A major international award, such as the Nobel Prize", "A nomination for or win of a significant national or international award, such as an Academy Award, Emmy, Grammy or Director's Guild Award", "Same as O-1B (Arts)"],
            ["Or meet at least 3 of", "8 criteria", "6 criteria", "The same 6 criteria"],
            ["Comparable evidence allowed?", "Yes", "Yes", "No"],
            ["Advisory opinion from", "A peer group (which may be a union) or an expert", "A peer group (which may be a union) or an expert", "Both a union and a management organization"],
          ],
          note: "Sources: [8 CFR 214.2(o)(3)](" + CFR + ") and the USCIS Policy Manual, Volume 2, Part M, Chapters 4 and 7.",
        },
        "USCIS says self-produced videos, vlogs and social media content generally don't count as film or TV work. An artist who only appears in a production to talk about or promote their own work may belong in O-1B (Arts) instead.",
      ],
    },
    {
      id: "o1a-criteria",
      heading: "The 8 O-1A criteria",
      blocks: [
        "Without a major international award, an O-1A petition needs evidence that meets at least 3 of these 8 criteria.",
        {
          kind: "table",
          caption: "O-1A evidentiary criteria (8 CFR 214.2(o)(3)(iii)(B))",
          head: ["Criterion", "In plain words", "Examples USCIS gives"],
          rows: [
            ["1. Awards", "Nationally or internationally recognized prizes or awards for excellence in your field", "Awards from well-known national institutions or professional associations, some dissertation awards and scholarships, some conference presentation awards. A team award counts if you're one of the recipients."],
            ["2. Memberships", "Membership in an association that requires outstanding achievements, judged by recognized experts", "A fellow level chosen by experts. Membership based only on a degree, years of experience, a fee or a job requirement doesn't count."],
            ["3. Media about you", "Material about you and your work in professional or major trade publications or major media", "Articles, books or transcripts of coverage that discuss your work in substance, with the title, date and author. A passing mention doesn't count."],
            ["4. Judging", "Judging the work of others in your field, alone or on a panel", "Peer review for journals or conferences, a doctoral dissertation committee, reviewing for government research funding. You must show you actually did the review."],
            ["5. Original contributions", "Original scientific, scholarly or business contributions of major significance", "High citations for the field, widespread commentary, patents that drew attention or commercial use, software or data contributions with significant impact, detailed expert letters. Being funded, patented or published doesn't by itself prove major significance."],
            ["6. Scholarly articles", "Authorship of scholarly articles in professional journals or other major media", "Peer-reviewed articles and published conference papers. You don't need to be first author, and citations aren't required for this criterion."],
            ["7. Critical role", "Employment in a critical or essential capacity for an organization with a distinguished reputation", "Faculty or research roles at distinguished programs, principal investigator on a merit-based grant, founder of a startup with a distinguished reputation. Your duties matter, not your title."],
            ["8. High salary", "A high salary or other pay, past or future, shown by contracts or other reliable evidence", "Tax returns, pay slips, offer letters, plus wage surveys for your field and location. Pay abroad is compared with that location, not converted to U.S. dollars."],
          ],
          note: "Sources: [8 CFR 214.2(o)(3)(iii)](" + CFR + ") and the [USCIS Policy Manual, Volume 2, Part M, Chapter 4](https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-4). The examples are summarized; the Policy Manual has the full list.",
        },
        "For startups, USCIS says significant funding from government, venture capital or angel investors can help show a company's distinguished reputation and make a founder's future pay credible.",
      ],
    },
    {
      id: "o1b-criteria",
      heading: "The 6 O-1B criteria",
      blocks: [
        "Without a significant award or nomination, an O-1B petition needs evidence that meets at least 3 of these 6 criteria. The same list applies to the arts and to film and TV.",
        {
          kind: "table",
          caption: "O-1B evidentiary criteria (8 CFR 214.2(o)(3)(iv)(B) and (v)(B))",
          head: ["Criterion", "In plain words"],
          rows: [
            ["1. Lead roles in productions or events", "You have performed, and will perform, as a lead or starring participant in productions or events with a distinguished reputation, shown by reviews, ads, publicity releases, publications, contracts or endorsements"],
            ["2. Recognition in the press", "Critical reviews or other published material by or about you in major newspapers, trade journals, magazines or other publications"],
            ["3. Lead or critical roles for organizations", "You have performed, and will perform, in a lead, starring or critical role for organizations with a distinguished reputation, shown by articles or testimonials"],
            ["4. Commercial or critical success", "A record of major commercial or critically acclaimed successes, shown by things like ratings, box office receipts or standing in the field, reported in publications"],
            ["5. Recognition from experts", "Significant recognition from organizations, critics, government agencies or recognized experts, in testimonials that show the author's authority and knowledge of your work"],
            ["6. High pay", "A high salary or other substantial pay compared with others in the field, past or future"],
          ],
          note: "Sources: [8 CFR 214.2(o)(3)(iv) and (v)](" + CFR + ") and the USCIS Policy Manual, Volume 2, Part M, Chapter 4.",
        },
        "Criteria 1 and 3 look both back and forward: you need a qualifying past role and a qualifying future one. For criterion 1, USCIS says the future lead role can be inside or outside the U.S.; it doesn't have to be in the U.S. events the petition is for. Unpublished recommendation letters don't count as evidence for criterion 1.",
      ],
    },
    {
      id: "how-uscis-decides",
      heading: "How USCIS decides: criteria first, then the whole record",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Step 1: check the criteria",
              text: "The officer checks whether the evidence includes a qualifying award, or meets at least 3 criteria. At this step the officer doesn't decide whether you meet the standard.",
            },
            {
              title: "Step 2: weigh the totality",
              text: "The officer looks at all the evidence together and decides, on a “more likely than not” basis, whether it shows the O-1A, O-1B (Arts) or film and TV standard. A denial must give specific reasons.",
            },
          ],
        },
        "So meeting 3 criteria gets the case to step 2, but doesn't decide it. For O-1A, USCIS lists things that can help at step 2: articles in highly ranked journals, high citations or h-index for the field, work at leading institutions, unsolicited invitations to speak at major conferences, and being named on a competitive U.S. government research grant. None is required.",
        {
          kind: "callout",
          tone: "info",
          title: "Comparable evidence",
          text: "If a criterion doesn't readily fit your job, the petitioner can send evidence of comparable significance, with a specific explanation of why. USCIS's examples: a major trade-show presentation in place of scholarly articles for someone in industry, or valuable startup equity in place of a high salary for a founder. You still need 3 criteria in total. Film and TV petitions can't use comparable evidence.",
        },
        [
          "**No age limit.** USCIS says someone very early in their career can still show sustained acclaim. What matters is that the acclaim has been kept up.",
          "**Related work counts.** You must be coming to continue work in your area of extraordinary ability. USCIS reads that to include related occupations that share skills, knowledge or expertise with the work that earned your acclaim. Its examples of moves it looks at this way include an athlete becoming a coach and a professor or researcher joining a private company. The job itself doesn't have to require someone of extraordinary ability.",
        ],
      ],
    },
    {
      id: "advisory-opinion",
      heading: "The advisory opinion (consultation)",
      blocks: [
        "Every O petition needs a consultation: a written advisory opinion from people in your field. The petitioner gets it and files it with the petition.",
        {
          kind: "table",
          caption: "Who writes the advisory opinion",
          head: ["Petition", "Advisory opinion from"],
          rows: [
            ["O-1A and O-1B (Arts)", "A U.S. peer group in your field (which may be a labor organization), or a person or persons with expertise in your field"],
            ["O-1B (Film and TV)", "Both the union for your occupation and a management organization in your field"],
            ["O-2", "A labor organization with expertise in the skill area; for film and TV, a union and a management organization"],
          ],
          note: "Source: USCIS Policy Manual, Volume 2, Part M, Chapter 7. USCIS keeps an address list of organizations that give opinions for O and P petitions.",
        },
        [
          "**What it says.** A favorable opinion describes your ability and achievements and the work you'll do, or simply says “no objection.” An unfavorable one must give specific facts.",
          "**It isn't binding.** USCIS weighs it with everything else. A negative opinion doesn't automatically mean a denial.",
          "**No group exists?** If the petitioner shows there's no appropriate peer group, USCIS decides on the rest of the evidence.",
          "**Returning artists.** USCIS may waive the consultation for an O-1B (Arts) worker coming back to do similar work within 2 years of a previous opinion. Send a waiver request and a copy of the earlier opinion.",
        ],
        {
          kind: "callout",
          tone: "tip",
          title: "Send the watermarked version",
          text: "USCIS asks petitioners to submit the version of the opinion that carries any watermark or other marks that prove it's authentic, with the marks legible. A copy without them can cause delays.",
        },
      ],
    },
    {
      id: "who-files",
      heading: "Who files: an employer or a U.S. agent",
      blocks: [
        "You can't petition for yourself. One of these files Form I-129 for you:",
        [
          "**A U.S. employer.**",
          "**A U.S. agent.** This works for people who are usually self-employed or who line up short-term work with many employers through an agent, and for a foreign employer that authorizes a U.S. agent to act for it. The agent can be your actual employer, represent both you and the employer, or act for the employer.",
          "**A company you own.** USCIS says a separate legal entity you own, such as a corporation or LLC, may file for you.",
        ],
        "An agent filing for several employers must send a complete itinerary (dates, employers and venues), the contracts with each employer, and an explanation of the terms. One O-1 petition covers one person; an O-2 petition can cover up to 25 people supporting the same O-1.",
        {
          kind: "steps",
          items: [
            {
              title: "Gather the evidence",
              text: "Proof of a major award or at least 3 criteria, the advisory opinion, any written contract (or a summary of an oral agreement), and a description of the events or activities with start and end dates and any itinerary.",
            },
            {
              title: "File Form I-129 at the right time",
              text: "No more than 1 year before the work starts. USCIS suggests filing at least 45 days before the start date. O petitions can be filed on paper or online by PDF upload.",
            },
            {
              title: "Add premium processing if wanted",
              text: "The employer or agent files Form I-907. You, as the worker, can't sign or file it.",
            },
            {
              title: "Get the decision",
              text: "USCIS sends the approval or denial on Form I-797. After approval, people outside the U.S. apply for the visa at a U.S. embassy or consulate.",
            },
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "New I-129 mailing address",
          text: "USCIS changed where to mail Form I-129 on December 1, 2026. It accepts forms postmarked on or before January 4, 2027 at the old locations. Check USCIS's direct filing addresses page before you mail.",
        },
      ],
    },
    {
      id: "how-long",
      heading: "How long an O-1 lasts, and extensions",
      blocks: [
        {
          kind: "table",
          caption: "O-1 time limits",
          head: ["What", "Rule"],
          rows: [
            ["First approval", "The time needed for the event or activity, up to 3 years"],
            ["Extension for the same event or activity", "Up to 1 year at a time, plus 10 days"],
            ["Extension for a new event or activity", "Up to 3 years"],
            ["How many extensions", "No limit"],
            ["Arrival and departure", "Admission can start up to 10 days before and end up to 10 days after the validity period, but you may work only during the validity period"],
            ["If the job ends", "Up to 60 days, or until the validity period ends if sooner, without losing status just because the job ended. USCIS can shorten it. You can't work in that time unless otherwise authorized"],
          ],
          note: "Sources: [USCIS Policy Manual, Volume 2, Part M, Chapter 9](https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-9) and [8 CFR 214.2(o)(6), (10) and (12)](" + CFR + ").",
        },
        "USCIS reads “event” broadly: a project, a tour, an academic year, a business project or a job in your field can all be an event. Speculative employment or freelancing isn't allowed.",
        [
          "**Extending.** The employer or agent files a new Form I-129 with a copy of your I-94 and a statement explaining why more time is needed. You must be in the U.S. when it's filed. See [how to get your I-94](/blog/how-to-get-your-i-94).",
          "**Changing employers.** The new employer files its own I-129. If an agent filed your petition, the agent files an amended petition showing the new employer.",
          "**Changing to O-1 inside the U.S.** The petitioner asks for a change of status on the I-129 before your current status ends. You can't start working in O-1 status until it's approved.",
          "**Athletes traded to a new team.** Work authorization continues for 30 days. If the new team files an I-129 in that time, it continues until USCIS decides.",
        ],
        "For the 60-day period in detail, see [the 60-day grace period](/blog/h1b-layoff-60-day-grace-period), which covers O-1 as well as H-1B. If your employer ends the job for any reason other than you resigning, the employer and the petitioner must pay the reasonable cost of your return travel to where you lived before coming to the U.S.",
      ],
    },
    {
      id: "family",
      heading: "O-3 for your spouse and children",
      blocks: [
        "Your spouse and unmarried children under 21 can get O-3 status, coming with you or joining later. They get the same period of stay and limits as you.",
        [
          "**No work.** O-3 status doesn't allow employment.",
          "**Study is allowed.** USCIS says O-3s may study full time or part time.",
          "**Extensions.** They file Form I-539 to extend or change status. USCIS's fee is $470 on paper or $420 online. Premium processing isn't available for a dependent's I-539.",
        ],
      ],
    },
    {
      id: "fees",
      heading: "O-1 fees in 2026",
      blocks: [
        {
          kind: "table",
          caption: "O petition fees (USCIS Fee Schedule, edition 11/30/26)",
          head: ["Fee", "Amount"],
          rows: [
            ["Form I-129, O petition, paper", "$1,055"],
            ["Form I-129, O petition, online", "$1,005"],
            ["Form I-129, O petition, small employer or nonprofit", "$530"],
            ["Asylum Program Fee, regular petitioner", "$600"],
            ["Asylum Program Fee, small employer", "$300"],
            ["Asylum Program Fee, nonprofit", "$0"],
            ["Premium processing (Form I-907), optional", "$2,965"],
            ["Form I-539 for each O-3 family member extending in the U.S.", "$470 paper, $420 online"],
          ],
          note: "Fees are added together. Source: [USCIS Fee Schedule (G-1055)](https://www.uscis.gov/g-1055). Visa application fees at a consulate are set by the State Department and aren't included.",
        },
        "So a regular employer filing on paper with premium processing pays $1,055 + $600 + $2,965 = $4,620 in USCIS fees. The premium processing fee must be paid separately from the other fees, and there's no fee waiver for it.",
      ],
    },
    {
      id: "processing-time",
      heading: "O-1 processing time and premium processing",
      blocks: [
        {
          kind: "table",
          caption: "How long USCIS takes on an O petition (Form I-129)",
          head: ["Option", "Time", "What it means"],
          rows: [
            ["Premium processing", "15 business days", "USCIS must approve, deny, send a request for evidence (RFE) or notice of intent to deny, or open a fraud investigation within this time, or refund the fee."],
            ["Regular processing", "17 months", "80% of O petitions were finished within this time at Service Center Operations, over June to November 2026."],
          ],
          note: "Sources: USCIS premium processing page (updated November 10, 2026) and USCIS processing times published December 15, 2026, saved December 19, 2026. See [I-129 processing times](/processing-times/i-129) for the latest numbers.",
        },
        "If USCIS sends an RFE, the 15-day premium clock stops and starts again when it receives the response. If the petition is already pending with a receipt number starting with IOE, the petitioner can add premium processing online.",
        "Without premium processing, USCIS's case-inquiry date for O petitions was March 28, 2025. If yours was received before that, you can ask USCIS about it. See [how to ask USCIS about a delayed case](/answers/contact-uscis-about-delayed-case).",
      ],
    },
    {
      id: "track",
      heading: "Tracking your O-1 petition",
      blocks: [
        "The employer or agent gets the receipt notice (Form I-797C) with a 13-character receipt number. Ask them for a copy. You can enter that number in USCIS's case status tool like any other case.",
        "[Track your case](/#track) in a free TrackMyUSCIS account to follow the I-129 and see what each status update means, such as an RFE or a case that's being actively reviewed. If your family files I-539s, track those receipt numbers too. More on the notices: [Form I-797 explained](/blog/form-i-797-notice).",
      ],
    },
    {
      id: "green-card",
      heading: "From O-1 to a green card",
      blocks: [
        "The O-1 is temporary and doesn't turn into a green card by itself. You need a separate immigrant petition. The rule is friendly to that: 8 CFR 214.2(o)(13) says an approved labor certification or a filed green card petition is no reason to deny an O-1 petition, extension, admission or change of status, and that you may come as an O-1 and at the same time lawfully seek permanent residence.",
        [
          "**EB-1A (extraordinary ability).** The closest match. You can file Form I-140 for yourself, with no job offer. The O-1A standard uses the same words, the small percentage at the very top of the field, but EB-1A has 10 criteria and its own review. See [EB-1A criteria and timeline](/blog/eb1a-criteria).",
          "**EB-2 national interest waiver.** Also a self-petition, with a different test. Our [EB-1A guide](/blog/eb1a-criteria) compares the two.",
          "**Employer sponsorship.** An employer can sponsor you through PERM labor certification and an I-140. See [PERM processing time](/blog/perm-processing-time).",
        ],
        "USCIS says a past O-1 approval is relevant to an EB-1A petition but doesn't decide it, because each petition is judged on its own and the standards differ. USCIS's own example: an artist can have distinction for O-1B without being among the small percentage at the very top of the field, which EB-1A requires.",
        "Premium processing for an EB-1A I-140 also costs $2,965 and gets action within 15 business days. After the I-140, the Visa Bulletin decides when you can file for the green card itself. See [I-140 status check](/blog/i-140-status-check) and [I-485 status check](/blog/i-485-status-check).",
        {
          kind: "callout",
          tone: "warning",
          title: "Not legal advice",
          text: "This guide explains USCIS's published rules. Which category fits your record, and how strong your evidence is, depends on your field and your history. Talk to a licensed immigration attorney before you file. [Find an immigration lawyer](/lawyers).",
        },
      ],
    },
  ],
  faq: [
    {
      q: "What is the difference between O-1A and O-1B?",
      a: "O-1A is for extraordinary ability in the sciences, education, business or athletics, and requires being among the small percentage at the very top of the field, shown by a major award or 3 of 8 criteria. O-1B is for the arts (distinction in the field) or film and TV (extraordinary achievement), shown by a significant award or nomination or 3 of 6 criteria.",
    },
    {
      q: "How long does an O-1 visa take in 2026?",
      a: "With premium processing, USCIS must act on the I-129 within 15 business days. Without it, USCIS's processing times published December 15, 2026 show 17 months for 80% of O petitions. People outside the U.S. then apply for the visa at a U.S. consulate.",
    },
    {
      q: "How much does an O-1 visa cost?",
      a: "The I-129 fee for an O petition is $1,055 on paper or $1,005 online ($530 for a small employer or nonprofit), plus an Asylum Program Fee of $600, $300 or $0 depending on the petitioner. Premium processing adds $2,965.",
    },
    {
      q: "Can I file an O-1 petition for myself?",
      a: "No. A U.S. employer, a U.S. agent, or a foreign employer through a U.S. agent must file. USCIS says a company you own, such as a corporation or LLC, may file on your behalf.",
    },
    {
      q: "Can an O-1 lead to a green card?",
      a: "Yes, through a separate immigrant petition such as EB-1A, an EB-2 national interest waiver or employer sponsorship. The rules say a green card petition or labor certification is no reason to deny your O-1 or its extension. USCIS treats a past O-1 approval as relevant to an EB-1A case, but it doesn't decide it.",
    },
  ],
  sources: [
    { label: "USCIS: O-1 Visa, Individuals with Extraordinary Ability or Achievement", href: O1_PAGE },
    { label: "USCIS Policy Manual: Volume 2, Part M, Nonimmigrants of Extraordinary Ability or Achievement (O)", href: PM },
    { label: "USCIS Policy Manual: Volume 2, Part M, Chapter 3, Petitioners", href: "https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-3" },
    { label: "USCIS Policy Manual: Volume 2, Part M, Chapter 4, O-1 Beneficiaries", href: "https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-4" },
    { label: "USCIS Policy Manual: Volume 2, Part M, Chapter 6, Family Members", href: "https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-6" },
    { label: "USCIS Policy Manual: Volume 2, Part M, Chapter 7, Documentation and Evidence", href: "https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-7" },
    { label: "USCIS Policy Manual: Volume 2, Part M, Chapter 8, Adjudication", href: "https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-8" },
    {
      label: "USCIS Policy Manual: Volume 2, Part M, Chapter 9, Admission, Extension of Stay, Change of Status, and Change of Employer",
      href: "https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-9",
    },
    { label: "8 CFR 214.2(o), Aliens of extraordinary ability or achievement (govinfo.gov)", href: CFR },
    STATUS_SRC.i129,
    STATUS_SRC.fees,
    STATUS_SRC.premium,
    { label: "USCIS: Forms available to file online", href: "https://www.uscis.gov/file-online/forms-available-to-file-online" },
    STATUS_SRC.times,
    { label: "USCIS Policy Manual: Volume 6, Part F, Chapter 2, Extraordinary Ability", href: "https://www.uscis.gov/policy-manual/volume-6-part-f-chapter-2" },
    {
      label: "USCIS Policy Manual: Volume 6, Part F, Chapter 5, Advanced Degree or Exceptional Ability",
      href: "https://www.uscis.gov/policy-manual/volume-6-part-f-chapter-5",
    },
  ],
  links: [
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/processing-times/i-129", label: "I-129 processing times" },
    { href: "/answers/what-is-uscis-premium-processing", label: "What is USCIS premium processing?" },
    { href: "/answers/what-is-a-request-for-evidence", label: "What is a request for evidence (RFE)?" },
    { href: "/blog/eb1a-criteria", label: "EB-1A criteria and timeline" },
  ],
};
