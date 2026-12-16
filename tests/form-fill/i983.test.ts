import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  checkEvaluation,
  checkStep,
  cleanI983,
  dayAfter,
  evalDue,
  evalPeriods,
  evalRange,
  keepI983Until,
  newEmployerPlan,
  reminderDue,
  reportDates,
  reportToRemind,
  reminderEnds,
  emptyI983,
  employerGaps,
  FIELDS,
  firstIncomplete,
  firstStudentIncomplete,
  STUDENT_STEPS,
  I983_TEMPLATE,
  i983Sheet,
  i983Values,
  stemEnd,
  type I983Answers,
} from "../../src/lib/form-fill/i983.ts";
import { fillI983 } from "../../src/lib/form-fill/i983-pdf.ts";
import { prefillI983 } from "../../src/lib/form-fill/i983-prefill.ts";

const template = readFileSync(I983_TEMPLATE);

/** Made-up answers. No real person's data. */
function student(over: Partial<I983Answers> = {}): I983Answers {
  return {
    ...emptyI983(),
    family: "Tester",
    given: "Sample",
    email: "sample@example.com",
    school: "Example State University",
    sameSchool: "yes",
    schoolCode: "hou214f00123000",
    dsoName: "Jordan Example",
    dsoEmail: "dso@example.edu",
    dsoPhone: "512-555-0100",
    sevis: "N0012345678",
    major: "Computer Science",
    cip: "11.0701",
    degreeLevel: "master",
    dateAwarded: "2026-05-15",
    priorDegree: "no",
    eadNumber: "src2690012345",
    periodFrom: "2027-07-01",
    periodTo: "2029-06-30",
    ...over,
  };
}

function full(over: Partial<I983Answers> = {}): I983Answers {
  return student({
    employer: "Example Labs Inc",
    website: "example.com",
    ein: "123456789",
    street: "100 Example St",
    suite: "400",
    city: "Austin",
    state: "TX",
    zip: "78701",
    employees: "250",
    naics: "541511",
    hours: "40",
    startDate: "2026-08-01",
    salary: "85000",
    otherComp: ["Health insurance, about $6,000 a year"],
    siteSame: "yes",
    officialName: "Alex Manager",
    officialTitle: "Engineering Manager",
    officialEmail: "alex@example.com",
    officialPhone: "512-555-0101",
    signerSame: "no",
    signerName: "Pat Signer",
    signerTitle: "HR Director",
    role: "Software engineer on the data platform team, building data pipelines in Python and SQL.",
    goals: "Learn distributed systems design and own one production service.",
    oversight: "Weekly 1:1s with my manager and code review on every change.",
    measures: "Quarterly reviews against written goals.",
    ...over,
  });
}

test("every mapped field exists in the prepared PDF, and none is mapped twice", async () => {
  const form = (await PDFDocument.load(template)).getForm();
  const names: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") names.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(FIELDS);
  for (const name of names) assert.ok(form.getFieldMaybe(name), `missing field ${name}`);
  assert.equal(new Set(names).size, names.length, "a field is mapped twice");
});

test("the student's sections are required; the employer's can be left for the employer", () => {
  assert.equal(firstIncomplete(emptyI983()), "student");
  assert.equal(firstIncomplete(student()), null);
  assert.deepEqual(employerGaps(student()), ["employer", "job", "site", "role", "goals", "oversight", "measures"]);
  assert.deepEqual(employerGaps(full()), []);
});

test("answers that are given are checked", () => {
  assert.ok(checkStep("school", student({ schoolCode: "HOU214F" })).schoolCode);
  assert.ok(checkStep("degree", student({ cip: "11.07" })).cip);
  assert.ok(checkStep("degree", student({ eadNumber: "123" })).eadNumber);
  assert.ok(checkStep("period", student({ periodTo: "2029-07-01" })).periodTo, "more than 24 months");
  assert.ok(checkStep("period", student({ periodTo: "2027-06-30" })).periodTo, "ends before it starts");
  assert.ok(checkStep("job", full({ hours: "15" })).hours);
  assert.ok(checkStep("employer", full({ ein: "12-34" })).ein);
  assert.ok(checkStep("site", full({ officialEmail: "nope" })).officialEmail);
  assert.deepEqual(checkStep("job", student()), {});
});

test("STEM OPT dates: the day after OPT ends, and 24 months less a day", () => {
  assert.equal(dayAfter("2027-06-30"), "2027-07-01");
  assert.equal(stemEnd("2027-07-01"), "2029-06-30");
  assert.equal(stemEnd("2026-03-31"), "2028-03-30");
  assert.equal(stemEnd("2027-02-28"), "2029-02-27");
});

test("cleaning keeps known answers and trims stray commas", () => {
  const a = cleanI983({ ...full(), city: "Austin,", degreeLevel: "phd", otherComp: ["a", "b", "c", "d", "e"], extra: 1 });
  assert.equal(a.city, "Austin");
  assert.equal(a.degreeLevel, "");
  assert.equal(a.otherComp.length, 4);
  assert.ok(!("extra" in a));
  assert.deepEqual(cleanI983(full()), full());
});

test("values: how answers are written on the form", () => {
  const v = i983Values(full());
  assert.equal(v.text[FIELDS.studentName], "TESTER, Sample");
  assert.equal(v.text[FIELDS.studentPrinted], "Sample Tester");
  assert.equal(v.text[FIELDS.sevis], "N0012345678");
  assert.equal(v.text[FIELDS.schoolCode], "HOU214F00123000");
  assert.equal(v.text[FIELDS.degreeSchool], "Example State University");
  assert.equal(v.text[FIELDS.periodFrom], "07-01-2027");
  assert.equal(v.text[FIELDS.majorCip], "Computer Science, 11.0701");
  assert.equal(v.text[FIELDS.ein], "12-3456789");
  assert.equal(v.text[FIELDS.salary], "$85,000");
  assert.equal(v.text[FIELDS.siteName], "Example Labs Inc");
  assert.equal(v.text[FIELDS.siteAddress], "100 Example St, Suite 400, Austin, TX 78701");
  assert.equal(v.text[FIELDS.signer4], "Pat Signer, HR Director");
  assert.equal(v.text[FIELDS.signer6], "Pat Signer, HR Director");
  assert.ok(!v.checks.includes(FIELDS.priorDegree));
  assert.ok(v.long[FIELDS.goals]);
  // Empty employer answers stay blank for the employer to complete.
  assert.equal(i983Values(student()).text[FIELDS.employer], undefined);
});

test("filling the official PDF and reading it back gives the same answers", async () => {
  const values = i983Values(full({ priorDegree: "yes" }));
  const form = (await PDFDocument.load(await fillI983(template, values))).getForm();
  for (const [name, value] of Object.entries(values.text)) assert.equal(form.getTextField(name).getText(), value, name);
  for (const [name, { text }] of Object.entries(values.long)) assert.equal(form.getTextField(name).getText(), text, name);
  assert.ok(form.getCheckBox(FIELDS.priorDegree).isChecked());
  // Dates next to signatures stay blank.
  assert.equal(form.getTextField("Date (mm-dd-yyyy) (1)").getText(), undefined);
  assert.equal(form.getTextField("Date (mm-dd-yyyy) (2)").getText(), undefined);
});

test("a long training plan carries on to a continuation page", async () => {
  const long = Array.from({ length: 30 }, (_, i) => `Goal ${i + 1}: learn and apply one specific skill with my team, measured at each quarterly review.`).join(" ");
  const doc = await PDFDocument.load(await fillI983(template, i983Values(full({ goals: long }))));
  assert.equal(doc.getPageCount(), 6);
  const box = doc.getForm().getTextField(FIELDS.goals).getText() ?? "";
  assert.ok(box.endsWith("(Continued on the attached continuation page.)"));
  assert.ok(box.length < long.length);
  // A short plan adds no page.
  assert.equal((await PDFDocument.load(await fillI983(template, i983Values(full())))).getPageCount(), 5);
});

test("characters the form font can't print don't stop the file", async () => {
  const doc = await PDFDocument.load(await fillI983(template, i983Values(full({ given: "Zoë", role: "Builds tools → for the team ✓, 数据" }))));
  assert.equal(doc.getForm().getTextField(FIELDS.studentPrinted).getText(), "Zoë Tester");
});

test("the review lists every section in form order", () => {
  const rows = i983Sheet(full());
  assert.equal(rows[0].item, "Section 1");
  assert.ok(rows.some((r) => r.label === "Signs for the employer" && r.value === "Pat Signer, HR Director"));
  assert.equal(rows[rows.length - 1].label, "Additional remarks");
});

test("prefill reads the profile, the I-20 and the work permit", () => {
  const { answers, from } = prefillI983(
    [
      { category: "i20", fields: { sevis_id: "N0012345678", school_or_program: "Example State University" }, expiry_date: null },
      { category: "ead_card", fields: { card_number: "SRC 269 001 2345", category: "C03B" }, expiry_date: "2027-06-30" },
    ],
    { firstName: "Sample", lastName: "Tester", email: "sample@example.com" },
  );
  assert.equal(answers.sevis, "0012345678");
  assert.equal(answers.school, "Example State University");
  assert.equal(answers.eadNumber, "SRC2690012345");
  assert.equal(answers.periodFrom, "2027-07-01");
  assert.equal(answers.periodTo, "2029-06-30");
  assert.deepEqual(from, ["your profile", "your I-20", "your work permit"]);
  // A work permit that isn't post-completion OPT gives no STEM OPT dates.
  const other = prefillI983([{ category: "ead_card", fields: { card_number: "SRC2690012345", category: "C09" }, expiry_date: "2027-06-30" }], { firstName: null, lastName: null, email: null });
  assert.equal(other.answers.periodFrom, "");
});

test("evaluations: the first 12 months, then the rest, each due 10 days after", () => {
  const a = full();
  assert.deepEqual(evalPeriods(a), { mid: { from: "2027-07-01", to: "2028-06-30" }, final: { from: "2028-07-01", to: "2029-06-30" } });
  assert.equal(evalDue("2028-06-30"), "2028-07-10");
  // A period shorter than a year has only the final evaluation's dates to go by.
  assert.deepEqual(evalPeriods(full({ periodTo: "2028-01-31" })).final, { from: "2027-07-01", to: "2028-01-31" });
  // The student's own dates win (leaving a job early).
  assert.deepEqual(evalRange(full({ finalTo: "2028-12-15" }), "final"), { from: "2028-07-01", to: "2028-12-15" });
});

test("an evaluation needs its dates and some writing", () => {
  assert.ok(checkEvaluation("mid", full()).midText);
  assert.deepEqual(checkEvaluation("mid", full({ midFrom: "2027-07-01", midTo: "2028-06-30", midText: "Going well." })), {});
  assert.ok(checkEvaluation("final", full({ finalFrom: "2029-01-01", finalTo: "2028-12-31", finalText: "Done." })).finalTo);
});

test("evaluations are printed on page 5 only once written", async () => {
  const blank = i983Values(full());
  assert.equal(blank.text[FIELDS.evaluations.mid.from], undefined);
  assert.equal(blank.long[FIELDS.evaluations.mid.text], undefined);

  const a = full({ midFrom: "2027-07-01", midTo: "2028-06-30", midText: "I met my first two goals." });
  const v = i983Values(a);
  assert.equal(v.text[FIELDS.evaluations.mid.from], "07-01-2027");
  assert.equal(v.text[FIELDS.evaluations.mid.to], "06-30-2028");
  assert.equal(v.text[FIELDS.evaluations.mid.student], "Sample Tester");
  assert.equal(v.text[FIELDS.evaluations.mid.official], "Pat Signer");
  assert.equal(v.text[FIELDS.evaluations.final.from], undefined);

  const form = (await PDFDocument.load(await fillI983(template, v))).getForm();
  assert.equal(form.getTextField(FIELDS.evaluations.mid.text).getText(), "I met my first two goals.");
  // The signature dates stay blank.
  assert.equal(form.getTextField("Date (mm-dd-yyyy) (4)").getText(), undefined);

  // A long evaluation carries on to a continuation page.
  const long = Array.from({ length: 40 }, (_, i) => `Goal ${i + 1}: I learned and applied one specific skill, reviewed with my manager each quarter.`).join(" ");
  const doc = await PDFDocument.load(await fillI983(template, i983Values(full({ finalText: long }))));
  assert.equal(doc.getPageCount(), 6);
});

test("6-month reports: 6, 12, 18 and 24 months after the start, reminded once", () => {
  const dates = reportDates("2027-07-01", "2029-06-30");
  assert.deepEqual(
    dates.map((r) => [r.months, r.end, r.date]),
    [
      [6, "2027-12-31", "2028-01-01"],
      [12, "2028-06-30", "2028-07-01"],
      [18, "2028-12-31", "2029-01-01"],
      [24, "2029-06-30", "2029-07-01"],
    ],
  );
  // Same window as the evaluations, so the 12-month report and evaluation go in one email.
  assert.equal(dates[1].end, reminderEnds(full()).mid);
  assert.deepEqual(reportDates("", ""), []);
  assert.equal(reportDates("2027-07-01", "2028-12-31").length, 3);
  // Month ends: Aug 31 start gives Feb 28 / Mar 1.
  assert.equal(reportDates("2027-08-31", "")[0].date, "2028-02-29");
  assert.equal(reportToRemind("2027-07-01", "2029-06-30", null, "2027-12-23"), null);
  assert.equal(reportToRemind("2027-07-01", "2029-06-30", null, "2027-12-24")?.months, 6);
  assert.equal(reportToRemind("2027-07-01", "2029-06-30", null, "2028-01-10")?.months, 6);
  assert.equal(reportToRemind("2027-07-01", "2029-06-30", null, "2028-01-11"), null);
  assert.equal(reportToRemind("2027-07-01", "2029-06-30", "2027-12-31", "2027-12-26"), null);
  assert.equal(reportToRemind("2027-07-01", "2029-06-30", "2027-12-31", "2028-06-25")?.months, 12);
  assert.equal(reportToRemind(null, null, null, "2028-06-25"), null);
});

test("reminders: dates for evaluations not yet written, a week before until due", () => {
  assert.deepEqual(reminderEnds(full()), { mid: "2028-06-30", final: "2029-06-30" });
  assert.deepEqual(reminderEnds(full({ midText: "Done." })), { mid: null, final: "2029-06-30" });
  assert.equal(reminderDue("2028-06-30", null, "2028-06-22"), false);
  assert.equal(reminderDue("2028-06-30", null, "2028-06-23"), true);
  assert.equal(reminderDue("2028-06-30", null, "2028-07-10"), true);
  assert.equal(reminderDue("2028-06-30", null, "2028-07-11"), false);
  assert.equal(reminderDue("2028-06-30", "2028-06-23T14:00:00Z", "2028-06-24"), false);
  assert.equal(reminderDue(null, null, "2028-06-24"), false);
});

test("I-983 answers are kept until 90 days after STEM OPT ends, within limits", () => {
  const now = new Date("2026-12-14T00:00:00Z");
  assert.equal(keepI983Until(full(), now), "2029-09-28T00:00:00.000Z");
  // At least 90 days after the last change.
  assert.equal(keepI983Until(full({ periodTo: "" }), now), "2027-03-14T00:00:00.000Z");
  // At most 3 years.
  assert.equal(keepI983Until(full({ periodTo: "2035-01-01" }), now), "2029-12-13T00:00:00.000Z");
});

test("a plan for a new employer keeps only the student's own answers", () => {
  const a = newEmployerPlan(full({ midText: "Done.", finalTo: "2028-12-15" }));
  assert.equal(a.sevis, "N0012345678");
  assert.equal(a.periodTo, "2029-06-30");
  assert.equal(a.employer, "");
  assert.equal(a.goals, "");
  assert.equal(a.midText, "");
  assert.equal(a.finalTo, "");
  assert.equal(firstIncomplete(a), null);
});

test("the student fills in only Section 1; the employer's screens are never theirs", () => {
  assert.deepEqual(
    STUDENT_STEPS.map((s) => s.id),
    ["student", "school", "degree", "period"],
  );
  // A student with Section 1 done is ready, whatever the employer's part says.
  assert.equal(firstStudentIncomplete(student()), null);
  assert.equal(firstStudentIncomplete(student({ family: "" })), "student");
});
