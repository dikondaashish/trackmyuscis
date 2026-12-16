/**
 * Official sources for the Form I-983 posts, all read 2026-12-16 (Study in the States pages
 * last updated May 7, 2026; the employer reporting page September 18, 2023; site visits May 25,
 * 2023; the SEVIS Help Hub STEM OPT page July 27, 2026). Facts behind them:
 * - Employers complete Sections 3 to 6; an Official with Signatory Authority signs Sections 4
 *   and 6 (the same person or not); students may not complete their own Sections 3 to 6.
 * - The employer signs the student's 12-month and final self-evaluations; each is due no later
 *   than 10 days after its period ends (or after training ends early).
 * - Material changes (EIN change from restructuring, pay cut not tied to hours, a big drop in
 *   hours or under 20 a week, changed commitments or goals) need a modified I-983, given to the
 *   DSO at the earliest opportunity.
 * - Employers report a termination or departure to the DSO within five business days (email is
 *   fine). DHS gives at least 48 hours' notice of a site visit, none when it follows a complaint.
 * - The DSO needs the completed, signed form before recommending STEM OPT, reviews it for
 *   completeness (not outside research or technical judgment), keeps every version and the final
 *   one with the concluding evaluation for three years after the extension ends.
 * - Validation reports at 6, 12, 18 and 24 months confirm name, address, employer and job
 *   status; SEVP's pages say nothing about electronic signatures.
 */
export const I983_SRC = {
  overview: { label: "Study in the States (DHS): Form I-983 overview", href: "https://studyinthestates.dhs.gov/students/form-i-983-overview" },
  students: { label: "Study in the States (DHS): Students and the Form I-983", href: "https://studyinthestates.dhs.gov/students/students-and-the-form-i-983" },
  employers: { label: "Study in the States (DHS): Employers and the Form I-983", href: "https://studyinthestates.dhs.gov/students/employers-and-the-form-i-983" },
  dsos: { label: "Study in the States (DHS): DSOs and the Form I-983", href: "https://studyinthestates.dhs.gov/schools/dsos-and-the-form-i-983" },
  reporting: {
    label: "Study in the States (DHS): Employers' STEM OPT reporting requirements",
    href: "https://studyinthestates.dhs.gov/stem-opt-hub/for-employers/employers-stem-opt-reporting-requirements",
  },
  siteVisits: { label: "Study in the States (DHS): Employer site visits", href: "https://studyinthestates.dhs.gov/stem-opt-hub/for-employers/employer-site-visits" },
  sevisStem: {
    label: "SEVIS Help Hub (DHS): F-1 STEM OPT extension",
    href: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/f-1-stem-optional-practical-training-opt-extension",
  },
  form: { label: "ICE: Form I-983, Training Plan for STEM OPT Students (PDF)", href: "https://www.ice.gov/doclib/sevis/pdf/i983.pdf" },
};
