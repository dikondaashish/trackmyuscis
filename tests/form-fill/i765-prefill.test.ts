import assert from "node:assert/strict";
import { test } from "node:test";
import { prefillI765, readDate } from "../../src/lib/form-fill/i765-prefill.ts";

test("dates are read only when they can't be misread", () => {
  assert.equal(readDate("2000-01-31"), "2000-01-31");
  assert.equal(readDate("31 JAN 2000"), "2000-01-31");
  assert.equal(readDate("Jan 31, 2000"), "2000-01-31");
  // Day and month could swap: leave it for the person.
  assert.equal(readDate("01/02/2000"), "");
  assert.equal(readDate(""), "");
});

test("answers come from the newest document of each type and the profile", () => {
  const { answers, from } = prefillI765(
    [
      { category: "passport", expiry_date: "2031-06-30", fields: { passport_number: "x 000 0000", issuing_country: "Testland", nationality: "Testland", date_of_birth: "31 JAN 2000" } },
      { category: "passport", expiry_date: "2020-01-01", fields: { passport_number: "OLD1" } },
      { category: "ead_card", expiry_date: null, fields: { uscis_number: "000-123-456" } },
      { category: "i94", expiry_date: null, fields: { admission_number: "12345678a01", class_of_admission: "F1", most_recent_entry: "15 AUG 2024" } },
      { category: "i20", expiry_date: null, fields: { sevis_id: "N0012345678" } },
    ],
    { firstName: "Sample", lastName: "Tester", email: "test@example.com" },
  );
  assert.equal(answers.passport, "X0000000");
  assert.equal(answers.passportExpiry, "2031-06-30");
  assert.equal(answers.dob, "2000-01-31");
  assert.deepEqual(answers.citizenship, ["Testland"]);
  assert.equal(answers.aNumber, "000123456");
  assert.equal(answers.filedBefore, "yes");
  assert.equal(answers.i94, "12345678A01");
  assert.equal(answers.statusAtArrival, "F-1 student");
  assert.equal(answers.lastArrival, "2024-08-15");
  assert.equal(answers.sevis, "0012345678");
  assert.equal(answers.name.family, "Tester");
  assert.deepEqual(from, ["your profile", "your passport", "your work permit", "your I-94", "your I-20"]);
});

test("nothing saved means an empty start", () => {
  const { answers, from } = prefillI765([], { firstName: null, lastName: null, email: null });
  assert.equal(answers.passport, "");
  assert.deepEqual(from, []);
});
