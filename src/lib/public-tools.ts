/**
 * The public tool pages added on 2026-12-05 (dashboard tools with their own indexed page). One list
 * feeds each page's metadata and share image, the sitemap, llms.txt and site search.
 */
export const TOOLS_CHECKED = "2026-12-05";

export type PublicTool = {
  path: string;
  /** The page's h1 and schema name. */
  name: string;
  /** The <title>, phrased the way people search (under ~60 characters). */
  seoTitle: string;
  /** Meta description, 140–160 characters. */
  description: string;
  /** One line for the share image. */
  og: string;
  /** The llms.txt line after the link. */
  llms: string;
  /** Extra words site search matches on. */
  keywords: string;
  /** ISO date the page was last checked, when it isn't TOOLS_CHECKED. */
  updated?: string;
};

export const PUBLIC_TOOLS = {
  capGap: {
    path: "/h1b-cap-gap-calculator",
    name: "H-1B cap-gap calculator",
    seoTitle: "H-1B Cap-Gap Calculator: OPT to H-1B Dates",
    description:
      "See whether the H-1B cap-gap lets you keep working after OPT or STEM OPT ends, and until when, from your OPT end date, H-1B start date and filing date.",
    og: "Whether the cap-gap keeps you working after OPT, and until when.",
    llms: "Enter an OPT or STEM OPT end date, the H-1B start date and (if filed) the petition filing date to see whether the cap-gap extension lets an F-1 student keep working (filed while OPT is valid), only stay (filed in the 60 days after OPT) or doesn't apply, and when it ends: the H-1B start date or April 1 of that fiscal year, whichever is earlier.",
    keywords: "cap gap cap-gap extension opt to h1b f-1 stem opt october 1 april 1 i-20 change of status work authorization",
  },
  grace: {
    path: "/h1b-grace-period-calculator",
    name: "H-1B 60-day grace period calculator",
    seoTitle: "H-1B 60-Day Grace Period Calculator After a Layoff",
    description:
      "Find the last day of your H-1B, L-1 or O-1 60-day grace period after a layoff or job loss, cut short by your I-94 date, and what has to happen before it.",
    og: "The last day of your 60-day grace period after a layoff.",
    llms: "Enter the last day of an H-1B, L-1 or O-1 job and the I-94 date to get the last day of the grace period under 8 CFR 214.1(l)(2): up to 60 consecutive days from the day after the job ended, or the I-94 date if earlier, once per validity period, no work; it covers H-4 and L-2 dependents.",
    keywords: "h1b grace period 60 days layoff laid off job loss termination l-1 o-1 h-4 i-94 new employer transfer change of status",
  },
  sixYears: {
    path: "/h1b-6-year-limit-calculator",
    name: "H-1B 6-year limit calculator",
    seoTitle: "H-1B 6-Year Limit Calculator: Max-Out Date and AC21",
    description:
      "Find when your six years in H-1B end, adding back time outside the U.S. and counting L-1 time, and whether PERM or an I-140 lets you extend past them.",
    og: "When your six years in H-1B end, and how to go past them.",
    llms: "Enter the first day in H-1B status, days outside the U.S. (trips over 24 hours, which can be recaptured) and days in L status to get the six-year max-out date under 8 CFR 214.2(h)(13)(iii), the date PERM or an I-140 must be filed by for 1-year extensions (365 days before the extension takes effect), and whether an approved I-140 allows 3-year extensions.",
    keywords: "h1b 6 year limit max out six years recapture time outside ac21 extension 7th year perm i-140 365 days 3 year extension",
  },
  unemployment: {
    path: "/opt-unemployment-calculator",
    name: "OPT unemployment day counter",
    seoTitle: "OPT Unemployment Day Counter: 90 and 150 Days",
    description:
      "Count OPT or STEM OPT unemployment days the way SEVIS does, every day without a job since your OPT start, and see how many of the 90 or 150 days are left.",
    og: "How many of your 90 (or 150) OPT unemployment days are left.",
    llms: "Enter the OPT start date (on the EAD) and each job's dates to count unemployment days the way SEVIS does: every day, weekends included, from the OPT start date with no job, against the limit of 90 days on post-completion OPT or 150 in total with the STEM extension; shows days left and the day the limit is reached.",
    keywords: "opt unemployment days 90 days 150 days stem opt sevis counter unemployed days left f-1 job gap",
  },
  stem: {
    path: "/stem-opt-cip-code-checker",
    name: "STEM OPT CIP code checker",
    seoTitle: "STEM OPT CIP Code Checker: Is My Degree STEM?",
    description:
      "Check whether your degree's CIP code is on the DHS STEM Designated Degree Program List for the 24-month STEM OPT extension, by code or by field name.",
    og: "Whether your degree's CIP code is on the DHS STEM list.",
    llms: "Enter a six-digit CIP code from a Form I-20, or search by field name, to see whether it is on the DHS STEM Designated Degree Program List (540 codes, last updated July 22, 2024); every code in the 14, 26, 27 and 40 series counts.",
    keywords:
      "stem cip code list stem designated degree program list stem opt eligible degree i-20 major cip 11.0701 computer science data science",
  },
  wait: {
    path: "/green-card-wait-time-calculator",
    name: "Green card wait time estimate",
    seoTitle: "Green Card Wait Time Calculator by Priority Date",
    description:
      "Get a rough green card wait for your priority date, category and country, from how fast the Visa Bulletin's final action date has moved since 2023.",
    og: "A rough green card wait from your priority date.",
    llms: "Enter a family or employment category, country of chargeability and priority date to get a rough wait range: how far the date is behind the newest Final Action Date and how fast that cut-off moved since January 2023 and over the last 2 years. It is an estimate from past movement only, not a prediction.",
    keywords: "green card wait time priority date estimate visa bulletin eb2 india eb3 f2a f4 how long backlog final action date",
  },
  fees: {
    path: "/uscis-fee-calculator",
    name: "USCIS fee calculator",
    seoTitle: "USCIS Fee Calculator: Filing Fees by Form",
    description:
      "Add up USCIS filing fees for your forms, paper or online, from the current USCIS Fee Schedule (G-1055): I-130, I-485, I-765, N-400 and more.",
    og: "Add up USCIS filing fees for the forms you're filing.",
    llms: "Pick forms (I-130, I-485, I-765, I-131, N-400, I-129, I-140, I-751, I-90) and how each is filed to get the total filing fee from the USCIS Fee Schedule (Form G-1055), including added fees such as the Asylum Program Fee where they apply.",
    keywords: "uscis fees fee calculator filing fee cost i-130 i-485 i-765 n-400 i-90 i-751 i-129 i-140 g-1055 how much",
  },
  formFill: {
    path: "/forms/i-765/fill",
    name: "Fill in Form I-765 online",
    seoTitle: "Fill Out Form I-765 Online, Free: OPT, STEM OPT, H-4 EAD",
    description:
      "Answer plain questions and download the official Form I-765 filled in, ready to sign and mail. Free for OPT, STEM OPT, (c)(9) green card and H-4 EAD.",
    og: "Plain questions in, the official Form I-765 filled in and ready to sign.",
    llms: "Free with an account. Answer plain questions and download the official USCIS Form I-765 (edition 08/21/25) with the answers typed in, ready to print, sign by hand and mail, plus an answers sheet listing every answer by form item for people who file online and a list of what to send for their category. Covers four eligibility categories: (c)(3)(B) post-completion OPT, (c)(3)(C) STEM OPT extension, (c)(9) pending green card application (Form I-485) and (c)(26) H-4 spouse of an H-1B worker. Answers can be filled in from saved documents, stay behind the person's Documents passcode and are deleted after 90 days; the Social Security number is typed at download and never saved. It fills in the form only: no legal advice, and nothing is filed for the person.",
    keywords: "i-765 online fill out form i-765 work permit ead application opt stem opt c3b c3c c9 c26 h-4 ead form filler prepare i-765 pdf",
    updated: "2026-12-14",
  },
  i983: {
    path: "/forms/i-983",
    name: "Form I-983: the STEM OPT training plan",
    seoTitle: "Form I-983: STEM OPT Training Plan and Evaluations",
    description:
      "What Form I-983 is, who fills in each section, when the 12-month and final evaluations are due, and which changes need a new plan. Checked against SEVP.",
    og: "Who fills in each section, and when the evaluations are due.",
    llms: "ICE Form I-983 (edition 7/16), the training plan every STEM OPT student and employer complete before the DSO recommends the 24-month extension in SEVIS. Explains who fills in which part (the student Section 1, the employer Sections 3 to 6, both the training plan in Section 5), what the employer must do (E-Verify, an EIN, at least 20 hours a week of paid work, pay like similar U.S. workers), the 12-month and final self-evaluations (due to the DSO within 10 days after each period ends, signed by the employer), the final evaluation within 10 days of leaving a job, a new I-983 for each new employer, the 6-month validation reports, and the changes that need a modified plan. Checked against SEVP's Study in the States pages.",
    keywords: "i-983 i983 form i-983 training plan stem opt training plan sevp ice form 12 month evaluation final evaluation self evaluation material change modified plan new employer dso validation report",
    updated: "2026-12-14",
  },
  i983Fill: {
    path: "/forms/i-983/fill",
    name: "Fill in Form I-983 online",
    seoTitle: "Fill Out Form I-983 Online, Free: STEM OPT Training Plan",
    description:
      "Answer plain questions, invite your employer to add their part, and download the official Form I-983 filled in. Free, with help for each training plan box.",
    og: "Plain questions in, the official Form I-983 filled in, with your employer's part.",
    llms: "Free with an account. A STEM OPT student answers plain questions and downloads the official ICE Form I-983 (edition 7/16) with the answers typed in, ready to sign by hand, or online where the school accepts electronic signatures (a typed name, optionally drawn, with a signature record page; a change to the answers voids the signature). Each training plan box (Section 5) has a one-line hint, an example and a count of what fits for the employer; longer answers continue on attached pages. The student fills in Section 1; the employer completes Sections 3 to 6 (SEVP says students can't), either through a link the student sends (by email, or copied) with no account needed, or by hand. The employer never sees the student's SEVIS ID, work permit or school details, and an employer who signs in with their work email sees every student's form in one place. Later, the 12-month and final self-evaluations are written on page 5, with optional email reminders a week before each one and each 6-month report to the DSO is due, and the plan can be updated or started again for a new employer. Answers can be filled in from a saved I-20 and work permit, stay behind the person's Documents passcode and are kept until 90 days after the STEM OPT end date. It fills in the form only: no legal advice, and nothing is sent to the school or the government.",
    keywords: "i-983 online fill out form i-983 i983 pdf filler stem opt training plan example sample goals and objectives employer oversight measures and assessments self evaluation employer link",
    updated: "2026-12-16",
  },
} satisfies Record<string, PublicTool>;

export const PUBLIC_TOOL_LIST: PublicTool[] = Object.values(PUBLIC_TOOLS);
