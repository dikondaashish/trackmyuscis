/**
 * Plan events: what goes to the counter is flat, and only what the event type lists.
 * The module is "use client" and imports the analytics package, so only the pure part is tested.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { planEventData } from "../../src/lib/plan-events.ts";

test("an event becomes a name and flat values, with nothing undefined", () => {
  assert.deepEqual(planEventData({ name: "Plans shown", place: "popup", from: "unlock", part: undefined, welcome: true, prediction: false }), {
    name: "Plans shown",
    data: { place: "popup", from: "unlock", welcome: true, prediction: false },
  });
  assert.deepEqual(planEventData({ name: "Payment opened", place: "panel", plan: "pass", welcome: false }), {
    name: "Payment opened",
    data: { place: "panel", plan: "pass", welcome: false },
  });
  assert.deepEqual(planEventData({ name: "Plans put aside", place: "after_adding" }), { name: "Plans put aside", data: { place: "after_adding" } });
});

test("optional renewal feedback sends just the fixed choice", () => {
  assert.deepEqual(planEventData({name:"Renewal feedback", reason:"I only wanted one month"}), {
    name:"Renewal feedback", data:{reason:"I only wanted one month"},
  });
});
