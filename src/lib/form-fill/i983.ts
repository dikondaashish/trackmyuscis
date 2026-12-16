/**
 * Form I-983, the Training Plan for STEM OPT Students (ICE form, edition 7/16): the questions,
 * their checks and how each answer is written on the official PDF. Safe in the browser (no
 * pdf-lib here; the server fills the file in i983-pdf.ts).
 *
 * Phase 1 (docs/i983-plan.md): the student fills in everything they can. Section 1 is the
 * student's and is required. The employer's parts (Sections 3 to 6, the training plan in
 * Section 5) are drafted by the student when they know the answers; anything left empty stays
 * blank on the form for the employer to complete before signing. Dates next to signatures and
 * the evaluation page's signature dates are never filled: they are written when the form is signed.
 *
 * Phase 3: the 12-month and final self-evaluations on page 5, written by the student and signed
 * by the student and the employer, and a new plan when the student changes employers.
 *
 * Field names were checked on a rendered 7/16 page. A new edition means: prepare the PDF
 * (scripts/prepare-uscis-form.py), check FIELDS again and run tests/form-fill.
 *
 * No imports with "@/": the tests load this file directly.
 */

import { checkDate, digits, fits, formDate, isDate, isEmail, need, tidy, US_STATES, type Problems, type YesNo } from "./common.ts";

export const I983_EDITION = "7/16";
export const I983_TEMPLATE = "src/assets/forms/i-983-7-16.pdf";

export type DegreeLevel = "" | "bachelor" | "master" | "doctoral";
export const DEGREE_LEVELS: Record<Exclude<DegreeLevel, "">, string> = { bachelor: "Bachelor's", master: "Master's", doctoral: "Doctoral" };

/** The four Section 5 boxes plus the optional remarks, in form order. */
export const PLAN_KEYS = ["role", "goals", "oversight", "measures", "remarks"] as const;
export type PlanKey = (typeof PLAN_KEYS)[number];

export type I983Answers = {
  // Section 1 (the student)
  family: string;
  given: string;
  email: string;
  school: string;
  /** "yes" when the STEM degree is from the school recommending STEM OPT. */
  sameSchool: YesNo;
  degreeSchool: string;
  schoolCode: string;
  dsoName: string;
  dsoEmail: string;
  dsoPhone: string;
  /** The 10 digits after "N". */
  sevis: string;
  major: string;
  /** Classification of Instructional Programs code, like 11.0701. */
  cip: string;
  degreeLevel: DegreeLevel;
  dateAwarded: string;
  priorDegree: YesNo;
  /** The card number on the current work permit (EAD), 3 letters and 10 digits. */
  eadNumber: string;
  periodFrom: string;
  periodTo: string;
  // Section 3 (employer information; may be left for the employer)
  employer: string;
  website: string;
  ein: string;
  street: string;
  suite: string;
  city: string;
  state: string;
  zip: string;
  employees: string;
  naics: string;
  hours: string;
  startDate: string;
  salary: string;
  otherComp: string[];
  // Section 5 site and official, and who signs Sections 4 and 6
  siteSame: YesNo;
  siteName: string;
  siteAddress: string;
  officialName: string;
  officialTitle: string;
  officialEmail: string;
  officialPhone: string;
  signerSame: YesNo;
  signerName: string;
  signerTitle: string;
  // Section 5 training plan
  role: string;
  goals: string;
  oversight: string;
  measures: string;
  remarks: string;
  // Page 5, the self-evaluations (Phase 3). Dates left empty use the suggestion in evalPeriods.
  midFrom: string;
  midTo: string;
  midText: string;
  finalFrom: string;
  finalTo: string;
  finalText: string;
};

export const MAX_OTHER_COMP = 4;

export function emptyI983(): I983Answers {
  return {
    family: "",
    given: "",
    email: "",
    school: "",
    sameSchool: "",
    degreeSchool: "",
    schoolCode: "",
    dsoName: "",
    dsoEmail: "",
    dsoPhone: "",
    sevis: "",
    major: "",
    cip: "",
    degreeLevel: "",
    dateAwarded: "",
    priorDegree: "",
    eadNumber: "",
    periodFrom: "",
    periodTo: "",
    employer: "",
    website: "",
    ein: "",
    street: "",
    suite: "",
    city: "",
    state: "",
    zip: "",
    employees: "",
    naics: "",
    hours: "",
    startDate: "",
    salary: "",
    otherComp: [],
    siteSame: "",
    siteName: "",
    siteAddress: "",
    officialName: "",
    officialTitle: "",
    officialEmail: "",
    officialPhone: "",
    signerSame: "",
    signerName: "",
    signerTitle: "",
    role: "",
    goals: "",
    oversight: "",
    measures: "",
    remarks: "",
    midFrom: "",
    midTo: "",
    midText: "",
    finalFrom: "",
    finalTo: "",
    finalText: "",
  };
}

/** Section 1, the student's own answers: what a plan for a new employer keeps. */
export const STUDENT_KEYS = [
  "family",
  "given",
  "email",
  "school",
  "sameSchool",
  "degreeSchool",
  "schoolCode",
  "dsoName",
  "dsoEmail",
  "dsoPhone",
  "sevis",
  "major",
  "cip",
  "degreeLevel",
  "dateAwarded",
  "priorDegree",
  "eadNumber",
  "periodFrom",
  "periodTo",
] as const satisfies readonly (keyof I983Answers)[];

/** A fresh plan for a new employer: the student's own answers stay, everything about the old job goes. */
export function newEmployerPlan(a: I983Answers): I983Answers {
  return { ...emptyI983(), ...Object.fromEntries(STUDENT_KEYS.map((k) => [k, a[k]])) };
}

/** About how many characters fit in one Section 5 box at the size we print (measured on the 7/16 PDF). */
export const BOX_FITS = 1000;

/** How long a written answer may be. Section 5 runs on to a continuation page past what fits in the box. */
export const LIMITS = {
  short: 80,
  name: 60,
  email: 80,
  plan: 4000,
  remarks: 2000,
  evaluation: 4000,
} as const;

/** About how many characters fit in an evaluation box on page 5 (measured on the 7/16 PDF). */
export const EVAL_FITS = 2000;

/**
 * Saved answers can come from an older version of this file or from anywhere: keep only known
 * keys with the right types, so every other function can trust the shape.
 */
export function cleanI983(raw: unknown): I983Answers {
  const base = emptyI983();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? tidy(v).slice(0, max) : "");
  const pick = <T extends string>(v: unknown, allowed: readonly T[]): T | "" => (allowed.includes(v as T) ? (v as T) : "");
  const out: I983Answers = { ...base };
  for (const key of Object.keys(base) as (keyof I983Answers)[]) {
    const v = r[key];
    switch (key) {
      case "sameSchool":
      case "priorDegree":
      case "siteSame":
      case "signerSame":
        out[key] = pick(v, ["yes", "no"] as const);
        break;
      case "degreeLevel":
        out.degreeLevel = pick(v, ["bachelor", "master", "doctoral"] as const);
        break;
      case "otherComp":
        out.otherComp = Array.isArray(v) ? v.slice(0, MAX_OTHER_COMP).map((c) => str(c, LIMITS.short)) : [];
        break;
      case "role":
      case "goals":
      case "oversight":
      case "measures":
        out[key] = str(v, LIMITS.plan);
        break;
      case "remarks":
        out.remarks = str(v, LIMITS.remarks);
        break;
      case "midText":
      case "finalText":
        out[key] = str(v, LIMITS.evaluation);
        break;
      default:
        out[key] = str(v, 200);
    }
  }
  return out;
}

// ── Dates ────────────────────────────────────────────────────────────────────────────────

/** The day after a date: the STEM OPT period starts the day after the current OPT ends. */
export function dayAfter(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** A date `days` later (or earlier, when negative). */
export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (!iso || Number.isNaN(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The last day of a 24-month STEM OPT period that starts on `from` (24 months, less one day). */
export const stemEnd = (from: string) => monthsEnd(from, 24);

/** The last day of a period of `months` months that starts on `from` (less one day). */
export function monthsEnd(from: string, months: number) {
  const d = new Date(`${from}T00:00:00Z`);
  if (!from || Number.isNaN(d.getTime())) return "";
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  // Keep the same day of the month, or the month's last day when it is shorter.
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

// ── Steps ────────────────────────────────────────────────────────────────────────────────

export type StepId = "student" | "school" | "degree" | "period" | "employer" | "job" | "site" | PlanKey;
export type Step = { id: StepId; title: string; employer?: boolean };

/** The screens, in order. `employer` marks screens the employer can complete instead. */
export const I983_STEPS: Step[] = [
  { id: "student", title: "Your name and email" },
  { id: "school", title: "Your school and DSO" },
  { id: "degree", title: "Your STEM degree" },
  { id: "period", title: "Dates you're asking for" },
  { id: "employer", title: "Your employer", employer: true },
  { id: "job", title: "Your job", employer: true },
  { id: "site", title: "Where you work and who signs", employer: true },
  { id: "role", title: "Your role", employer: true },
  { id: "goals", title: "Goals and objectives", employer: true },
  { id: "oversight", title: "How you're supervised", employer: true },
  { id: "measures", title: "How progress is measured", employer: true },
  { id: "remarks", title: "Anything else (optional)", employer: true },
];

export const stepsFor = () => I983_STEPS;

// ── Checks ───────────────────────────────────────────────────────────────────────────────

/** A work permit (EAD) card number: 3 letters, 10 digits. */
export const EAD_CARD = /^[A-Z]{3}\d{10}$/;
/** The SEVIS school code on the I-20, with its 3-digit suffix: 15 letters and numbers, like NYC214F00639000. */
export const SCHOOL_CODE = /^[A-Z0-9]{15}$/;
const CIP = /^\d{2}\.\d{4}$/;
const EIN = /^\d{2}-?\d{7}$/;
const optional = (v: string) => !v.trim();

function phone(p: Problems, key: string, v: string, required: boolean) {
  if (optional(v)) {
    if (required) p[key] = "Enter a phone number.";
  } else if (digits(v).length < 10 || digits(v).length > 15) p[key] = "Enter a phone number with the area code.";
}
function email(p: Problems, key: string, v: string, required: boolean) {
  if (optional(v)) {
    if (required) p[key] = "Enter an email address.";
  } else if (!isEmail(v)) p[key] = "Enter a valid email address.";
  fits(p, key, v, LIMITS.email);
}

export function checkStep(id: StepId, a: I983Answers): Problems {
  const p: Problems = {};
  switch (id) {
    case "student":
      need(p, "family", a.family, "Enter your family name (surname).");
      need(p, "given", a.given, "Enter your given name.");
      fits(p, "family", a.family, LIMITS.name);
      fits(p, "given", a.given, LIMITS.name);
      email(p, "email", a.email, true);
      break;
    case "school":
      need(p, "school", a.school, "Enter the school recommending your STEM OPT.");
      fits(p, "school", a.school, LIMITS.short);
      if (!a.sameSchool) p.sameSchool = "Choose yes or no.";
      if (a.sameSchool === "no") {
        need(p, "degreeSchool", a.degreeSchool, "Enter the school where you earned your STEM degree.");
        fits(p, "degreeSchool", a.degreeSchool, LIMITS.short);
      }
      if (!SCHOOL_CODE.test(a.schoolCode.trim().toUpperCase())) p.schoolCode = "Enter the 15-character school code from your I-20, like NYC214F00639000.";
      need(p, "dsoName", a.dsoName, "Enter your DSO's name.");
      fits(p, "dsoName", a.dsoName, LIMITS.name);
      email(p, "dsoEmail", a.dsoEmail, true);
      phone(p, "dsoPhone", a.dsoPhone, true);
      break;
    case "degree":
      if (digits(a.sevis).length !== 10) p.sevis = "Enter the 10 digits after the N.";
      need(p, "major", a.major, "Enter your major.");
      fits(p, "major", a.major, LIMITS.name);
      if (!CIP.test(a.cip.trim())) p.cip = "Enter the 6-digit CIP code, like 11.0701.";
      if (!a.degreeLevel) p.degreeLevel = "Choose your degree.";
      checkDate(p, "dateAwarded", a.dateAwarded, "Enter the date your degree was awarded.");
      if (!a.priorDegree) p.priorDegree = "Choose yes or no.";
      if (!EAD_CARD.test(a.eadNumber.trim().toUpperCase())) p.eadNumber = "Enter the card number from your work permit: 3 letters and 10 digits.";
      break;
    case "period":
      checkDate(p, "periodFrom", a.periodFrom, "Enter the first day of your STEM OPT.");
      checkDate(p, "periodTo", a.periodTo, "Enter the last day of your STEM OPT.");
      if (!p.periodFrom && !p.periodTo) {
        if (a.periodTo <= a.periodFrom) p.periodTo = "The last day must be after the first day.";
        else if (a.periodTo > stemEnd(a.periodFrom)) p.periodTo = "STEM OPT lasts at most 24 months. Check the last day.";
      }
      break;
    case "employer":
      fits(p, "employer", a.employer, LIMITS.short);
      fits(p, "website", a.website, LIMITS.short);
      if (!optional(a.ein) && !EIN.test(a.ein.trim())) p.ein = "An EIN has 9 digits, like 12-3456789.";
      fits(p, "street", a.street, LIMITS.short);
      fits(p, "suite", a.suite, 20);
      fits(p, "city", a.city, LIMITS.name);
      if (a.state && !(US_STATES as readonly string[]).includes(a.state)) p.state = "Choose the state.";
      if (!optional(a.zip) && !/^\d{5}$/.test(a.zip.trim())) p.zip = "Enter the 5-digit ZIP code.";
      break;
    case "job":
      checkDate(p, "startDate", a.startDate, "", false);
      if (!optional(a.hours) && (!/^\d{1,3}$/.test(a.hours.trim()) || Number(a.hours) < 20 || Number(a.hours) > 80)) {
        p.hours = "STEM OPT needs at least 20 hours a week. Enter a number from 20 to 80.";
      }
      if (!optional(a.salary) && !digits(a.salary)) p.salary = "Enter the yearly salary in U.S. dollars.";
      if (!optional(a.employees) && !/^[\d,]+$/.test(a.employees.trim())) p.employees = "Enter a number.";
      if (!optional(a.naics) && !/^\d{2,6}$/.test(a.naics.trim())) p.naics = "A NAICS code has 2 to 6 digits.";
      a.otherComp.forEach((c, i) => fits(p, `otherComp.${i}`, c, LIMITS.short));
      break;
    case "site":
      if (a.siteSame === "no") {
        fits(p, "siteName", a.siteName, LIMITS.short);
        fits(p, "siteAddress", a.siteAddress, LIMITS.short);
      }
      fits(p, "officialName", a.officialName, LIMITS.name);
      fits(p, "officialTitle", a.officialTitle, LIMITS.name);
      email(p, "officialEmail", a.officialEmail, false);
      phone(p, "officialPhone", a.officialPhone, false);
      if (a.signerSame === "no") {
        fits(p, "signerName", a.signerName, LIMITS.name);
        fits(p, "signerTitle", a.signerTitle, LIMITS.name);
      }
      break;
    case "role":
    case "goals":
    case "oversight":
    case "measures":
      fits(p, id, a[id], LIMITS.plan);
      break;
    case "remarks":
      fits(p, "remarks", a.remarks, LIMITS.remarks);
      break;
  }
  return p;
}

/** The first screen with a problem, or null when every screen is complete. */
export function firstIncomplete(a: I983Answers): StepId | null {
  for (const s of I983_STEPS) if (Object.keys(checkStep(s.id, a)).length) return s.id;
  return null;
}

/**
 * The student's own screens: Section 1 only. SEVP says students may not fill out Sections 3 to 6
 * themselves, so the employer completes those through their link (or by hand).
 */
export const STUDENT_STEPS = I983_STEPS.filter((s) => !s.employer);

/** The first of the student's own screens with a problem, if any. */
export function firstStudentIncomplete(a: I983Answers): StepId | null {
  for (const s of STUDENT_STEPS) if (Object.keys(checkStep(s.id, a)).length) return s.id;
  return null;
}

/** Screens with employer answers still empty, for the review and the "before you hand it in" list. */
export function employerGaps(a: I983Answers): StepId[] {
  const gaps: StepId[] = [];
  if (![a.employer, a.ein, a.street, a.city, a.state, a.zip].every((v) => v.trim())) gaps.push("employer");
  if (![a.employees, a.naics, a.hours, a.startDate, a.salary].every((v) => v.trim())) gaps.push("job");
  if (![a.officialName, a.officialTitle, a.officialEmail, a.officialPhone].every((v) => v.trim()) || (a.signerSame === "no" && !(a.signerName.trim() && a.signerTitle.trim()))) {
    gaps.push("site");
  }
  for (const k of ["role", "goals", "oversight", "measures"] as const) if (!a[k].trim()) gaps.push(k);
  return gaps;
}

// ── Evaluations (page 5) ─────────────────────────────────────────────────────────────────

export const EVAL_KINDS = ["mid", "final"] as const;
export type EvalKind = (typeof EVAL_KINDS)[number];
export const EVAL_TITLES: Record<EvalKind, string> = { mid: "12-month evaluation", final: "Final evaluation" };
/** Each evaluation goes to the DSO within this many days after the period it covers ends. */
export const EVAL_DUE_DAYS = 10;
export const EVAL_KEYS = {
  mid: { from: "midFrom", to: "midTo", text: "midText" },
  final: { from: "finalFrom", to: "finalTo", text: "finalText" },
} as const satisfies Record<EvalKind, Record<"from" | "to" | "text", keyof I983Answers>>;

type Range = { from: string; to: string };

/**
 * The dates each evaluation covers by default: the first 12 months of the STEM OPT period, then
 * the rest of it. Empty while the period isn't known.
 */
export function evalPeriods(a: I983Answers): Record<EvalKind, Range> {
  const year = monthsEnd(a.periodFrom, 12);
  const midTo = year && a.periodTo && a.periodTo < year ? a.periodTo : year;
  const finalFrom = midTo && a.periodTo > midTo ? dayAfter(midTo) : a.periodFrom;
  return { mid: { from: a.periodFrom, to: midTo }, final: { from: finalFrom, to: a.periodTo } };
}

/** The dates an evaluation covers: the student's own, or the default. */
export function evalRange(a: I983Answers, kind: EvalKind): Range {
  const k = EVAL_KEYS[kind];
  const d = evalPeriods(a)[kind];
  return { from: a[k.from] || d.from, to: a[k.to] || d.to };
}

/** The last day to give an evaluation to the DSO. */
export const evalDue = (to: string) => addDays(to, EVAL_DUE_DAYS);

export function checkEvaluation(kind: EvalKind, a: I983Answers): Problems {
  const p: Problems = {};
  const k = EVAL_KEYS[kind];
  checkDate(p, k.from, a[k.from], "Enter the first day it covers.");
  checkDate(p, k.to, a[k.to], "Enter the last day it covers.");
  if (!p[k.from] && !p[k.to] && a[k.to] <= a[k.from]) p[k.to] = "The last day must be after the first day.";
  need(p, k.text, a[k.text], "Write your evaluation.");
  fits(p, k.text, a[k.text], LIMITS.evaluation);
  return p;
}

/** Reminder emails start this many days before an evaluation's period ends. */
export const REMIND_BEFORE_DAYS = 7;

/** For reminders: the last day each evaluation covers, or null once it's written or while it isn't known. */
export function reminderEnds(a: I983Answers): Record<EvalKind, string | null> {
  const end = (kind: EvalKind) => (a[EVAL_KEYS[kind].text].trim() ? null : evalRange(a, kind).to || null);
  return { mid: end("mid"), final: end("final") };
}

/** Whether to email a reminder today: from a week before the period ends until the evaluation is due, once. */
export function reminderDue(end: string | null, sentAt: string | null, today: string) {
  return !!end && !sentAt && today >= addDays(end, -REMIND_BEFORE_DAYS) && today <= evalDue(end);
}

// ── 6-month validation reports ───────────────────────────────────────────────────────────

/**
 * A STEM OPT student confirms their name, address, employer and job status with the DSO 6, 12,
 * 18 and 24 months after the STEM OPT period starts (SEVP's SEVIS Help Hub, "F-1 STEM OPT
 * Extension"). The school decides how; nothing here is sent to it.
 */
export const REPORT_MONTHS = [6, 12, 18, 24] as const;
export type Report = { months: number; end: string; date: string };

/** Each report: the last day of its six months (`end`) and the day it's due (`date`). Empty while the start isn't known. */
export function reportDates(from: string, to: string): Report[] {
  if (!isDate(from)) return [];
  return REPORT_MONTHS.map((months) => {
    const end = monthsEnd(from, months);
    return { months, end, date: dayAfter(end) };
  }).filter((r) => r.end && (!isDate(to) || r.end <= to));
}

/**
 * The report to email about today, if any: in the same window as the evaluations (a week before
 * its six months end until 10 days after), once. `sentEnd` is the `end` of the last one emailed.
 */
export function reportToRemind(from: string | null, to: string | null, sentEnd: string | null, today: string) {
  return reportDates(from ?? "", to ?? "").find((r) => r.end !== sentEnd && reminderDue(r.end, null, today)) ?? null;
}

/**
 * How long the saved I-983 answers are kept: the evaluations use the same form for the whole
 * STEM OPT period, so until 90 days after it ends; never less than 90 days after the last
 * change, and never more than 3 years.
 */
export function keepI983Until(a: I983Answers, now: Date) {
  const day = 86_400_000;
  const t = now.getTime();
  const end = isDate(a.periodTo) ? Date.parse(`${a.periodTo}T00:00:00Z`) + 90 * day : 0;
  return new Date(Math.min(Math.max(t + 90 * day, end), t + 3 * 365 * day)).toISOString();
}

// ── Writing the answers on the form ──────────────────────────────────────────────────────

/** Every PDF field the fill writes, by section. Checked on a rendered 7/16 page. */
export const FIELDS = {
  // Section 1
  studentName: "Student Name (Surname/Primary Name, Given Name)",
  email: "Student Email Address",
  school: "Name of School Recommending STEM OPT",
  degreeSchool: "Name of School Where STEM Degree Was Earned",
  schoolCode: "SEVIS School Code of School Recommending STEM OPT (including 3 digit suffix)",
  dsoName: "Designated School Official DSO Name",
  dsoEmail: "Designated School Official DSO Email",
  dsoPhone: "Designated School Official DSO Phone Number",
  sevis: "Student SEVIS ID No",
  periodFrom: "STEM OPT Requested Period: From (mm-dd-yyyy)",
  periodTo: "STEM OPT Requested Period: To (mm-dd-yyyy)",
  majorCip: "Qualifying Major and Classification of Instructional Programs CIP Code",
  degreeLevel: "Level/Type of Qualifying Degree",
  dateAwarded: "Date Awarded (mm-dd-yyyy)",
  priorDegree: "Based on Prior Degree?",
  eadNumber: "Employment Authorization Number",
  // Section 2
  studentPrinted: "Printed Name of Student (1)",
  // Section 3
  employer: "Employer Name",
  street: "Street Address",
  suite: "Suite",
  website: "Employer Website URL",
  city: "City",
  state: "State",
  zip: "ZIP Code",
  ein: "Employer ID Number EIN",
  employees: "Number of Full-Time Employees in US",
  naics: "North American Industry Classification System (NAICS) Code",
  hours: "OPT Hours Per Week (must be at least 20 hours/week)",
  startDate: "Start Date of Employment mmddyyyy",
  salary: "Annual Salary in US dollars",
  otherComp: [
    "Other Compensation (Type and Estimated Amount or Value) - 1",
    "Other Compensation (Type and Estimated Amount or Value) - 2",
    "Other Compensation (Type and Estimated Amount or Value) - 3",
    "Other Compensation (Type and Estimated Amount or Value) - 4",
  ],
  // Section 4
  signer4: "Printed Name and Title of Employer Official with Signatory Authority (1)",
  organization: "Printed Name of Employing Organization",
  // Section 5
  studentName5: "Student Name (Surname/Primary Name, Given Name) (2)",
  employer5: "Employer Name (2)",
  siteName: "Site Name",
  siteAddress: "Site Address (Street, City, State, ZIP)",
  officialName: "Name of Official",
  officialTitle: "Official's Title",
  officialEmail: "Official's Email",
  officialPhone: "Official's Phone Number",
  role: "Student Role: Describe the student's role with the employer and how that role is directly related to enhancing the student s knowledge obtained through his or her qualifying STEM degree",
  goals:
    "Goals and Objectives: Describe how the assignment(s) with the employer will help the student achieve his or her specific objectives for work-based learning related to his or her STEM degree. The description must both specify the students goals regarding specific knowledge, skills, or techniques as well as the means by which they will be achieved",
  oversight:
    "Employer Oversight: Explain how the employer provides oversight and supervision of individuals filling positions such as that being filled by the named F1 student. If the employer has a training program or related policy in place that controls such oversight and supervision, please describe",
  measures:
    "Measures and Assessments: Explain how the employer measures and confirms whether individuals filling positions such as that being filled by the named F1 student are acquiring new knowledge and skills. If the employer has a training program or related policy in place that controls such measures and assessments, please describe",
  remarks: "Additional Remarks (Optional) - Provide additional information pertinent to the Plan",
  // Section 6
  signer6: "Printed Name and Title of Employer Official with Signatory Authority (2)",
  // Page 5, the evaluations
  evaluations: {
    mid: {
      from: "Range of Evaluation Dates - From (mm-dd-yyyy)",
      to: "Range of Evaluation Dates - To (mm-dd-yyyy)",
      text: "Evaluation on Student Progress - Self Evaluation",
      student: "Printed Name of Student (2)",
      official: "Printed Name of Employer Official with Signatory Authority (3)",
    },
    final: {
      from: "Range of Evaluation Dates - From (mm-dd-yyyy) (2)",
      to: "Range of Evaluation Dates - To (mm-dd-yyyy) (2)",
      text: "Final Evaluation on Student Progress - Self-Evaluation",
      student: "Printed Name of Student (3)",
      official: "Printed Name of Employer Official with Signatory Authority (4)",
    },
  },
} as const;

/** What each Section 5 box is called on a continuation page. */
export const PLAN_LABELS: Record<PlanKey, string> = {
  role: "Section 5, Student Role",
  goals: "Section 5, Goals and Objectives",
  oversight: "Section 5, Employer Oversight",
  measures: "Section 5, Measures and Assessments",
  remarks: "Section 5, Additional Remarks",
};
const EVAL_LABELS: Record<EvalKind, string> = { mid: "Evaluation on Student Progress, Self-Evaluation", final: "Final Evaluation on Student Progress, Self-Evaluation" };

export type I983Values = {
  /** Field name → text. */
  text: Record<string, string>;
  checks: string[];
  /** Section 5 boxes that may run on to a continuation page: field name → its label and full text. */
  long: Record<string, { label: string; text: string }>;
  /** Printed at the top of a continuation page, so a loose page can be matched to the form. */
  header: string;
};

const studentLine = (a: I983Answers) => (a.family.trim() && a.given.trim() ? `${a.family.trim().toUpperCase()}, ${a.given.trim()}` : "");
const printedName = (a: I983Answers) => [a.given, a.family].map((s) => s.trim()).filter(Boolean).join(" ");
const money = (v: string) => (digits(v) ? `$${Number(digits(v)).toLocaleString("en-US")}` : "");
const einText = (v: string) => (digits(v).length === 9 ? `${digits(v).slice(0, 2)}-${digits(v).slice(2)}` : v.trim());

export function employerAddress(a: I983Answers) {
  const street = [a.street, a.suite ? `Suite ${a.suite}` : ""].map((s) => s.trim()).filter(Boolean).join(", ");
  const place = [a.city.trim(), [a.state, a.zip].map((s) => s.trim()).filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return [street, place].filter(Boolean).join(", ");
}

/** The person who signs Sections 4 and 6, as "Name, Title". */
export function signerLine(a: I983Answers) {
  const [name, title] = a.signerSame === "no" ? [a.signerName, a.signerTitle] : [a.officialName, a.officialTitle];
  return [name, title].map((s) => s.trim()).filter(Boolean).join(", ");
}
const signerName = (a: I983Answers) => (a.signerSame === "no" ? a.signerName : a.officialName).trim();

/** Everything the PDF gets, by field name. Pure, so the tests can check it without a PDF. */
export function i983Values(a: I983Answers): I983Values {
  const text: Record<string, string> = {};
  const checks: string[] = [];
  const long: I983Values["long"] = {};
  const t = (field: string, value: string) => (text[field] = value.trim());

  // Section 1
  t(FIELDS.studentName, studentLine(a));
  t(FIELDS.email, a.email);
  t(FIELDS.school, a.school);
  t(FIELDS.degreeSchool, a.sameSchool === "no" ? a.degreeSchool : a.school);
  t(FIELDS.schoolCode, a.schoolCode.toUpperCase());
  t(FIELDS.dsoName, a.dsoName);
  t(FIELDS.dsoEmail, a.dsoEmail);
  t(FIELDS.dsoPhone, a.dsoPhone);
  t(FIELDS.sevis, digits(a.sevis) ? `N${digits(a.sevis)}` : "");
  t(FIELDS.periodFrom, formDate(a.periodFrom, "-"));
  t(FIELDS.periodTo, formDate(a.periodTo, "-"));
  t(FIELDS.majorCip, [a.major, a.cip].map((s) => s.trim()).filter(Boolean).join(", "));
  t(FIELDS.degreeLevel, a.degreeLevel ? DEGREE_LEVELS[a.degreeLevel] : "");
  t(FIELDS.dateAwarded, formDate(a.dateAwarded, "-"));
  if (a.priorDegree === "yes") checks.push(FIELDS.priorDegree);
  t(FIELDS.eadNumber, a.eadNumber.toUpperCase());
  // Section 2: the printed name; the signature and its date are written by hand.
  t(FIELDS.studentPrinted, printedName(a));

  // Section 3
  t(FIELDS.employer, a.employer);
  t(FIELDS.street, a.street);
  t(FIELDS.suite, a.suite);
  t(FIELDS.website, a.website);
  t(FIELDS.city, a.city);
  t(FIELDS.state, a.state);
  t(FIELDS.zip, a.zip);
  t(FIELDS.ein, einText(a.ein));
  t(FIELDS.employees, a.employees);
  t(FIELDS.naics, a.naics);
  t(FIELDS.hours, a.hours);
  t(FIELDS.startDate, formDate(a.startDate, "-"));
  t(FIELDS.salary, money(a.salary));
  a.otherComp.slice(0, MAX_OTHER_COMP).forEach((c, i) => t(FIELDS.otherComp[i], c));

  // Section 4: name and title of the signing official, and the organization.
  t(FIELDS.signer4, signerLine(a));
  t(FIELDS.organization, a.employer);

  // Section 5
  t(FIELDS.studentName5, studentLine(a));
  t(FIELDS.employer5, a.employer);
  t(FIELDS.siteName, a.siteSame === "no" ? a.siteName : a.employer);
  t(FIELDS.siteAddress, a.siteSame === "no" ? a.siteAddress : employerAddress(a));
  t(FIELDS.officialName, a.officialName);
  t(FIELDS.officialTitle, a.officialTitle);
  t(FIELDS.officialEmail, a.officialEmail);
  t(FIELDS.officialPhone, a.officialPhone);
  for (const k of PLAN_KEYS) if (a[k].trim()) long[FIELDS[k]] = { label: PLAN_LABELS[k], text: a[k].trim() };

  // Section 6
  t(FIELDS.signer6, signerLine(a));

  // Page 5: only the evaluations written so far, with their printed names. The dates next to
  // the signatures stay blank.
  for (const kind of EVAL_KINDS) {
    const body = a[EVAL_KEYS[kind].text].trim();
    if (!body) continue;
    const f = FIELDS.evaluations[kind];
    const r = evalRange(a, kind);
    t(f.from, formDate(r.from, "-"));
    t(f.to, formDate(r.to, "-"));
    t(f.student, printedName(a));
    t(f.official, signerName(a));
    long[f.text] = { label: EVAL_LABELS[kind], text: body };
  }

  for (const k of Object.keys(text)) if (!text[k]) delete text[k];
  const sevis = digits(a.sevis) ? ` · SEVIS ID N${digits(a.sevis)}` : "";
  return { text, checks, long, header: `Student: ${studentLine(a)}${sevis}` };
}

// ── The answers, section by section, for the review screen ───────────────────────────────

export type SheetRow = { item: string; label: string; value: string; step: StepId };

/** Each answer next to its section on the form, in form order. Empty employer answers say who completes them. */
export function i983Sheet(a: I983Answers): SheetRow[] {
  const left = (v: string) => v.trim() || "";
  const row = (item: string, label: string, value: string, step: StepId): SheetRow => ({ item, label, value, step });
  return [
    row("Section 1", "Your name", [a.given, a.family].map((s) => s.trim()).filter(Boolean).join(" "), "student"),
    row("Section 1", "Email", a.email, "student"),
    row("Section 1", "School recommending STEM OPT", a.school, "school"),
    row("Section 1", "School where you earned the degree", a.sameSchool === "no" ? a.degreeSchool : a.sameSchool === "yes" ? `${a.school} (the same school)` : "", "school"),
    row("Section 1", "SEVIS school code", a.schoolCode.toUpperCase(), "school"),
    row("Section 1", "DSO", [a.dsoName, a.dsoEmail, a.dsoPhone].map((s) => s.trim()).filter(Boolean).join(" · "), "school"),
    row("Section 1", "SEVIS ID", digits(a.sevis) ? `N${digits(a.sevis)}` : "", "degree"),
    row("Section 1", "Major and CIP code", [a.major, a.cip].map((s) => s.trim()).filter(Boolean).join(", "), "degree"),
    row("Section 1", "Degree", a.degreeLevel ? DEGREE_LEVELS[a.degreeLevel] : "", "degree"),
    row("Section 1", "Date awarded", formDate(a.dateAwarded, "-"), "degree"),
    row("Section 1", "Based on a prior degree", a.priorDegree === "yes" ? "Yes" : a.priorDegree === "no" ? "No" : "", "degree"),
    row("Section 1", "Work permit card number", a.eadNumber.toUpperCase(), "degree"),
    row("Section 1", "STEM OPT period", a.periodFrom && a.periodTo ? `${formDate(a.periodFrom, "-")} to ${formDate(a.periodTo, "-")}` : "", "period"),
    row("Section 3", "Employer", left(a.employer), "employer"),
    row("Section 3", "Website", left(a.website), "employer"),
    row("Section 3", "EIN", left(einText(a.ein)), "employer"),
    row("Section 3", "Address", left(employerAddress(a)), "employer"),
    row("Section 3", "Full-time employees in the U.S.", left(a.employees), "job"),
    row("Section 3", "NAICS code", left(a.naics), "job"),
    row("Section 3", "Hours per week", left(a.hours), "job"),
    row("Section 3", "Start date", formDate(a.startDate, "-"), "job"),
    row("Section 3", "Yearly salary", money(a.salary), "job"),
    row("Section 3", "Other compensation", a.otherComp.filter((c) => c.trim()).join("; "), "job"),
    row("Section 5", "Work site", a.siteSame === "no" ? [a.siteName, a.siteAddress].map((s) => s.trim()).filter(Boolean).join(", ") : a.siteSame === "yes" ? "The employer's address" : "", "site"),
    row("Section 5", "Supervisor", [a.officialName, a.officialTitle, a.officialEmail, a.officialPhone].map((s) => s.trim()).filter(Boolean).join(" · "), "site"),
    row("Sections 4 and 6", "Signs for the employer", signerLine(a), "site"),
    row("Section 5", "Student role", a.role.trim(), "role"),
    row("Section 5", "Goals and objectives", a.goals.trim(), "goals"),
    row("Section 5", "Employer oversight", a.oversight.trim(), "oversight"),
    row("Section 5", "Measures and assessments", a.measures.trim(), "measures"),
    row("Section 5", "Additional remarks", a.remarks.trim(), "remarks"),
  ];
}
