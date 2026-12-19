/**
 * Official sources shared by the student and OPT posts. All checked 2026-11-24; the rule alert and eCFR link 2026-12-03.
 * Facts behind them (keep in sync when they change):
 * - USCIS processing times: I-765, category (c)(3), Service Center Operations: 80% within 6.5 months (rechecked 2026-12-19).
 * - Fee calculator: I-765 $520 paper / $470 online; I-907 for OPT and STEM OPT $1,780.
 * - Premium fee alert: I-765 OPT premium went from $1,685 to $1,780 on March 1, 2026.
 * - I-765 page: a Nov 16, 2026 court order vacated the fixed-admission-period rule (it had been postponed
 *   on Sept 14); DHS disagrees and is "contemplating next steps". USCIS uses the previous rules and the
 *   08/21/25 edition of Form I-765. The eCFR's current 214.2 still shows the vacated text, so
 *   `regulation` points at the August 11, 2026 version, the last one before the rule.
 * - Federal Register: OPT fee proposal (Oct 8, 2026, $70,000 initial / $30,000 subsequent, paid by
 *   schools, comments closed Nov 9, 2026); EAD automatic-extension rule final Oct 14, 2026 (renewal EADs
 *   under 8 CFR 274a.13(d); it doesn't mention STEM OPT).
 */
export const OPT_SRC = {
  times: { label: "USCIS: Check case processing times", href: "https://egov.uscis.gov/processing-times/" },
  opt: {
    label: "USCIS: Optional Practical Training (OPT) for F-1 students",
    href: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-opt-for-f-1-students",
  },
  stem: {
    label: "USCIS: Optional Practical Training extension for STEM students",
    href: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-extension-for-stem-students-stem-opt",
  },
  i765: { label: "USCIS: Form I-765, Application for Employment Authorization", href: "https://www.uscis.gov/i-765" },
  fees: { label: "USCIS: Fee calculator (Form G-1055 fee schedule)", href: "https://www.uscis.gov/feecalculator" },
  premium: {
    label: "USCIS: How do I request premium processing?",
    href: "https://www.uscis.gov/forms/all-forms/how-do-i-request-premium-processing",
  },
  premiumFeeAlert: {
    label: "USCIS: USCIS to increase premium processing fees (January 9, 2026)",
    href: "https://www.uscis.gov/newsroom/alerts/uscis-to-increase-premium-processing-fees",
  },
  sevpOpt: {
    label: "Study in the States (DHS): F-1 optional practical training",
    href: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/f-1-optional-practical-training-opt",
  },
  unemploymentCounter: {
    label: "Study in the States (DHS): SEVIS unemployment counter",
    href: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/unemployment-counter",
  },
  regulation: {
    label: "eCFR: 8 CFR 214.2(f), academic students (August 11, 2026 version, the rules in force after the court order)",
    href: "https://www.ecfr.gov/on/2026-08-11/title-8/section-214.2#p-214.2(f)",
  },
  feeProposal: {
    label: "Federal Register: Optional Practical Training Fees, proposed rule (October 8, 2026)",
    href: "https://www.federalregister.gov/documents/2026/10/08/2026-20660/optional-practical-training-fees",
  },
  fixedAdmissionRule: {
    label: "Federal Register: Fixed time period of admission for students, final rule (July 17, 2026; vacated November 16, 2026)",
    href: "https://www.federalregister.gov/documents/2026/07/17/2026-14439/establishing-a-fixed-time-period-of-admission-and-an-extension-of-stay-procedure-for-nonimmigrant",
  },
  eadRule: {
    label: "Federal Register: Removal of automatic extensions for certain EADs, final rule (October 14, 2026)",
    href: "https://www.federalregister.gov/documents/2026/10/14/2026-20955/removal-of-automatic-extensions-for-certain-employment-authorization-documents",
  },
  h4ead: {
    label: "USCIS: Employment authorization for certain H-4 dependent spouses",
    href: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/employment-authorization-for-certain-h-4-dependent-spouses",
  },
  autoExtension: {
    label: "USCIS: Automatic EAD extension (archived page with the October 30, 2025 alert)",
    href: "https://www.uscis.gov/working-in-the-united-states/information-for-employers-and-employees/automatic-employment-authorization-document-ead-extension",
  },
  iceTravel: { label: "ICE: Travel for F and M students", href: "https://www.ice.gov/sevis/travel" },
  stemCip: {
    label: "Study in the States (DHS): Eligible CIP codes for the STEM OPT extension",
    href: "https://studyinthestates.dhs.gov/stem-opt-hub/additional-resources/eligible-cip-codes-for-the-stem-opt-extension",
  },
  stemList: { label: "ICE: STEM Designated Degree Program List (PDF)", href: "https://www.ice.gov/doclib/sevis/pdf/stemList2024.pdf" },
  stemUpdate2024: {
    label: "Federal Register: Update to the DHS STEM Designated Degree Program List (July 23, 2024)",
    href: "https://www.federalregister.gov/documents/2024/07/23/2024-16127/update-to-the-department-of-homeland-security-stem-designated-degree-program-list",
  },
  stemUpdate2023: {
    label: "Federal Register: Update to the DHS STEM Designated Degree Program List (July 12, 2023)",
    href: "https://www.federalregister.gov/documents/2023/07/12/2023-14807/update-to-the-department-of-homeland-security-stem-designated-degree-program-list",
  },
  h1bModernization: {
    label: "Federal Register: Modernizing H-1B requirements, final rule (December 18, 2024), including cap-gap",
    href: "https://www.federalregister.gov/documents/2024/12/18/2024-29354/modernizing-h-1b-requirements-providing-flexibility-in-the-f-1-program-and-program-improvements",
  },
  stemPendingRegulation: {
    label: "eCFR: 8 CFR 274a.12(b)(6)(iv), work authorization while a STEM OPT extension is pending",
    href: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-274a/subpart-B/section-274a.12",
  },
  sevpStem: {
    label: "Study in the States (DHS): F-1 STEM OPT extension in SEVIS",
    href: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/f-1-stem-optional-practical-training-opt-extension",
  },
  m274Students: {
    label: "USCIS: Handbook for Employers (M-274), 7.4.2 F-1 and M-1 nonimmigrant students",
    href: "https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/70-evidence-of-employment-authorization-for-certain-categories/74-exchange-visitors-and-students/742-f-1-and-m-1-nonimmigrant-students",
  },
  expedite: { label: "USCIS: Expedite requests", href: "https://www.uscis.gov/forms/filing-guidance/expedite-requests" },
  caseInquiry: { label: "USCIS: e-Request self-service tools", href: "https://egov.uscis.gov/e-request/Intro.do" },
};
