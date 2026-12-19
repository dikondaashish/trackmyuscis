import assert from "node:assert/strict";
import { test } from "node:test";
import type Stripe from "stripe";
import { checkoutReturnPath, PLANS, isPlanId } from "../../src/lib/billing/plans.ts";
import { openCheckout } from "../../src/lib/billing/checkout-session.ts";

const now = 1800000000;
const quote: Stripe.Checkout.SessionCreateParams = {
  mode: "payment",
  client_reference_id: "account",
  customer_email: "sample@example.org",
  metadata: { user_id: "account", plan: "pass", case_id: "one" },
  discounts: [{ promotion_code: "welcome" }],
  cancel_url: "https://example.org/return",
  success_url: "https://example.org/success",
};

function fixture() {
  const records: Partial<Stripe.Checkout.Session>[] = [];
  const keys: string[] = [];
  const sessions = {
    list: async () => ({data: records}),
    create: async (p: Stripe.Checkout.SessionCreateParams, options: Stripe.RequestOptions) => {
      keys.push(options.idempotencyKey!);
      const session = {
        ...p, created: now, expires_at: now + 3600, currency: "usd",
        id: "session" + keys.length, url: "https://example.org/" + keys.length,
        status: "open", payment_status: "unpaid", amount_total: 999,
      } as Stripe.Checkout.Session;
      records.push(session);
      return session;
    },
    retrieve: async (id: string) => records.find(record => record.id === id),
  } as unknown as Parameters<typeof openCheckout>[0];
  return { sessions, records, keys };
}

test("same case 55 seconds later resumes once, even across a time bucket", async () => {
  const {sessions, keys} = fixture();
  const first = await openCheckout(sessions, quote, 999, now - 1);
  assert.deepEqual(await openCheckout(sessions, quote, 999, now + 54), {url:first?.url, resumed:true});
  assert.equal(keys.length, 1);
});

test("different case, account, plan or discount never receives an earlier link", async () => {
  for (const next of [
    { ...quote, metadata: {...quote.metadata,case_id:"two"} },
    { ...quote, client_reference_id:"next", metadata: {...quote.metadata,user_id:"next"} },
    { ...quote, metadata: {...quote.metadata,plan:"family"} },
    { ...quote, discounts:[{promotion_code:"other"}] },
  ]) {
    const {sessions,keys} = fixture();
    await openCheckout(sessions, quote, 999, now);
    const second = await openCheckout(sessions, next, 999, now);
    assert.equal(second?.resumed,false);
    assert.equal(second?.url,"https://example.org/2");
    assert.notEqual(keys[0],keys[1]);
  }
});

test("concurrent requests use the same idempotency key, without customer or case details", async () => {
  const {sessions,keys} = fixture();
  sessions.list = (async () => ({data:[]})) as unknown as typeof sessions.list;
  await Promise.all([openCheckout(sessions,quote,999,now),openCheckout(sessions,quote,999,now)]);
  assert.equal(keys[0],keys[1]);
  assert.doesNotMatch(keys[0],/account|one|sample/);
});

test("completed requests, stale statuses and changed amounts cannot redirect to an unsafe checkout", async () => {
  const {sessions,records} = fixture();
  await openCheckout(sessions,quote,999,now);
  records[0].status = "complete";
  assert.equal(await openCheckout(sessions,quote,999,now+15),null);
  const unavailable = fixture();
  unavailable.sessions.list = (async () => { throw Error("timeout"); }) as unknown as typeof sessions.list;
  assert.equal((await openCheckout(unavailable.sessions,quote,999,now))?.resumed,false);
  unavailable.records[0].status = "complete";
  unavailable.sessions.create = (async () => ({...unavailable.records[0], status:"open"})) as unknown as typeof unavailable.sessions.create;
  assert.equal(await openCheckout(unavailable.sessions,quote,999,now+2),null);
  await assert.rejects(openCheckout(fixture().sessions,quote,499,now),/quote changed/);
  await assert.rejects(openCheckout(sessions,{...quote,client_reference_id:"wrong"},999,now),/owner/);
});

test("Back and Stripe cancel preserve the selected case and plan, without a session URL", () => {
  const id = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
  for (const plan of Object.keys(PLANS)) {
    assert.ok(isPlanId(plan));
    assert.equal(checkoutReturnPath(plan,id,false), `/dashboard/cases/${id}?unlock=1&checkout=${plan}`);
    assert.equal(checkoutReturnPath(plan,id,true), `/dashboard/settings/subscription?plan=${plan}&case=${id}&checkout=returned`);
  }
  assert.equal(checkoutReturnPath("family",undefined,false), "/dashboard/settings/subscription?plan=family&checkout=returned");
  assert.equal(checkoutReturnPath("family","invalid?id",false), "/dashboard/settings/subscription?plan=family&checkout=returned");
});
