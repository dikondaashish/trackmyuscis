/**
 * Form fill events: what goes to the counter is flat, and only what the event type lists.
 * The module is "use client" and imports the analytics package, so only the pure part is tested.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { formEventData } from "../../src/lib/form-events.ts";

test("an event becomes a name and flat values, with nothing undefined", () => {
  assert.deepEqual(formEventData({ name: "Form downloaded", form: "i-765", part: undefined }), { name: "Form downloaded", data: { form: "i-765" } });
  assert.deepEqual(formEventData({ name: "Employer link made", part: "mid", how: "copy" }), { name: "Employer link made", data: { part: "mid", how: "copy" } });
  assert.deepEqual(formEventData({ name: "Employer part sent back" }), { name: "Employer part sent back", data: {} });
});
