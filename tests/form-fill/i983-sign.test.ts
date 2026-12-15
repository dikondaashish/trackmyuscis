import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PDFDocument } from "pdf-lib";
import { emptyI983, I983_TEMPLATE, i983Values, type I983Answers } from "../../src/lib/form-fill/i983.ts";
import { fillI983 } from "../../src/lib/form-fill/i983-pdf.ts";
import { cleanEvaluation, pickEvaluation } from "../../src/lib/form-fill/i983-share.ts";
import { canSign, checkSignedOn, cleanStrokes, expectedSigner, sameName, SIGN_LINES, signedContent, type Stamp } from "../../src/lib/form-fill/i983-sign.ts";

const template = readFileSync(I983_TEMPLATE);
const hash = (s: string) => createHash("sha256").update(s).digest("hex");

/** Made-up answers. No real person's data. */
const a: I983Answers = {
  ...emptyI983(),
  family: "Tester",
  given: "Sample",
  sevis: "0012345678",
  periodFrom: "2027-07-01",
  periodTo: "2029-06-30",
  employer: "Example Labs Inc",
  officialName: "Alex Manager",
  officialTitle: "Engineering Manager",
  signerSame: "no",
  signerName: "Pat Signer",
  signerTitle: "HR Director",
  goals: "Learn distributed systems.",
  midFrom: "2027-07-01",
  midTo: "2028-06-30",
  midText: "Going well.",
};

test("every signature and date line exists on the form, as the right kind of field", async () => {
  const form = (await PDFDocument.load(template)).getForm();
  for (const parts of Object.values(SIGN_LINES)) {
    for (const lines of Object.values(parts)) {
      for (const name of lines!.signature) assert.equal(form.getField(name).constructor.name, "PDFSignature", name);
      for (const name of lines!.date) assert.ok(form.getTextField(name), name);
    }
  }
});

test("who signs, and names compared the way people type them", () => {
  assert.equal(expectedSigner(a, "student"), "Sample Tester");
  assert.equal(expectedSigner(a, "employer"), "Pat Signer");
  assert.equal(expectedSigner({ ...a, signerSame: "yes" }, "employer"), "Alex Manager");
  assert.ok(sameName("  sample   TESTER ", "Sample Tester"));
  assert.ok(!sameName("Sam Tester", "Sample Tester"));
  assert.ok(!sameName("", ""));
});

test("drawn strokes are checked; anything odd means a typed signature", () => {
  assert.deepEqual(cleanStrokes([[0, 0, 10, 20]]), [[0, 0, 10, 20]]);
  assert.equal(cleanStrokes([]), null);
  assert.equal(cleanStrokes([[0, 0, 10]]), null, "odd number of values");
  assert.equal(cleanStrokes([[0, 0, 700, 20]]), null, "outside the box");
  assert.equal(cleanStrokes([[0.5, 1]]), null, "not whole numbers");
  assert.equal(cleanStrokes("M 0 0"), null);
});

test("a signature covers exactly its answers", () => {
  const employer = hash(signedContent(a, "plan", "employer"));
  const student = hash(signedContent(a, "plan", "student"));
  // The employer never sees Section 1, so changing it doesn't touch their signature; it does the student's.
  const newSevis = { ...a, sevis: "0099999999" };
  assert.equal(hash(signedContent(newSevis, "plan", "employer")), employer);
  assert.notEqual(hash(signedContent(newSevis, "plan", "student")), student);
  // A change to the plan voids both.
  const newGoals = { ...a, goals: "Something else." };
  assert.notEqual(hash(signedContent(newGoals, "plan", "employer")), employer);
  assert.notEqual(hash(signedContent(newGoals, "plan", "student")), student);
  // An evaluation's signature covers only that evaluation; writing one doesn't void the plan.
  assert.equal(hash(signedContent({ ...a, finalText: "Done." }, "plan", "student")), student);
  assert.notEqual(hash(signedContent({ ...a, midText: "Changed." }, "mid", "student")), hash(signedContent(a, "mid", "student")));
});

test("the signing date comes from the device, within a day of ours", () => {
  const now = new Date("2026-12-14T20:00:00Z");
  assert.equal(checkSignedOn("2026-12-14", now), "2026-12-14");
  assert.equal(checkSignedOn("2026-12-15", now), "2026-12-15");
  assert.equal(checkSignedOn("2026-12-20", now), null);
  assert.equal(checkSignedOn("12/14/2026", now), null);
});

test("signatures are stamped on the form with their dates and a record page", async () => {
  const rec = (label: string, drawn: boolean) => ({ label, name: "x", signedAt: "2026-12-14T20:00:00.000Z", country: "US", fingerprint: "a".repeat(64), drawn });
  const stamps: Stamp[] = [
    { ...SIGN_LINES.student.plan!, name: "Sample Tester", strokes: [[10, 100, 200, 50, 400, 150]], signedOn: "2026-12-14", record: rec("Student", true) },
    { ...SIGN_LINES.employer.plan!, name: "Pat Signer", strokes: null, signedOn: "2026-12-15", record: rec("Employer", false) },
  ];
  const doc = await PDFDocument.load(await fillI983(template, i983Values(a), stamps));
  const form = doc.getForm();
  assert.equal(doc.getPageCount(), 6, "the five form pages and the record page");
  assert.equal(form.getTextField("Date (mm-dd-yyyy) (1)").getText(), "12-14-2026");
  assert.equal(form.getTextField("Date (mm-dd-yyyy) (3)").getText(), "12-15-2026");
  // Signed lines lose their signature field; unsigned ones keep it.
  assert.equal(form.getFieldMaybe("Signature of Student (1)"), undefined);
  assert.equal(form.getFieldMaybe("Signature of Employer Official with Signatory Authority (2)"), undefined);
  assert.ok(form.getFieldMaybe("Signature of Student (2)"));
  assert.equal(form.getTextField("Date (mm-dd-yyyy) (4)").getText(), undefined);
  // Without signatures, nothing changes.
  assert.equal((await PDFDocument.load(await fillI983(template, i983Values(a)))).getPageCount(), 5);
});

test("the employer signs each evaluation on its own page 5 lines", () => {
  assert.ok(canSign("employer", "mid") && canSign("employer", "final") && canSign("employer", "plan"));
  assert.deepEqual(SIGN_LINES.employer.mid, {
    signature: ["Signature of Employer Official with Signatory Authority (3)"],
    date: ["Date (mm-dd-yyyy) (5)"],
    label: "Employer official, 12-month evaluation (page 5)",
  });
  assert.deepEqual(SIGN_LINES.employer.final?.signature, ["Signature of Employer Official with Signatory Authority (4)"]);
  assert.deepEqual(SIGN_LINES.employer.final?.date, ["Date (mm-dd-yyyy) (7)"]);
  // No line is used by two signatures.
  const all = Object.values(SIGN_LINES).flatMap((parts) => Object.values(parts).flatMap((l) => [...l!.signature, ...l!.date]));
  assert.equal(new Set(all).size, all.length);
});

test("an evaluation link keeps only the name, that evaluation and who signs, and its signature matches the saved answers", () => {
  // As saved in form_shares and read back.
  const stored = JSON.parse(JSON.stringify(pickEvaluation(a, "mid")));
  assert.deepEqual(Object.keys(stored).sort(), ["family", "given", "midFrom", "midText", "midTo", "officialName", "signerName", "signerSame"]);
  const snapshot = cleanEvaluation(stored, "mid");
  // Never Section 1 or the plan.
  assert.equal(snapshot.sevis, "");
  assert.equal(snapshot.goals, "");
  assert.equal(snapshot.employer, "");
  // The fingerprint of the link's copy is the fingerprint of the student's saved answers.
  assert.equal(hash(signedContent(snapshot, "mid", "employer")), hash(signedContent(a, "mid", "employer")));
  assert.equal(expectedSigner(snapshot, "employer"), "Pat Signer");
  // A change to the plan doesn't touch it; a change to the evaluation voids it.
  assert.equal(hash(signedContent({ ...a, goals: "New goals." }, "mid", "employer")), hash(signedContent(snapshot, "mid", "employer")));
  assert.notEqual(hash(signedContent({ ...a, midText: "Changed." }, "mid", "employer")), hash(signedContent(snapshot, "mid", "employer")));
  // The other evaluation isn't in the link.
  assert.equal(snapshot.finalText, "");
});

test("an evaluation link with default dates keeps the dates the form prints", () => {
  const noDates = { ...a, midFrom: "", midTo: "" };
  const snapshot = cleanEvaluation(JSON.parse(JSON.stringify(pickEvaluation(noDates, "mid"))), "mid");
  assert.ok(snapshot.midFrom && snapshot.midTo);
  assert.equal(hash(signedContent(snapshot, "mid", "employer")), hash(signedContent(noDates, "mid", "employer")));
});

test("an employer's evaluation signature is stamped on page 5", async () => {
  const rec = { label: "Employer", name: "Pat Signer", signedAt: "2026-12-14T20:00:00.000Z", country: "US", fingerprint: "b".repeat(64), drawn: false };
  const stamps: Stamp[] = [{ ...SIGN_LINES.employer.mid!, name: "Pat Signer", strokes: null, signedOn: "2026-12-14", record: rec }];
  const form = (await PDFDocument.load(await fillI983(template, i983Values(a), stamps))).getForm();
  assert.equal(form.getFieldMaybe("Signature of Employer Official with Signatory Authority (3)"), undefined);
  assert.equal(form.getTextField("Date (mm-dd-yyyy) (5)").getText(), "12-14-2026");
  assert.ok(form.getFieldMaybe("Signature of Employer Official with Signatory Authority (4)"));
});
