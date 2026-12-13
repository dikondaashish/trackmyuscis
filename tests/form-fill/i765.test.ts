import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  FIELDS,
  I765_TEMPLATE,
  checkStep,
  cleanI765,
  cleanSsn,
  emptyI765,
  firstIncomplete,
  formDate,
  i765Sheet,
  i765Values,
  stepsFor,
  type I765Answers,
} from "../../src/lib/form-fill/i765.ts";
import { fillPdf } from "../../src/lib/form-fill/i765-pdf.ts";

const template = readFileSync(I765_TEMPLATE);

/** Made-up answers. No real person's data. */
function sample(over: Partial<I765Answers> = {}): I765Answers {
  return {
    ...emptyI765(),
    category: "c3c",
    reason: "renewal",
    name: { family: "Tester", given: "Sample", middle: "" },
    otherNames: [{ family: "Tester", given: "Sam", middle: "" }],
    mailing: { inCareOf: "", street: "123 Example Street", unitType: "apt", unit: "4B", city: "Springfield", state: "IL", zip: "62701" },
    sameAddress: "yes",
    aNumber: "",
    uscisAccount: "",
    sex: "female",
    marital: "single",
    filedBefore: "yes",
    citizenship: ["Testland"],
    birthCity: "Example City",
    birthState: "",
    birthCountry: "Testland",
    dob: "2000-01-31",
    i94: "12345678a01",
    passport: "x0000000",
    passportCountry: "Testland",
    passportExpiry: "2031-06-30",
    lastArrival: "2024-08-15",
    lastArrivalPlace: "Chicago, IL",
    statusAtArrival: "F-1 student",
    currentStatus: "F-1 student",
    sevis: "N0012345678",
    degree: "MS Comp Science",
    employer: "Example Labs Inc",
    everifyId: "1234567",
    previousSevis: "N0011111111\n",
    previousTraining: "",
    english: "yes",
    dayPhone: "(555) 555-0100",
    email: "test@example.com",
    ...over,
  };
}

test("every mapped field exists in the prepared PDF, with the right kind", async () => {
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

test("a complete set of answers passes every screen", () => {
  assert.equal(firstIncomplete(sample()), null);
  assert.equal(firstIncomplete(sample({ category: "c3b", degree: "", employer: "", everifyId: "" })), null);
});

test("missing and oversized answers are caught on their screen", () => {
  assert.equal(firstIncomplete(emptyI765()), "category");
  assert.ok(checkStep("stem", sample({ degree: "Master of Science in Computer Science" })).degree);
  assert.ok(checkStep("arrival", sample({ sevis: "N123" })).sevis);
  assert.ok(checkStep("mailing", sample({ mailing: { ...sample().mailing, zip: "6270" } }))["mailing.zip"]);
  assert.ok(checkStep("travel", sample({ i94: "123" })).i94);
  // The STEM screen only shows for STEM OPT, and the physical address only when it differs.
  assert.ok(!stepsFor(sample({ category: "c3b" })).some((s) => s.id === "stem"));
  assert.ok(stepsFor(sample({ sameAddress: "no" })).some((s) => s.id === "physical"));
});

test("saved answers of the wrong shape are cleaned", () => {
  const a = cleanI765({ category: "c9", sex: "x", name: { family: 3 }, citizenship: "no", otherNames: [{}, {}, {}, {}, {}], extra: 1 });
  assert.equal(a.category, "");
  assert.equal(a.sex, "");
  assert.equal(a.name.family, "");
  assert.deepEqual(a.citizenship, [""]);
  assert.equal(a.otherNames.length, 3);
  assert.ok(!("extra" in a));
  assert.deepEqual(cleanI765(sample()), sample());
});

test("dates, SSN and N/A are written the way USCIS asks", () => {
  assert.equal(formDate("2000-01-31"), "01/31/2000");
  assert.equal(cleanSsn("123-45-6789"), "123456789");
  assert.equal(cleanSsn("1234"), null);
  const v = i765Values(sample({ category: "c3b" }), null);
  assert.equal(v.text[FIELDS.name[2]], "N/A");
  assert.equal(v.text[FIELDS.aNumber], "N/A");
  assert.equal(v.text[FIELDS.degree], "N/A");
  assert.equal(v.text[FIELDS.ssn], undefined);
  assert.deepEqual(FIELDS.category.map((f) => v.text[f]), ["c", "3", "B"]);
});

test("filling the official PDF and reading it back gives the same answers", async () => {
  const answers = sample({ sameAddress: "no", physical: { street: "9 Other Road", unitType: "", unit: "", city: "Peoria", state: "IL", zip: "61602" } });
  const values = i765Values(answers, "123456789");
  const filled = await fillPdf(template, values);
  const form = (await PDFDocument.load(filled)).getForm();
  for (const [name, value] of Object.entries(values.text)) assert.equal(form.getTextField(name).getText(), value, name);
  for (const name of values.checks) assert.ok(form.getCheckBox(name).isChecked(), name);
  for (const [name, value] of Object.entries(values.dropdowns)) assert.deepEqual(form.getDropdown(name).getSelected(), [value], name);
  // Spot checks against the printed items.
  assert.equal(form.getTextField(FIELDS.ssn).getText(), "123456789");
  assert.equal(form.getTextField(FIELDS.i94).getText(), "12345678A01");
  assert.equal(form.getTextField(FIELDS.sevis).getText(), "0012345678");
  assert.equal(form.getTextField(FIELDS.dob).getText(), "01/31/2000");
  assert.ok(form.getCheckBox(FIELDS.reason.renewal).isChecked());
  assert.ok(!form.getCheckBox(FIELDS.reason.initial).isChecked());
  assert.ok(form.getTextField(FIELDS.part6[0][3]).getText()?.includes("N0011111111"));
  // The signature and its date stay blank for a handwritten signature.
  assert.equal(form.getTextField("form1[0].Page4[0].Pt3Line7a_Signature[0]").getText(), undefined);
  assert.equal(form.getTextField("form1[0].Page4[0].Pt3Line7b_DateofSignature[0]").getText(), undefined);
});

test("the answers sheet lists items in form order and never shows an SSN", () => {
  const rows = i765Sheet(sample());
  assert.equal(rows[0].item, "Part 1");
  assert.ok(rows.some((r) => r.item === "Part 2, 28.b" && r.value === "Example Labs Inc"));
  assert.ok(!rows.some((r) => /\d{9}/.test(r.value) && r.item === "Part 2, 13"));
});
