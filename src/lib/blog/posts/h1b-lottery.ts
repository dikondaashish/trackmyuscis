/**
 * Facts read 2026-12-01: USCIS "H-1B electronic registration process" (registration fee per
 * beneficiary on the fee schedule; minimum 14-day registration period; weighted selection by OEWS wage
 * level; FY 2027 registration ran noon Eastern March 4 to 5 p.m. Eastern March 19, 2026; FY 2027 cap
 * reached; registration and selection numbers for FY 2021–2026; one registration per beneficiary per
 * employer; passport rule) and "H-1B cap season" (weighted selection started with FY 2027: wage level
 * IV entered 4 times, III 3 times, II 2 times, I once; each person counted once; filing from April 1;
 * start date October 1 or later; evidence of the wage level).
 * Neither page gave dates for the FY 2028 registration (March 2027), so the post gives none. Update it
 * when USCIS announces them, usually early in the year.
 * Demand: "h1b lottery" 1K–10K a month; "h1b lottery results" and "h1b registration" rising.
 */
import cover from "@/assets/blog/h1b-lottery.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const h1bLottery: BlogPost = {
  slug: "h1b-lottery",
  title: "H-1B lottery: how registration and the wage-weighted selection work",
  seoTitle: "H-1B Lottery: Registration, Selection and Results",
  description:
    "How the H-1B lottery works now: employer registration in March, the selection weighted by wage level, what each result means, and what happens if you're picked.",
  topic: "Employment-based",
  published: "2026-12-01",
  author: "karthik",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A young woman at a desk looks up hopefully beside a laptop showing a grid of tiles with a few highlighted, a desk calendar and a cup",
  },
  answer:
    "The H-1B lottery starts with your employer registering you online during a window of at least 14 days, which has been in March. If USCIS gets more registrations than it needs, it runs a selection that is now weighted by wage level: a registration at the highest wage level is entered four times, and one at the lowest is entered once. Only people who are selected can have a cap petition filed, starting April 1. USCIS hadn't announced the dates for the next registration when we checked on December 1, 2026.",
  takeaways: [
    "Your employer registers you. You can't enter the lottery yourself.",
    "Since the fiscal year 2027 season, selection is **weighted by wage level**: level IV counts 4 times, III 3 times, II 2 times, I once.",
    "Each person is counted once toward the cap, however many employers register them.",
    "The last registration window ran March 4 to March 19, 2026. Dates for the next one weren't posted on December 1, 2026.",
    "If selected, the employer can file from April 1 with a start date of October 1 or later.",
  ],
  sections: [
    {
      id: "how-it-works",
      heading: "How the H-1B lottery works",
      blocks: [
        "Each fiscal year there are 65,000 regular H-1B numbers, plus 20,000 for people with a master's degree or higher from a U.S. school. Demand is far above that, so USCIS chooses who can file.",
        {
          kind: "steps",
          items: [
            {
              title: "Your employer registers you online",
              text: "The employer, or its attorney, submits a registration for you in a USCIS organizational account and pays the registration fee. The fee is on USCIS's [fee schedule](https://www.uscis.gov/g-1055).",
            },
            {
              title: "USCIS runs the selection",
              text: "It happens after the registration period closes, so registering on the first day gives no advantage.",
            },
            {
              title: "The employer gets the result",
              text: "If you're selected, every employer that registered you receives a selection notice in its account.",
            },
            {
              title: "The employer files the petition",
              text: "Only a selected person can have an H-1B cap petition filed. USCIS begins accepting them on April 1.",
            },
          ],
        },
      ],
    },
    {
      id: "weighted",
      heading: "The wage-weighted selection",
      blocks: [
        { kind: "callout", tone: "info", title: "DOL raises the wage levels on February 9, 2027", text: "A Department of Labor final rule raises all four OEWS wage levels from February 9, 2027. USCIS hadn't said by December 11, 2026 whether the FY 2028 registration will use the new levels. See [the new H-1B wage levels](/blog/h1b-prevailing-wage-levels-2027)." },
        "USCIS says that starting with the fiscal year 2027 season it uses a weighted selection that favors higher-skilled and higher-paid workers, while keeping a chance for every wage level. On the registration, the employer gives the highest Occupational Employment and Wage Statistics (OEWS) wage level that your offered pay meets or beats for the job and location.",
        {
          kind: "table",
          caption: "How many times a registration is entered in the selection",
          head: ["Wage level of the job offer", "Entries in the selection pool"],
          rows: [
            ["Level IV (highest)", "4"],
            ["Level III", "3"],
            ["Level II", "2"],
            ["Level I (entry)", "1"],
          ],
          note: "Source: USCIS, [H-1B cap season](https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-cap-season). Each unique person is counted only once toward the cap.",
        },
        [
          "**The level has to be real.** The employer attests that it is offering a salary at or above the wage level on the registration, and must send evidence for that level with the petition.",
          "**The petition must match.** USCIS says the petition must contain the same identifying and position information as the selected registration, including the same occupation code.",
          "**More entries isn't a guarantee.** A level IV registration has four chances in the pool, not a reserved place.",
        ],
      ],
    },
    {
      id: "dates",
      heading: "Dates",
      blocks: [
        {
          kind: "table",
          caption: "H-1B cap timeline",
          head: ["Step", "Last season (fiscal year 2027)", "Next season (fiscal year 2028)"],
          rows: [
            ["Registration opens", "Noon Eastern, March 4, 2026", "Not announced on December 1, 2026"],
            ["Registration closes", "5 p.m. Eastern, March 19, 2026", "Not announced"],
            ["Petitions can be filed", "From April 1, 2026", "From April 1, 2027, if selected"],
            ["Earliest start date", "October 1, 2026", "October 1, 2027"],
          ],
          note: "Source: USCIS, [H-1B electronic registration process](https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process). USCIS says the registration period lasts at least 14 calendar days each year. We'll add the new dates when USCIS posts them.",
        },
        "A petition can't be filed more than 6 months before the requested start date, and USCIS rejects petitions that ask for a start date of “as soon as possible”.",
      ],
    },
    {
      id: "results",
      heading: "What each result means",
      blocks: [
        "Results appear in the employer's USCIS account, not in Case Status Online. Ask your employer or its attorney.",
        {
          kind: "table",
          caption: "H-1B registration statuses",
          head: ["Status", "What USCIS says it means"],
          rows: [
            ["Submitted", "The registration has been submitted and is eligible for selection."],
            ["Selected", "Selected to file an H-1B cap petition."],
            ["Not Selected", "Not eligible to file an H-1B cap petition based on this registration."],
            ["Denied", "The registration was found invalid, for example for duplicate registrations or invalid passport information."],
            ["Invalidated - Failed Payment", "The payment method was declined, not reconciled or otherwise invalid."],
          ],
          note: "Source: USCIS, H-1B electronic registration process. A registration can stay “Submitted” for months, because USCIS doesn't mark the rest as not selected until it has determined the cap was reached.",
        },
        "Once a petition is filed, it gets a receipt number you can follow. See [how to check your H-1B case status](/blog/h1b-case-status).",
      ],
    },
    {
      id: "numbers",
      heading: "How many people register",
      blocks: [
        {
          kind: "table",
          caption: "H-1B registrations and selections by cap year",
          head: ["Cap fiscal year", "Eligible registrations", "Selected registrations"],
          rows: [
            ["2021", "269,424", "124,415"],
            ["2022", "301,447", "131,924"],
            ["2023", "474,421", "127,600"],
            ["2024", "758,994", "188,400"],
            ["2025", "470,342", "135,137"],
            ["2026", "343,981", "120,141"],
          ],
          note: "Source: USCIS, H-1B electronic registration process. USCIS hadn't added fiscal year 2027 figures to this chart when we checked.",
        },
        "For fiscal year 2026 USCIS counted about 339,000 unique people registered by about 57,600 employers, an average of 1.01 registrations per person. These are past counts under the old, unweighted selection. They don't tell you your chance under the weighted one.",
      ],
    },
    {
      id: "mistakes",
      heading: "Mistakes that remove a registration",
      blocks: [
        [
          "**Two registrations from one employer.** An employer may submit only one registration per person per year. If it submits more, USCIS invalidates all of that employer's registrations for the person.",
          "**Several employers are fine.** Different employers can each register you, as long as each offer is a real job and they aren't working together to raise your chances.",
          "**Wrong passport details.** Each registration must have your valid passport or travel document information. Entries like “NA” or “00000” make it invalid.",
          "**Wrong account type.** USCIS says employers need an organizational account. An individual applicant account can't submit registrations.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "The $100,000 payment",
          text: "USCIS says the $100,000 payment from the September 2025 proclamation, which a September 2026 proclamation extended until September 21, 2027, applies to certain petitions for people who are outside the United States without a valid H-1B visa. It also reports that a federal court vacated its guidance on the payment on June 8, 2026, that it is complying with that order, and that it still plans to collect the payment if the order is lifted. If you'd be hired from abroad, ask the employer how it plans for this. Separately, DHS proposed on August 25, 2026 a $103,265 fee on every cap-subject H-1B petition. It's only a proposal: it isn't final and nobody pays it today. We'll update this page if that changes.",
        },
      ],
    },
    {
      id: "not-selected",
      heading: "If you're not selected",
      blocks: [
        [
          "**Students on OPT** can keep working on OPT or a STEM OPT extension and try again next year. See [STEM OPT extension](/blog/stem-opt-extension-2026).",
          "**Cap-exempt employers** such as universities and nonprofit research organizations can file H-1B petitions without the lottery.",
          "**Watch the status.** A registration stays “Submitted” until USCIS has determined the cap was reached, so “Submitted” after the first results isn't a final no.",
        ],
      ],
    },
  ],
  faq: [
    {
      q: "When is the H-1B lottery in 2027?",
      a: "USCIS hadn't announced the dates when we checked on December 1, 2026. The last registration window ran from March 4 to March 19, 2026, and USCIS says the window lasts at least 14 calendar days.",
    },
    {
      q: "Is the H-1B lottery still random?",
      a: "It's now a weighted selection. Starting with the fiscal year 2027 season, a registration at wage level IV is entered 4 times, level III 3 times, level II 2 times and level I once.",
    },
    {
      q: "Can I register myself for the H-1B lottery?",
      a: "No. A prospective employer or its attorney submits the registration and pays the fee.",
    },
    {
      q: "Can more than one employer register me?",
      a: "Yes, if each has a real job offer for you. You're counted once in the selection. A single employer may submit only one registration for you.",
    },
    {
      q: "How do I know if I was selected?",
      a: "The result shows in your employer's USCIS account as Selected or Not Selected. It doesn't appear in Case Status Online, so ask your employer or its attorney.",
    },
    {
      q: "What happens after I'm selected?",
      a: "Your employer can file an H-1B cap petition for you, starting April 1, with a start date of October 1 or later.",
    },
  ],
  sources: [STATUS_SRC.h1bProclamationExtension, STATUS_SRC.h1bCapFeeProposal, STATUS_SRC.h1bRegistration, STATUS_SRC.h1bCapSeason, STATUS_SRC.h1b, STATUS_SRC.fees],
  links: [
    { href: "/blog/h1b-prevailing-wage-levels-2027", label: "New H-1B and PERM wage levels from February 9, 2027" },
    { href: "/blog/h1b-case-status", label: "H-1B case status: how to check it" },
    { href: "/blog/h1b-transfer", label: "H-1B transfer: when you can start the new job" },
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/blog/stem-opt-extension-2026", label: "STEM OPT extension in 2026" },
  ],
};
