import assert from "node:assert/strict";
import { test } from "node:test";
import { mayHaveNewNumber, replaceReceipt, type LookedUp, type ReplaceSteps } from "../../src/lib/new-receipt.ts";

const OLD = "MSC2190123456";
const NEW = "IOE0912345678";
const i130 = { receipt_number: OLD, form_type: "I-130", current_status: "Case Was Received", uscis_not_found: false };
const ok: LookedUp = { status: "Case Was Received", formType: "I-130", lastErrorCode: null };

/** Records the steps taken, so a test can check what was and wasn't done. */
function fake(over: Partial<ReplaceSteps> = {}) {
  const log: string[] = [];
  const base: ReplaceSteps = {
    alreadySaved: async () => false,
    countTry: async () => true,
    lookUp: async () => ok,
    forget: async () => {},
    swap: async () => true,
    sync: async () => {},
  };
  const steps = Object.fromEntries(
    Object.entries({ ...base, ...over }).map(([name, fn]) => [
      name,
      (...args: string[]) => {
        log.push([name, ...args].join(" "));
        return (fn as (...a: string[]) => Promise<unknown>)(...args);
      },
    ]),
  ) as ReplaceSteps;
  return { log, steps };
}

test("only undecided I-130 and I-751 cases with a non-IOE number are offered it", () => {
  assert.equal(mayHaveNewNumber(i130), true);
  assert.equal(mayHaveNewNumber({ ...i130, form_type: "I-751" }), true);
  assert.equal(mayHaveNewNumber({ ...i130, form_type: "I-485" }), false);
  assert.equal(mayHaveNewNumber({ ...i130, receipt_number: NEW }), false);
  assert.equal(mayHaveNewNumber({ ...i130, current_status: "Case Was Approved" }), false);
  assert.equal(mayHaveNewNumber({ ...i130, current_status: "Case Closed" }), true);
});

test("a number USCIS doesn't recognize is offered it, one still being checked isn't", () => {
  const unknown = { ...i130, form_type: null, current_status: null };
  assert.equal(mayHaveNewNumber({ ...unknown, uscis_not_found: true }), true);
  assert.equal(mayHaveNewNumber(unknown), false);
});

test("the number is checked with USCIS before the case changes", async () => {
  const { log, steps } = fake();
  assert.equal(await replaceReceipt(i130, NEW, steps), "replaced");
  assert.deepEqual(log, [`alreadySaved ${NEW}`, "countTry", `lookUp ${NEW}`, `swap ${OLD} ${NEW}`, "sync"]);
});

test("nothing is looked up for a wrong, saved or over-limit number", async () => {
  for (const [c, receipt, over, result] of [
    [{ ...i130, form_type: "I-485" }, NEW, {}, "not-eligible"],
    [i130, "LIN2190123456", {}, "invalid"],
    [i130, NEW, { alreadySaved: async () => true }, "already-saved"],
    [i130, NEW, { countTry: async () => false }, "daily-limit"],
  ] as const) {
    const { log, steps } = fake(over);
    assert.equal(await replaceReceipt(c, receipt, steps), result);
    assert.ok(!log.some((l) => /^(lookUp|swap)/.test(l)), result);
  }
});

test("a number that can't be used is dropped and the case stays as it was", async () => {
  for (const [found, result] of [
    [{ status: null, formType: null, notFound: true, lastErrorCode: 404 }, "not-found"],
    [{ status: null, formType: null, lastErrorCode: 422 }, "not-found"],
    [{ status: null, formType: null, lastErrorCode: 500 }, "failed"],
    [{ ...ok, formType: null }, "failed"],
    [{ ...ok, formType: "I-765" }, "wrong-form"],
    [{ ...ok, formType: "I-751" }, "wrong-form"],
  ] as const) {
    const { log, steps } = fake({ lookUp: async () => found });
    assert.equal(await replaceReceipt(i130, NEW, steps), result);
    assert.ok(log.includes(`forget ${NEW}`), result);
    assert.ok(!log.some((l) => l.startsWith("swap")), result);
  }
});

test("a case with no known form takes either form, nothing else", async () => {
  const unknown = { ...i130, form_type: null, current_status: null, uscis_not_found: true };
  assert.equal(await replaceReceipt(unknown, NEW, fake({ lookUp: async () => ({ ...ok, formType: "I-751" }) }).steps), "replaced");
  assert.equal(await replaceReceipt(unknown, NEW, fake({ lookUp: async () => ({ ...ok, formType: "I-485" }) }).steps), "wrong-form");
});

test("failures part way through", async () => {
  const boom = async () => {
    throw new Error("down");
  };
  const lookup = fake({ lookUp: boom, forget: boom });
  assert.equal(await replaceReceipt(i130, NEW, lookup.steps), "failed");
  assert.ok(!lookup.log.some((l) => l.startsWith("swap")));
  // The swap lost a race: sync still runs, to drop the unused number.
  const swap = fake({ swap: async () => false });
  assert.equal(await replaceReceipt(i130, NEW, swap.steps), "failed");
  assert.equal(swap.log.at(-1), "sync");
  // The case already changed, so a failed sync is still a success; the dashboard retries it.
  assert.equal(await replaceReceipt(i130, NEW, fake({ sync: boom }).steps), "replaced");
});
