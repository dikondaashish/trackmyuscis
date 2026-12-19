/**
 * Official sources shared by the status-check posts (I-751, N-400, I-130, H-1B, appointments) and, from
 * 2026-12-01, the I-485, EAD, H-1B layoff and citizenship test posts (each post's header lists what
 * was read that day). The first group was read on 2026-11-28. Processing times come from our saved copy of USCIS's tool
 * (src/lib/processing-times-data/2026-11-24.json: published November 20, 2026, checked November 24; posts
 * with processing times were updated to 2026-12-19.json, published December 15, 2026, on December 19).
 * Fees for I-751, I-130 and I-129 were NOT on the form pages (they point to the fee schedule), so the
 * posts link to the schedule instead of quoting a number. The N-400 fee is on its page.
 */
export const STATUS_SRC = {
  caseStatus: { label: "USCIS: Checking your case status online", href: "https://www.uscis.gov/tools/checking-your-case-status-online" },
  times: { label: "USCIS: Check case processing times", href: "https://egov.uscis.gov/processing-times/" },
  fees: { label: "USCIS: Fee schedule (Form G-1055)", href: "https://www.uscis.gov/g-1055" },
  h1bProclamationExtension: {
    label: "Federal Register: Proclamation 11069, extending the H-1B entry restriction to September 21, 2027 (91 FR 60497)",
    href: "https://www.federalregister.gov/documents/2026/09/23/2026-19554/restriction-on-entry-of-certain-nonimmigrant-workers",
  },
  biometricFeeRule: {
    label: "Federal Register: 9-11 Response and Biometric Entry-Exit Fee for H-1B and L-1 Visas, final rule effective September 9, 2026 (91 FR 51360)",
    href: "https://www.federalregister.gov/documents/2026/08/10/2026-16231/9-11-response-and-biometric-entry-exit-fee-for-h-1b-and-l-1-visas",
  },
  h1bCapFeeProposal: {
    label: "Federal Register: Fee for Certain H-1B Petitions, proposed rule (91 FR 54817)",
    href: "https://www.federalregister.gov/documents/2026/08/25/2026-17324/fee-for-certain-h-1b-petitions",
  },
  contactCenter: { label: "USCIS: Contact Center", href: "https://www.uscis.gov/contactcenter" },
  i751: { label: "USCIS: Form I-751, Petition to Remove Conditions on Residence", href: "https://www.uscis.gov/i-751" },
  conditional: {
    label: "USCIS: Conditional permanent residence",
    href: "https://www.uscis.gov/green-card/after-we-grant-your-green-card/conditional-permanent-residence",
  },
  n400: { label: "USCIS: Form N-400, Application for Naturalization", href: "https://www.uscis.gov/n-400" },
  tenSteps: {
    label: "USCIS: 10 steps to naturalization",
    href: "https://www.uscis.gov/citizenship/learn-about-citizenship/10-steps-to-naturalization",
  },
  i130: { label: "USCIS: Form I-130, Petition for Alien Relative", href: "https://www.uscis.gov/i-130" },
  h1b: { label: "USCIS: H-1B specialty occupations", href: "https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations" },
  i129: { label: "USCIS: Form I-129, Petition for a Nonimmigrant Worker", href: "https://www.uscis.gov/i-129" },
  premium: {
    label: "USCIS: How do I request premium processing?",
    href: "https://www.uscis.gov/forms/all-forms/how-do-i-request-premium-processing",
  },
  h1bRegistration: {
    label: "USCIS: H-1B electronic registration process",
    href: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process",
  },
  fieldOffices: { label: "USCIS: Field offices", href: "https://www.uscis.gov/about-us/find-a-uscis-office/field-offices" },
  appointment: { label: "USCIS: Request an appointment", href: "https://my.uscis.gov/en/appointment/v2" },
  i485: { label: "USCIS: Form I-485, Application to Register Permanent Residence or Adjust Status", href: "https://www.uscis.gov/i-485" },
  adjustment: {
    label: "USCIS: Adjustment of status",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/adjustment-of-status",
  },
  filingCharts: {
    label: "USCIS: Adjustment of status filing charts from the Visa Bulletin",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin",
  },
  i765: { label: "USCIS: Form I-765, Application for Employment Authorization", href: "https://www.uscis.gov/i-765" },
  eRequest: { label: "USCIS: e-Request self-service tools", href: "https://egov.uscis.gov/e-request/Intro.do" },
  afterTermination: {
    label: "USCIS: Options for nonimmigrant workers following termination of employment (archived page, last updated January 24, 2025)",
    href: "https://www.uscis.gov/archive/options-for-nonimmigrant-workers-following-termination-of-employment-0",
  },
  gracePeriodRule: {
    label: "eCFR: 8 CFR 214.1(l), period of stay and the 60-day grace period",
    href: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/section-214.1",
  },
  studyForTest: {
    label: "USCIS: Study for the test",
    href: "https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test",
  },
  interviewAndTest: {
    label: "USCIS: The naturalization interview and test",
    href: "https://www.uscis.gov/citizenship/learn-about-citizenship/the-naturalization-interview-and-test",
  },
  civics128: {
    label: "USCIS: 128 civics questions and answers, 2025 version (PDF)",
    href: "https://www.uscis.gov/sites/default/files/document/questions-and-answers/2025-Civics-Test-128-Questions-and-Answers.pdf",
  },
  testExceptions: { label: "USCIS: Exceptions and accommodations", href: "https://www.uscis.gov/citizenship/exceptions-and-accommodations" },
  testUpdates: { label: "USCIS: Civics test updates", href: "https://www.uscis.gov/citizenship/testupdates" },
  i131: { label: "USCIS: Form I-131, Application for Travel Documents, Parole Documents, and Arrival/Departure Records", href: "https://www.uscis.gov/i-131" },
  travelDocuments: {
    label: "USCIS: Travel documents",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/travel-documents",
  },
  extensionWorkRule: {
    label: "eCFR: 8 CFR 274a.12(b)(20), working up to 240 days while an extension is pending",
    href: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-274a/subpart-B/section-274a.12",
  },
  ceremonies: {
    label: "USCIS: Naturalization ceremonies",
    href: "https://www.uscis.gov/citizenship/learn-about-citizenship/naturalization-ceremonies",
  },
  consular: {
    label: "USCIS: Consular processing",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/consular-processing",
  },
  nvcTimeframes: {
    label: "U.S. Department of State: NVC timeframes",
    href: "https://travel.state.gov/content/travel/en/us-visas/immigrate/nvc-timeframes.html",
  },
  nvcProcessing: {
    label: "U.S. Department of State: Step 2, begin National Visa Center processing",
    href: "https://travel.state.gov/content/travel/en/us-visas/immigrate/the-immigrant-visa-process/step-1-submit-a-petition/step-2-begin-nvc-processing.html",
  },
  ceac: { label: "U.S. Department of State: Consular Electronic Application Center (CEAC)", href: "https://ceac.state.gov" },
  h1bCapSeason: {
    label: "USCIS: H-1B cap season",
    href: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-cap-season",
  },
  permTimes: { label: "U.S. Department of Labor: Foreign labor certification processing times", href: "https://flag.dol.gov/processingtimes" },
  cbpI94: { label: "U.S. Customs and Border Protection: Arrival/Departure Forms: I-94 and I-94W", href: "https://www.cbp.gov/travel/international-visitors/i-94" },
  i94Site: { label: "U.S. Customs and Border Protection: I-94 website", href: "https://i94.cbp.dhs.gov/home" },
  immediateRelatives: {
    label: "USCIS: Green card for immediate relatives of U.S. citizen",
    href: "https://www.uscis.gov/green-card/green-card-eligibility/green-card-for-immediate-relatives-of-us-citizen",
  },
  i864: { label: "USCIS: Form I-864, Affidavit of Support", href: "https://www.uscis.gov/i-864" },
  removeConditionsMarriage: {
    label: "USCIS: Remove conditions on permanent residence based on marriage",
    href: "https://www.uscis.gov/green-card/after-we-grant-your-green-card/conditional-permanent-residence/remove-conditions-on-permanent-residence-based-on-marriage",
  },
  fiance: {
    label: "USCIS: Visas for fiancé(e)s of U.S. citizens",
    href: "https://www.uscis.gov/family/family-of-us-citizens/visas-for-fiancees-of-us-citizens",
  },
  i129f: { label: "USCIS: Form I-129F, Petition for Alien Fiancé(e)", href: "https://www.uscis.gov/i-129f" },
  replaceCard: {
    label: "USCIS: Replace your green card",
    href: "https://www.uscis.gov/green-card/after-we-grant-your-green-card/replace-your-green-card",
  },
};

/** The four steps every status-check post starts with. */
export const checkSteps = (form: string, who = "you") => ({
  kind: "steps" as const,
  items: [
    {
      title: "Find your receipt number",
      text: `It's on the receipt notice (Form I-797C) USCIS sent ${who} after accepting the ${form}: three letters and 10 numbers, such as IOE0912345678. USCIS says to leave out dashes but keep any other characters, including asterisks. [What is a receipt number?](/answers/what-is-a-uscis-receipt-number)`,
    },
    {
      title: "Enter it in Case Status Online",
      text: "USCIS's tool shows the last action taken on your case and the next steps, if there are any.",
    },
    {
      title: "Or sign in to a USCIS online account",
      text: "USCIS says a free account shows up to the last five actions on your case.",
    },
    {
      title: "Keep it in one place",
      text: `[Track your case](/#track) in a free TrackMyUSCIS account to follow your ${form} status and read what each message means in plain words.`,
    },
  ],
});
