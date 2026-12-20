import assert from "node:assert/strict";
import { test } from "node:test";
import { byAccount, newerCheckDates } from "../../src/lib/case-engine/check-dates.ts";

const rows = [
  { id: "a", receipt_number: "IOE1", last_checked_at: "2026-12-02T08:00:00.000Z" },
  { id: "b", receipt_number: "IOE2", last_checked_at: "2026-12-20T08:00:00.000Z" },
  { id: "c", receipt_number: "IOE3", last_checked_at: null },
  { id: "d", receipt_number: "IOE4", last_checked_at: "2026-12-01T08:00:00.000Z" },
];

test("check dates: only engine dates newer than ours are copied", () => {
  const remote = [
    { receiptNumber: "IOE1", lastCheckedAt: "2026-12-20T07:00:00Z" },
    { receiptNumber: "IOE2", lastCheckedAt: "2026-12-19T07:00:00Z" }, // ours is newer
    { receiptNumber: "IOE3", lastCheckedAt: "2026-12-20T07:00:00Z" }, // ours is empty
    { receiptNumber: "IOE4", lastCheckedAt: null }, // engine has none
    { receiptNumber: "IOE9", lastCheckedAt: "2026-12-20T07:00:00Z" }, // not ours
  ];
  assert.deepEqual(newerCheckDates(rows, remote), [
    { id: "a", last_checked_at: "2026-12-20T07:00:00.000Z" },
    { id: "c", last_checked_at: "2026-12-20T07:00:00.000Z" },
  ]);
});

test("check dates: a date the engine can't give is skipped", () => {
  assert.deepEqual(newerCheckDates(rows, [{ receiptNumber: "IOE1", lastCheckedAt: "soon" }]), []);
  assert.deepEqual(newerCheckDates(rows, []), []);
});

test("check dates: cases grouped by account", () => {
  const g = byAccount([
    { user_id: "u1", id: "1" },
    { user_id: "u2", id: "2" },
    { user_id: "u1", id: "3" },
  ]);
  assert.deepEqual([...g.keys()], ["u1", "u2"]);
  assert.deepEqual(g.get("u1")?.map((r) => r.id), ["1", "3"]);
});
