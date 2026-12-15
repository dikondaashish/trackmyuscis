/**
 * Form I-983 phase 2: what the employer sees and completes through their link
 * (docs/i983-plan.md). Only the employer sections (3, 4, 6), the Section 5 site, official and
 * training plan, and the student's name. Never Section 1: the student's SEVIS ID, work permit
 * number, school and DSO stay with the student.
 *
 * A link can also ask the employer official to sign one of the student's evaluations (purpose
 * "mid" or "final"). That link holds only the student's name, the evaluation and who signs.
 *
 * Pure and safe in the browser. No imports with "@/": the tests load this file directly.
 */

import { need, type Problems } from "./common.ts";
import { checkStep, cleanI983, emptyI983, EVAL_KEYS, evalRange, I983_STEPS, type EvalKind, type I983Answers, type StepId } from "./i983.ts";

/** How long an employer link works. */
export const SHARE_DAYS = 30;
/** How many links a student can make in a day (sent or copied). */
export const SHARES_PER_DAY = 5;

export const EMPLOYER_KEYS = [
  "employer",
  "website",
  "ein",
  "street",
  "suite",
  "city",
  "state",
  "zip",
  "employees",
  "naics",
  "hours",
  "startDate",
  "salary",
  "otherComp",
  "siteSame",
  "siteName",
  "siteAddress",
  "officialName",
  "officialTitle",
  "officialEmail",
  "officialPhone",
  "signerSame",
  "signerName",
  "signerTitle",
  "role",
  "goals",
  "oversight",
  "measures",
  "remarks",
] as const satisfies readonly (keyof I983Answers)[];

export type EmployerKey = (typeof EMPLOYER_KEYS)[number];
export type EmployerAnswers = Pick<I983Answers, EmployerKey>;

/** The employer's screens, in form order. */
export const EMPLOYER_STEPS = I983_STEPS.filter((s) => s.employer).map((s) => s.id);

/** Only the employer's part of a set of answers. */
export function pickEmployer(a: I983Answers): EmployerAnswers {
  return Object.fromEntries(EMPLOYER_KEYS.map((k) => [k, a[k]])) as EmployerAnswers;
}

/** Cleans anything sent from the employer page to the known employer answers, dropping everything else. */
export const cleanEmployer = (raw: unknown): EmployerAnswers => pickEmployer(cleanI983(raw));

/** The employer's answers as a full set of answers (Section 1 empty), so the same screens and checks work. */
export const asAnswers = (e: EmployerAnswers): I983Answers => ({ ...emptyI983(), ...e });

/** The student's draft with the employer's answers in place of the student's drafts of them. */
export const mergeEmployer = (draft: I983Answers, e: EmployerAnswers): I983Answers => ({ ...draft, ...e });

/**
 * The checks on an employer screen: the same format checks the student gets, and every answer
 * required (the employer is the one who knows them), apart from website, suite, other pay and
 * remarks.
 */
export function checkEmployerStep(id: StepId, a: I983Answers): Problems {
  const p = checkStep(id, a);
  const req = (key: keyof I983Answers & string, message: string) => need(p, key, String(a[key] ?? ""), message);
  switch (id) {
    case "employer":
      req("employer", "Enter the organization's name.");
      req("ein", "Enter the EIN.");
      req("street", "Enter the street address.");
      req("city", "Enter the city.");
      if (!a.state && !p.state) p.state = "Choose the state.";
      req("zip", "Enter the ZIP code.");
      break;
    case "job":
      req("startDate", "Enter the start date.");
      req("hours", "Enter the hours per week.");
      req("salary", "Enter the yearly salary.");
      req("employees", "Enter the number of full-time employees in the U.S.");
      req("naics", "Enter the NAICS code.");
      break;
    case "site":
      if (!a.siteSame) p.siteSame = "Choose yes or no.";
      if (a.siteSame === "no") {
        req("siteName", "Enter the work site's name.");
        req("siteAddress", "Enter the work site's address.");
      }
      req("officialName", "Enter the supervisor's name.");
      req("officialTitle", "Enter the supervisor's job title.");
      req("officialEmail", "Enter the supervisor's email.");
      req("officialPhone", "Enter the supervisor's phone.");
      if (!a.signerSame) p.signerSame = "Choose yes or no.";
      if (a.signerSame === "no") {
        req("signerName", "Enter who signs.");
        req("signerTitle", "Enter their job title.");
      }
      break;
    case "role":
      req("role", "Describe the student's role.");
      break;
    case "goals":
      req("goals", "Describe the goals and how the student will reach them.");
      break;
    case "oversight":
      req("oversight", "Describe how the student is supervised.");
      break;
    case "measures":
      req("measures", "Describe how progress is measured.");
      break;
  }
  return p;
}

/** The first employer screen with a problem, or null when the employer's part is complete. */
export function firstEmployerIncomplete(a: I983Answers): StepId | null {
  for (const id of EMPLOYER_STEPS) if (Object.keys(checkEmployerStep(id, a)).length) return id;
  return null;
}

/** "Sample Tester" from the draft, for the employer page and emails. */
export const studentName = (a: I983Answers) => [a.given, a.family].map((s) => s.trim()).filter(Boolean).join(" ");

// ── Evaluation links ──────────────────────────────────────────────────────────────────────

/** What a link is for: the employer's part of the plan, or signing one evaluation. */
export type SharePurpose = "plan" | EvalKind;
export const SHARE_PURPOSES = ["plan", "mid", "final"] as const satisfies readonly SharePurpose[];
export const isEvalPurpose = (p: SharePurpose): p is EvalKind => p !== "plan";

/**
 * What an evaluation link keeps: the student's name, that evaluation's dates (as printed) and
 * text, and who signs for the employer. Exactly what the employer's signature covers, plus the
 * names to check it against, so its fingerprint matches the student's saved answers.
 */
export function pickEvaluation(a: I983Answers, kind: EvalKind): Partial<I983Answers> {
  const k = EVAL_KEYS[kind];
  const r = evalRange(a, kind);
  return {
    family: a.family,
    given: a.given,
    [k.from]: r.from,
    [k.to]: r.to,
    [k.text]: a[k.text],
    officialName: a.officialName,
    signerSame: a.signerSame,
    signerName: a.signerName,
  };
}

/** An evaluation link's saved answers, cleaned, as a full set of answers (everything else empty). */
export const cleanEvaluation = (raw: unknown, kind: EvalKind): I983Answers => ({ ...emptyI983(), ...pickEvaluation(cleanI983(raw), kind) });
