"use server";
import { redirect } from "next/navigation";
import { requireSuperadmin } from "@/lib/admin";
import { portalConfiguration, stripe } from "@/lib/stripe";

const appUrl = process.env.APP_URL ?? "http://localhost:3000";

/**
 * A real $1.00 one-off card payment through Stripe Checkout (live key in production), to prove the whole
 * path end to end: Checkout -> Stripe -> signed webhook -> stripe_events row. mode "payment", so no
 * subscription and no plan is created or changed (the webhook only syncs when a session has a subscription).
 * Super admins only.
 */
export async function startLiveTestPayment() {
  const { user } = await requireSuperadmin();
  if (!stripe) redirect("/admin/stripe-test?error=Stripe+is+not+configured");
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: 100, product_data: { name: "MeweMarket live payment test ($1)" } } }],
    customer_email: user.email,
    metadata: { venture: "mewemarket", purpose: "live-payment-test", startedBy: user.id },
    payment_intent_data: { description: "MeweMarket live payment test", metadata: { purpose: "live-payment-test" } },
    success_url: `${appUrl}/admin/stripe-test?paid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/admin/stripe-test?cancelled=1`,
  });
  redirect(session.url!);
}

/**
 * Opens MeweMarket's branded billing portal for one dedicated test customer (no card, no subscription, no
 * charge), reused across runs via its metadata, so a super admin can check the portal's name and links.
 */
export async function openTestBillingPortal() {
  const { user } = await requireSuperadmin();
  if (!stripe) redirect("/admin/stripe-test?error=Stripe+is+not+configured");
  if (!portalConfiguration) redirect("/admin/stripe-test?error=STRIPE_PORTAL_CONFIGURATION+is+not+set");
  const found = await stripe.customers.search({ query: 'metadata["purpose"]:"portal-test"', limit: 1 });
  const customer = found.data[0]
    ?? (await stripe.customers.create({ name: "MeweMarket portal test", email: user.email, metadata: { purpose: "portal-test" } }));
  const portal = await stripe.billingPortal.sessions.create({
    customer: customer.id,
    configuration: portalConfiguration,
    return_url: `${appUrl}/admin/stripe-test?portal=1`,
  });
  redirect(portal.url);
}

/** Refunds a test payment in full. Only sessions this page created (metadata purpose) can be refunded here. */
export async function refundLiveTestPayment(sessionId: string) {
  await requireSuperadmin();
  if (!stripe) redirect("/admin/stripe-test?error=Stripe+is+not+configured");
  const s = await stripe.checkout.sessions.retrieve(sessionId);
  if (s.metadata?.purpose !== "live-payment-test" || s.mode !== "payment" || s.payment_status !== "paid" || !s.payment_intent) {
    redirect("/admin/stripe-test?error=Not+a+paid+live+test+payment");
  }
  await stripe.refunds.create({ payment_intent: String(s.payment_intent), reason: "requested_by_customer", metadata: { purpose: "live-payment-test" } });
  redirect(`/admin/stripe-test?paid=${s.id}&refunded=1`);
}
