import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyI983, type I983Answers } from "../../src/lib/form-fill/i983.ts";
import {
  asAnswers,
  checkEmployerStep,
  cleanEmployer,
  EMPLOYER_KEYS,
  EMPLOYER_STEPS,
  firstEmployerIncomplete,
  mergeEmployer,
  pickEmployer,
  studentName,
} from "../../src/lib/form-fill/i983-share.ts";

/** Made-up answers. No real person's data. */
const student: Partial<I983Answers> = {
  family: "Tester",
  given: "Sample",
  email: "sample@example.com",
  school: "Example State University",
  schoolCode: "HOU214F00123000",
  dsoName: "Jordan Example",
  sevis: "0012345678",
  eadNumber: "SRC2690012345",
};
const employer: Partial<I983Answers> = {
  employer: "Example Labs Inc",
  ein: "12-3456789",
  street: "100 Example St",
  city: "Austin",
  state: "TX",
  zip: "78701",
  employees: "250",
  naics: "541511",
  hours: "40",
  startDate: "2026-08-01",
  salary: "85000",
  siteSame: "yes",
  officialName: "Alex Manager",
  officialTitle: "Engineering Manager",
  officialEmail: "alex@example.com",
  officialPhone: "512-555-0101",
  signerSame: "yes",
  role: "Software engineer on the data platform team.",
  goals: "Own one production service.",
  oversight: "Weekly 1:1s.",
  measures: "Quarterly reviews.",
};
const draft = (over: Partial<I983Answers> = {}): I983Answers => ({ ...emptyI983(), ...student, ...over });

test("the employer's part never holds Section 1", () => {
  const part = pickEmployer(draft(employer));
  for (const key of ["family", "given", "email", "school", "schoolCode", "dsoName", "dsoEmail", "sevis", "eadNumber", "periodFrom", "cip"]) {
    assert.ok(!(key in part), `${key} must not reach the employer`);
  }
  assert.equal(part.employer, "Example Labs Inc");
  // Anything sent from the employer page is cleaned to the employer's keys only.
  const sent = cleanEmployer({ ...employer, sevis: "9999999999", family: "Changed", extra: "x" });
  assert.deepEqual(Object.keys(sent).sort(), [...EMPLOYER_KEYS].sort());
});

test("the employer must complete every required answer, screen by screen", () => {
  assert.equal(firstEmployerIncomplete(asAnswers(cleanEmployer({}))), "employer");
  assert.equal(firstEmployerIncomplete(asAnswers(cleanEmployer(employer))), null);
  assert.ok(checkEmployerStep("job", asAnswers(cleanEmployer({ ...employer, hours: "" }))).hours);
  assert.ok(checkEmployerStep("site", asAnswers(cleanEmployer({ ...employer, signerSame: "no" }))).signerName);
  assert.ok(checkEmployerStep("goals", asAnswers(cleanEmployer({ ...employer, goals: "" }))).goals);
  // Remarks stay optional.
  assert.deepEqual(checkEmployerStep("remarks", asAnswers(cleanEmployer(employer))), {});
  assert.deepEqual(EMPLOYER_STEPS, ["employer", "job", "site", "role", "goals", "oversight", "measures", "remarks"]);
});

test("adding the employer's answers keeps the student's own and replaces the drafts", () => {
  const merged = mergeEmployer(draft({ employer: "Student's guess", hours: "20" }), cleanEmployer(employer));
  assert.equal(merged.employer, "Example Labs Inc");
  assert.equal(merged.hours, "40");
  assert.equal(merged.sevis, "0012345678");
  assert.equal(merged.family, "Tester");
  assert.equal(studentName(merged), "Sample Tester");
});
