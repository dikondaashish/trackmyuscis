import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  checkStep,
  cleanI983,
  dayAfter,
  emptyI983,
  employerGaps,
  FIELDS,
  firstIncomplete,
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
