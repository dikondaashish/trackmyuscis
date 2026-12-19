/**
 * Facts read 2026-12-10:
 * - USCIS Policy Manual, Volume 6, Part F, Chapter 2 (current as of December 9, 2026): the three eligibility
 *   requirements, self-petitioning, the one-time achievement or 3 of 10 criteria, comparable evidence (none for the
 *   one-time award), the two-step review (criteria, then final merits), the examples under each criterion, the
 *   final-merits factors (journal rank, citations, leading institutions, unsolicited invitations, U.S. government
 *   grants), letters of support, and prior O-1 approval (relevant, not determinative).
 * - 8 CFR 204.5, govinfo.gov, edition of January 1, 2025: (h)(1)–(5) (who may file, definition, the 10 criteria,
 *   comparable evidence, no job offer or labor certification) and (d) (priority date is the day a petition without
 *   a labor certification is properly filed).
 * - USCIS EB-1 page (updated 01/24/2025): one-time achievement examples, self-petition, E-14/E-15 for family.
 * - USCIS Form I-140 page (updated 07/24/2026): I-907 filed with an I-140 must go by mail; IOE cases can add a
 *   standalone I-907 online; self-petitioner answers for questions 5 and 6 (reduced Asylum Program Fee).
 * - USCIS Fee Schedule G-1055, edition 11/30/26 (PDF): I-140 $715 paper / $665 online; Asylum Program Fee $600,
 *   $300 for small employers or self-petitioners, $0 nonprofits; I-907 for EB-1 (E11) $2,965.
 * - USCIS "How do I request premium processing?" (updated 11/10/2026): E11 15 business days, E13 and E21 NIW 45;
 *   what counts as action; the clock resets after an RFE or NOID; a self-petitioner may sign Form I-907.
 *   Rechecked 2026-12-19: still 15 business days for E11. DHS's proposed rule 91 FR 82691 (December 15, 2026)
 *   would make E11 and E12 30 business days; not final (comments to February 16, 2027), so the post keeps 15
 *   and labels 30 as proposed. Change to 30 only when a final rule takes effect.
 * - USCIS concurrent filing page (updated 06/20/2024): I-485 with or after the I-140 when a visa number is
 *   immediately available; not for consular cases.
 * - USCIS adjustment filing charts page (updated 12/04/2026): Dates for Filing for employment-based cases in
 *   December 2026; next month "Coming soon".
 * - USCIS Policy Manual, Volume 6, Part F, Chapter 5 (current as of December 9, 2026): NIW needs EB-2 eligibility
 *   plus the three national interest prongs; self-petition allowed.
 * - USCIS data file "Form I-140 by Fiscal Year, Quarter and Case Status", FY2026 Q4 (i140_fy2026_q4_v1.xlsx,
 *   queried by USCIS 10/2026), read 2026-12-19 into src/lib/uscis-detail-data.json: the E11 and NIW rows quoted below
 *   (all four quarters from that file, which revised the earlier quarters slightly).
 * From the site's stored data:
 * - Visa Bulletin for December 2026 (src/lib/visa-bulletin-data.json, read from the State Department 2026-12-02):
 *   EB-1 and EB-2 final action dates and dates for filing.
 * - USCIS processing times published December 15, 2026, saved 2026-12-19 (src/lib/processing-times-data):
 *   E11 36 months, NIW 32.5 months at Service Center Operations; note on prioritizing I-140s with a visa available.
 * Not quoted: approval rates (none published; we give USCIS's counts only) and any guess at when India or China
 * EB-1 dates move. When the January 2027 bulletin is out, update the Visa Bulletin table and FAQ 5.
 * Demand: "eb1a" and "eb1a criteria" 1K–10K a month each; also "eb1a processing time", "eb1a premium processing",
 * "eb1a vs eb2 niw".
 */
import cover from "@/assets/blog/eb1a-criteria.jpg";
import type { BlogPost } from "../types";

const PM = "https://www.uscis.gov/policy-manual/volume-6-part-f-chapter-2";

export const eb1aCriteria: BlogPost = {
  slug: "eb1a-criteria",
  title:
    "EB-1A criteria and timeline in 2026: the 10 criteria, premium processing and the wait",
  seoTitle: "EB-1A Criteria, Processing Time and Premium (2026)",
  description:
    "The 10 EB-1A criteria in plain words, how USCIS's two-step review works, EB-1A premium processing and fees, the Visa Bulletin wait by country, and EB-2 NIW.",
  topic: "Employment-based",
  published: "2026-12-10",
  author: "charlie",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A researcher at a desk sorts papers into blue folders, with framed certificates and a glass award beside a laptop",
  },
  answer:
    "EB-1A is the green card category for people with extraordinary ability. You must show a major one-time international award or meet at least 3 of USCIS's 10 criteria, and then pass a second “final merits” review showing you're among the small percentage at the very top of your field. With premium processing ($2,965) USCIS must act on the I-140 within 15 business days (DHS has proposed 30, not final); after approval, people born in most countries can file for the green card right away, while India and China wait on the Visa Bulletin.",
  takeaways: [
    "No job offer and no PERM labor certification. You can file the I-140 for yourself.",
    "Meeting 3 of the 10 criteria is only step one. The officer then weighs everything together to decide if you're at the very top of your field.",
    "Premium processing costs $2,965 and gets action in 15 business days. Without it, USCIS's figures published December 15, 2026 show 36 months for 80% of EB-1A petitions. A December 15, 2026 DHS proposal would make premium 30 business days; it isn't final ([what it says](/blog/premium-processing-proposed-rule)).",
    "A self-petitioner pays $715 on paper (or $665 online) plus a $300 Asylum Program Fee.",
    "In the December 2026 Visa Bulletin, EB-1 is current for every country except India (February 1, 2023) and China (August 1, 2023).",
    "From October 2025 to September 2026, USCIS denied 10,769 EB-1A petitions and approved 6,434.",
  ],
  sections: [
    {
      id: "what-is-eb1a",
      heading: "What EB-1A is",
      blocks: [
        "EB-1A is the extraordinary ability part of the first employment-based green card preference (EB-1). USCIS's code for it is E11. It covers the sciences, arts, education, business and athletics.",
        "The rule defines extraordinary ability as being “one of that small percentage who have risen to the very top of the field.” To qualify, you must show three things:",
        [
          "**Sustained acclaim.** National or international acclaim that you have kept up, with achievements recognized in your field. USCIS says there's no age limit: someone early in their career can still show sustained acclaim.",
          "**You'll keep working in the same field.** You must be coming to the U.S. to continue work in your area of extraordinary ability.",
          "**Your work will substantially benefit the United States.** USCIS says this is read broadly and judged case by case.",
        ],
        "There's no job offer and no PERM labor certification. Anyone can file the I-140 for you, including you. To show you'll keep working in your field, the rule accepts letters from prospective employers, contracts, or your own statement of how you plan to continue your work in the U.S.",
      ],
    },
    {
      id: "criteria",
      heading: "The 10 EB-1A criteria in plain words",
      blocks: [
        "You need either a one-time achievement, meaning a major internationally recognized award (USCIS's examples include a Nobel Prize, Pulitzer, Oscar or Olympic medal), or evidence that meets at least 3 of these 10 criteria.",
        {
          kind: "table",
          caption: "The 10 EB-1A criteria (8 CFR 204.5(h)(3))",
          head: ["Criterion", "In plain words", "Examples USCIS gives"],
          rows: [
            [
              "1. Awards",
              "You won lesser national or international prizes or awards for excellence in your field.",
              "Awards from well-known national institutions or professional associations, some dissertation awards, some conference presentation awards. Awards open only to one employer, school or town may carry little weight.",
            ],
            [
              "2. Memberships",
              "You belong to an association that admits people for outstanding achievement, judged by recognized experts.",
              "A fellow level chosen by current fellows. Membership based only on a degree, years of experience, a fee or a union rule doesn't count.",
            ],
            [
              "3. Media about you",
              "Professional, major trade or major media published material about you and your work.",
              "Articles, books or transcripts of audio or video coverage that discuss your work. Paid or marketing content doesn't count. It needs the title, date and author.",
            ],
            [
              "4. Judging",
              "You judged other people's work in your field, alone or on a panel.",
              "Peer review for journals or conferences, a Ph.D. committee, reviewing for government research funding. You must show you actually did the review, not just that you were invited.",
            ],
            [
              "5. Original contributions",
              "Your original work made contributions of major significance to the field.",
              "Widespread commentary on your work, high citations relative to the field, patents that drew real attention or commercial use, detailed expert letters. Being published or funded alone isn't enough.",
            ],
            [
              "6. Scholarly articles",
              "You wrote scholarly articles in your field in professional or major publications.",
              "Peer-reviewed journal articles and published papers from recognized conferences.",
            ],
            [
              "7. Exhibitions",
              "Your work was displayed at artistic exhibitions or showcases.",
              "The venue must be artistic. Non-artistic showcases can only count as comparable evidence.",
            ],
            [
              "8. Leading or critical role",
              "You held a leading or critical role for a distinguished organization, or a division of one.",
              "Senior faculty or research roles, principal investigator on a merit-based grant, founder of a startup with a distinguished reputation. Detailed letters help here.",
            ],
            [
              "9. High salary",
              "You earn, or have been offered, pay that is high compared with others in your field.",
              "Tax returns, pay slips, a credible job offer, plus wage surveys for your field and location. Startup founders may be able to use equity as comparable evidence.",
            ],
            [
              "10. Commercial success in performing arts",
              "Your performing arts work sold well.",
              "Box office receipts or music and video sales, compared with others in similar work.",
            ],
          ],
          note:
            "Sources: [8 CFR 204.5(h)](https://www.govinfo.gov/link/cfr/8/204?sectionnum=5&year=mostrecent&link-type=pdf) and [USCIS Policy Manual, Volume 6, Part F, Chapter 2](" +
            PM +
            "). The examples are summarized; the Policy Manual has the full list.",
        },
        "If a criterion doesn't readily apply to your job, you can send comparable evidence instead. USCIS's examples: a trade-show presentation in place of scholarly articles for someone in industry, or valuable startup equity in place of a high salary for a founder. You have to explain why the criterion doesn't fit. A general claim isn't enough.",
        {
          kind: "callout",
          tone: "info",
          title: "One piece of evidence can be enough",
          text: "USCIS says a single strong item can meet a criterion even where the rule uses a plural. The reverse is also true: a huge stack of documents doesn't help if it isn't persuasive. There's no comparable evidence for the one-time major award.",
        },
      ],
    },
    {
      id: "two-step-review",
      heading: "The two-step review: why 3 criteria isn't the finish line",
      blocks: [
        "The USCIS Policy Manual tells officers to review an EB-1A petition in two steps.",
        {
          kind: "steps",
          items: [
            {
              title: "Step 1: count the criteria",
              text: "The officer checks which evidence objectively meets each criterion, using a “more likely than not” standard (preponderance of the evidence). At this step the officer doesn't decide whether you're at the top of your field.",
            },
            {
              title: "Step 2: final merits",
              text: "The officer looks at everything together and decides whether it shows sustained national or international acclaim and that you're among the small percentage at the very top of the field.",
            },
          ],
        },
        "So meeting 3 criteria gets you to step 2, but doesn't decide the case. For example, peer reviewing papers meets criterion 4 in step 1. In step 2 the officer asks whether that judging shows you're at the top of the field.",
        "In the final merits step, USCIS lists things that can count in your favor, especially in science and technology fields:",
        [
          "Articles in highly ranked journals for your field, particularly as lead, senior or sole author.",
          "A high citation rate for your work compared with others in the field, such as a high h-index.",
          "Work or research at leading institutions.",
          "Unsolicited invitations to speak at national or international conferences.",
          "Being named on a peer-reviewed, competitively funded U.S. government research grant.",
        ],
        "None of these is required. The officer also can't deny a petition just because one type of evidence is missing, such as press coverage, if your other evidence meets three criteria and shows you're extraordinary. If USCIS denies, the officer must give specific reasons.",
        {
          kind: "callout",
          tone: "tip",
          title: "About recommendation letters",
          text: "USCIS says letters carry weight but shouldn't be the cornerstone of the case. They work best when they explain in specific terms what you did and why it matters, and when documents back them up. USCIS expects someone with sustained acclaim to be recognized well beyond their own colleagues and friends.",
        },
        "Had an O-1 visa approved before? USCIS says that's relevant but doesn't decide the EB-1A petition, because the standards differ.",
      ],
    },
    {
      id: "fees",
      heading: "EB-1A fees in 2026",
      blocks: [
        {
          kind: "table",
          caption: "EB-1A fees (USCIS Fee Schedule, edition 11/30/26)",
          head: ["Fee", "Amount"],
          rows: [
            ["Form I-140, paper", "$715"],
            ["Form I-140, online", "$665"],
            ["Asylum Program Fee, self-petitioner or small employer", "$300"],
            ["Asylum Program Fee, other employers", "$600"],
            ["Asylum Program Fee, nonprofit", "$0"],
            ["Premium processing (Form I-907), optional", "$2,965"],
          ],
          note: "Fees are added together. The [USCIS fee calculator](/uscis-fee-calculator) shows the total for your filing.",
        },
        "Filing for yourself? On Form I-140, USCIS's tips say self-petitioners answer No to question 5 and Yes to question 6. That's how you qualify for the $300 Asylum Program Fee. The IRS tax number field that other petitioners must fill in isn't required for an EB-1A petition.",
        "If you send Form I-907 together with the I-140, both must go by mail. If you filed the I-140 online and it's still pending (a receipt number starting with IOE), you can add premium processing later from your online account.",
      ],
    },
    {
      id: "timeline",
      heading: "EB-1A processing time and premium processing",
      blocks: [
        {
          kind: "table",
          caption: "How long USCIS takes on an EB-1A I-140",
          head: ["Option", "Time", "What it means"],
          rows: [
            [
              "Premium processing",
              "15 business days",
              "USCIS must approve, deny, send a request for evidence (RFE) or notice of intent to deny, or open a fraud investigation within this time, or refund the fee. DHS has proposed 30 business days; that isn't final, so 15 still applies.",
            ],
            [
              "Regular processing",
              "36 months",
              "80% of EB-1A petitions got a first decision within this time, measured over June to November 2026.",
            ],
          ],
          note: "Sources: USCIS premium processing page (updated November 10, 2026), USCIS processing times published December 15, 2026, and DHS's proposed rule of December 15, 2026 (91 FR 82691, comments until February 16, 2027). See [the premium processing proposal](/blog/premium-processing-proposed-rule) and [I-140 processing times](/processing-times/i-140).",
        },
        "Premium processing doesn't change the standard. It only buys a faster answer. If USCIS sends an RFE, the 15-day clock stops and starts again when it receives your response. A self-petitioner can sign and file Form I-907; in other cases only the petitioner or its attorney can.",
        "USCIS also says it prioritizes I-140s when the Visa Bulletin shows a visa is available, and that this doesn't affect premium cases.",
        {
          kind: "steps",
          items: [
            {
              title: "Gather evidence",
              text: "Collect proof for at least 3 criteria and the context that shows why it matters in your field.",
            },
            {
              title: "File Form I-140",
              text: "The day USCIS properly receives it becomes your priority date. Keep the receipt number from your I-797C notice.",
            },
            {
              title: "Get a decision",
              text: "Within 15 business days of the I-907 with premium processing (30 under a DHS proposal that isn't final), or the regular time without it. An RFE adds your response time.",
            },
            {
              title: "Wait for your date, if needed",
              text: "Most countries can file the green card application right away. India and China wait for the Visa Bulletin.",
            },
            {
              title: "Apply for the green card",
              text: "Form I-485 inside the U.S., or an immigrant visa through a U.S. consulate.",
            },
          ],
        },
      ],
    },
    {
      id: "visa-bulletin",
      heading: "The EB-1 Visa Bulletin wait by country",
      blocks: [
        "For EB-1A, your priority date is the day USCIS properly receives your I-140 with all initial evidence and the right fee. The Visa Bulletin decides when you can file for and get the green card.",
        {
          kind: "table",
          caption: "EB-1 dates in the December 2026 Visa Bulletin",
          head: ["Country of birth", "Final action date", "Date for filing"],
          rows: [
            ["All other countries", "Current", "Current"],
            ["India", "February 1, 2023", "July 1, 2024"],
            ["China (mainland-born)", "August 1, 2023", "July 1, 2024"],
            ["Mexico", "Current", "Current"],
            ["Philippines", "Current", "Current"],
          ],
          note: "Source: Visa Bulletin for December 2026. Line pages: [EB-1 most countries](/visa-bulletin/eb1-rest-of-world), [EB-1 India](/visa-bulletin/eb1-india), [EB-1 China](/visa-bulletin/eb1-china).",
        },
        [
          "**Current means no wait.** If you were born outside India and China, you can file Form I-485 together with the I-140, or while it's pending, if you're in the U.S.",
          "**India and China.** For December 2026, USCIS accepts the Dates for Filing chart for employment-based cases. So you can file the I-485 if your priority date is before July 1, 2024. The green card itself can only be approved once your date is before the final action date.",
        ],
        "When we checked on December 10, 2026, USCIS's filing-charts page still named December 2026 and showed “Coming soon” for next month. See [all December 2026 dates](/blog/december-2026-visa-bulletin) and [what we know about January 2027](/blog/january-2027-visa-bulletin).",
      ],
    },
    {
      id: "uscis-numbers",
      heading: "How many EB-1A petitions USCIS approves and denies",
      blocks: [
        "USCIS publishes counts, not approval rates. These are its numbers for EB-1A (E11) petitions in fiscal year 2026 (October 2025 to September 2026).",
        {
          kind: "table",
          caption: "EB-1A (E11) I-140 petitions, fiscal year 2026",
          head: ["Quarter", "Received", "Approved", "Denied", "Pending at end"],
          rows: [
            ["Oct–Dec 2025", "7,813", "2,161", "2,387", "24,830"],
            ["Jan–Mar 2026", "6,645", "1,716", "2,384", "27,164"],
            ["Apr–Jun 2026", "6,042", "1,340", "2,815", "28,903"],
            ["Jul–Sep 2026", "5,411", "1,217", "3,183", "29,770"],
            ["Full year", "25,911", "6,434", "10,769", "29,770"],
          ],
          note: "Source: USCIS, Form I-140 by Fiscal Year, Quarter and Case Status, FY2026 Q4 (data queried October 2026). Counts are petitions, not people, and a decision in a quarter may be on a petition filed earlier.",
        },
        "In each of these four quarters USCIS denied more EB-1A petitions than it approved, and the number waiting grew. That's why the two-step review matters: the evidence has to show the top of the field, not just three criteria.",
      ],
    },
    {
      id: "eb1a-vs-niw",
      heading: "EB-1A vs EB-2 NIW",
      blocks: [
        "Both let you file for yourself with no job offer and no PERM. They test different things: EB-1A asks whether you're at the very top of your field, while the national interest waiver (NIW) asks whether you hold an advanced degree or exceptional ability and whether your proposed work is in the U.S. national interest.",
        {
          kind: "table",
          caption: "EB-1A and EB-2 NIW side by side",
          head: ["What", "EB-1A (E11)", "EB-2 NIW"],
          rows: [
            [
              "Main test",
              "Sustained acclaim, top of the field: 3 of 10 criteria or a major award, then final merits",
              "Advanced degree or exceptional ability, plus three prongs: an endeavor of substantial merit and national importance, being well positioned to advance it, and a benefit to waiving the job offer",
            ],
            ["Self-petition", "Yes", "Yes"],
            ["Premium processing", "15 business days (30 proposed, not final)", "45 business days"],
            ["Regular processing (80% of cases)", "36 months", "32.5 months"],
            [
              "Final action date, India (Dec 2026)",
              "February 1, 2023",
              "November 1, 2013",
            ],
            [
              "Final action date, China (Dec 2026)",
              "August 1, 2023",
              "October 1, 2021",
            ],
            [
              "Final action date, most countries (Dec 2026)",
              "Current",
              "April 1, 2025",
            ],
            [
              "Decisions, Oct 2025–Sep 2026",
              "6,434 approved, 10,769 denied",
              "12,919 approved, 14,309 denied",
            ],
          ],
          note: "Sources: USCIS Policy Manual Volume 6, Part F, Chapters 2 and 5; USCIS premium processing page; USCIS processing times published December 15, 2026; Visa Bulletin for December 2026; USCIS I-140 data for FY2026 Q4.",
        },
        "The biggest practical difference is the line. In December 2026, EB-1 is current for most countries and years ahead of EB-2 for India. Which fits your record is a question for a licensed immigration attorney. [Find an immigration lawyer](/lawyers).",
      ],
    },
    {
      id: "after-approval",
      heading: "What happens after your EB-1A is approved",
      blocks: [
        "An approved I-140 isn't a green card. It confirms you qualify and holds your priority date. Next:",
        [
          "**Inside the U.S.:** file Form I-485 once your date is current under the chart USCIS accepts. If you filed it with the I-140, USCIS decides the I-140 first and generally considers the I-485 at the same time if a visa is still available, with a separate notice for each. See [I-485 status](/blog/i-485-status-check).",
          "**Outside the U.S.:** the case goes to the State Department for an immigrant visa. See [NVC case status](/blog/nvc-case-status).",
          "**Family:** your spouse and unmarried children under 21 may come with you, in E-14 and E-15 status.",
        ],
        "Each form gets its own receipt number. [Track your case](/#track) in a free TrackMyUSCIS account to follow the I-140 and the I-485 together and see what each status update means. For the I-140 itself, see [I-140 status check](/blog/i-140-status-check).",
        {
          kind: "callout",
          tone: "warning",
          title: "Not legal advice",
          text: "This guide explains USCIS's published rules. Whether your evidence meets the standard depends on your field and your record, so talk to a licensed immigration attorney before you file.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "What are the EB-1A criteria?",
      a: "You need a major one-time international award or at least 3 of 10 criteria: awards, selective memberships, media about you, judging others' work, original contributions of major significance, scholarly articles, exhibitions, a leading or critical role, a high salary, or commercial success in the performing arts. USCIS then decides whether all the evidence together puts you at the very top of your field.",
    },
    {
      q: "How long does EB-1A take in 2026?",
      a: "With premium processing, USCIS must act on the I-140 within 15 business days today. A DHS proposal from December 15, 2026 would make it 30 business days, but it isn't final. Without premium, USCIS's processing times published December 15, 2026 show 36 months for 80% of EB-1A petitions. After approval, people born in India or China also wait for their Visa Bulletin date.",
    },
    {
      q: "How much is EB-1A premium processing?",
      a: "$2,965 for Form I-907, on top of the I-140 fee of $715 on paper or $665 online and a $300 Asylum Program Fee for self-petitioners. If you file the I-907 with the I-140, send both by mail.",
    },
    {
      q: "Can I file EB-1A without an employer?",
      a: "Yes. EB-1A needs no job offer or labor certification, so you can file Form I-140 for yourself. You still have to show you'll keep working in your field in the U.S., for example with offer letters, contracts or your own detailed plan.",
    },
    {
      q: "When can I file my I-485 after an EB-1A?",
      a: "If you were born outside India and China, EB-1 is current, so you can file it with the I-140 or any time after. In December 2026, people born in India or China can file if their priority date is before July 1, 2024, the EB-1 date for filing.",
    },
  ],
  sources: [
    {
      label:
        "USCIS Policy Manual: Volume 6, Part F, Chapter 2, Extraordinary Ability",
      href: PM,
    },
    {
      label:
        "8 CFR 204.5, Petitions for employment-based immigrants (govinfo.gov)",
      href: "https://www.govinfo.gov/link/cfr/8/204?sectionnum=5&year=mostrecent&link-type=pdf",
    },
    {
      label: "USCIS: Employment-Based Immigration, First Preference EB-1",
      href: "https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1",
    },
    { label: "USCIS: Form I-140", href: "https://www.uscis.gov/i-140" },
    {
      label: "USCIS: Fee schedule (Form G-1055)",
      href: "https://www.uscis.gov/g-1055",
    },
    {
      label: "USCIS: How do I request premium processing?",
      href: "https://www.uscis.gov/forms/all-forms/how-do-i-request-premium-processing",
    },
    {
      label: "USCIS: Check case processing times",
      href: "https://egov.uscis.gov/processing-times/",
    },
    {
      label: "USCIS: Concurrent filing of Form I-485",
      href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/concurrent-filing-of-form-i-485",
    },
    {
      label: "USCIS: Adjustment of status filing charts from the Visa Bulletin",
      href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin",
    },
    {
      label: "U.S. Department of State: Visa Bulletin for December 2026",
      href: "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-december-2026.html",
    },
    {
      label:
        "USCIS Policy Manual: Volume 6, Part F, Chapter 5, Advanced Degree or Exceptional Ability",
      href: "https://www.uscis.gov/policy-manual/volume-6-part-f-chapter-5",
    },
    {
      label:
        "USCIS: Immigration and citizenship data (Form I-140 by quarter and case status)",
      href: "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data",
    },
  ],
  links: [
    { href: "/forms/i-140", label: "Form I-140: petition for a worker" },
    { href: "/blog/premium-processing-proposed-rule", label: "DHS's proposed premium processing changes" },
    { href: "/processing-times/i-140", label: "I-140 processing times" },
    {
      href: "/visa-bulletin/eb1-india",
      label: "EB-1 India Visa Bulletin dates",
    },
    {
      href: "/answers/what-is-uscis-premium-processing",
      label: "What is USCIS premium processing?",
    },
    {
      href: "/forms/i-485",
      label: "Form I-485: apply for a green card from inside the U.S.",
    },
  ],
};
