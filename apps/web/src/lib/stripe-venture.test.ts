// Run: pnpm --filter @mewe/web test  (node --test with type stripping; no network, no Stripe key)
import assert from "node:assert/strict";
import { test } from "node:test";
import { isOurEvent, subscriptionIsOurs, type StripeEventLike } from "./stripe-venture.ts";

const subs: Record<string, object> = {
  sub_ours_tag: { metadata: { venture: "mewemarket" }, items: { data: [{ price: { lookup_key: null } }] } },
  sub_ours_price: { metadata: {}, items: { data: [{ price: { lookup_key: "mewemarket_starter_month" } }] } },
  sub_other: { metadata: { venture: "meweapps" }, items: { data: [{ price: { lookup_key: "meweapps_pro_month" } }] } },
  sub_untagged: { metadata: {}, items: { data: [{ price: { lookup_key: null } }] } },
};
const calls: string[] = [];
const get = async (id: string) => { calls.push(id); return (subs[id] as never) ?? null; };
const ev = (type: string, object: Record<string, unknown>): StripeEventLike => ({ type, data: { object } });

test("checkout session: our venture tag or the admin $1 test is ours; another product's is not", async () => {
  assert.equal(await isOurEvent(ev("checkout.session.completed", { metadata: { venture: "mewemarket" } }), get), true);
  assert.equal(await isOurEvent(ev("checkout.session.completed", { metadata: { purpose: "live-payment-test" } }), get), true);
  assert.equal(await isOurEvent(ev("checkout.session.completed", { metadata: { venture: "meweapps", orderId: "42" } }), get), false);
  assert.equal(await isOurEvent(ev("checkout.session.completed", { metadata: {} }), get), false);
});

test("checkout session without metadata falls back to its subscription", async () => {
  assert.equal(await isOurEvent(ev("checkout.session.completed", { metadata: {}, subscription: "sub_ours_price" }), get), true);
  assert.equal(await isOurEvent(ev("checkout.session.completed", { metadata: {}, subscription: "sub_other" }), get), false);
});

test("subscription events: tag or a mewemarket_ stored price (portal switches keep working)", async () => {
  assert.equal(await isOurEvent(ev("customer.subscription.updated", subs.sub_ours_tag as never), get), true);
  assert.equal(await isOurEvent(ev("customer.subscription.updated", subs.sub_ours_price as never), get), true);
  assert.equal(await isOurEvent(ev("customer.subscription.deleted", subs.sub_other as never), get), false);
  assert.equal(await isOurEvent(ev("customer.subscription.created", subs.sub_untagged as never), get), false);
});

test("invoices: subscription metadata in the payload first, else the subscription is looked up", async () => {
  calls.length = 0;
  assert.equal(await isOurEvent(ev("invoice.paid", { parent: { subscription_details: { metadata: { venture: "mewemarket" }, subscription: "sub_x" } } }), get), true);
  assert.deepEqual(calls, [], "no lookup needed when the payload carries the tag");
  assert.equal(await isOurEvent(ev("invoice.paid", { parent: { subscription_details: { metadata: {}, subscription: "sub_ours_price" } } }), get), true);
  assert.equal(await isOurEvent(ev("invoice.payment_failed", { subscription: "sub_other" }), get), false);
  assert.equal(await isOurEvent(ev("invoice.paid", { subscription: { id: "sub_ours_tag" } }), get), true);
  assert.equal(await isOurEvent(ev("invoice.paid", {}), get), false, "a one-off invoice with no subscription is not ours");
});

test("event types the webhook doesn't handle are never ours", async () => {
  assert.equal(await isOurEvent(ev("payment_intent.succeeded", { metadata: { venture: "mewemarket" } }), get), false);
  assert.equal(subscriptionIsOurs(null), false);
});
