import { applyStripeSubscription, claimStripeEvent, releaseStripeEvent } from "@mewe/core";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { planFromPrice } from "@/lib/stripe-prices";
import { isOurEvent } from "@/lib/stripe-venture";
import { sql } from "@mewe/db";
import { sendMail } from "@/lib/email";

const appUrl = process.env.APP_URL ?? "https://mewemarket.com";

/** The subscription an invoice belongs to (the field moved to invoice.parent in newer Stripe API versions). */
function invoiceSubscription(inv: Stripe.Invoice): string | null {
  const legacy = (inv as unknown as { subscription?: string | { id: string } | null }).subscription;
  const fromParent = (inv as unknown as { parent?: { subscription_details?: { subscription?: string | { id: string } } } }).parent?.subscription_details?.subscription;
  const sub = fromParent ?? legacy;
  return sub ? (typeof sub === "string" ? sub : sub.id) : null;
}

/** Fixed-wording notice to the workspace's owners that a payment failed (no customer-typed text in it). */
async function notifyPaymentFailed(workspaceId: string) {
  const rows = await sql<{ email: string; slug: string }[]>`
    select u.email, w.slug from members m join users u on u.id = m.user_id join workspaces w on w.id = m.organization_id
    where m.organization_id = ${workspaceId} and m.role = 'owner'`;
  for (const r of rows) {
    await sendMail({
      to: r.email,
      subject: "Your MeweMarket payment didn't go through",
      heading: "We couldn't take your payment",
      body: "Your latest MeweMarket payment failed. Stripe will try again over the next few days. To keep your plan, please check or update your card on the Plan & billing page.",
      cta: { label: "Update payment details", url: `${appUrl}/${r.slug}/billing` },
    }).catch((e) => console.error("[stripe] payment-failed mail", e));
  }
}

const STATUS: Record<string, string> = {
  active: "active", trialing: "trialing", past_due: "past_due", unpaid: "unpaid", canceled: "canceled",
  incomplete: "incomplete", incomplete_expired: "canceled", paused: "paused",
};

// Always re-read the subscription: Stripe doesn't guarantee event order, so the payload may be stale.
async function sync(id: string): Promise<string | null> {
  const sub = await stripe!.subscriptions.retrieve(id);
  const workspaceId = sub.metadata.workspaceId;
  const item = sub.items.data[0];
  // The MeWeBe Limited Stripe account is shared by several products: act only on MeweMarket's subscriptions
  // (venture tag from our checkout, or on one of MeweMarket's stored prices).
  if (sub.metadata.venture !== "mewemarket" && !planFromPrice(item?.price)) return null;
  // A switch in the portal changes the price, not the metadata: the stored price's lookup key names the plan.
  const planId = planFromPrice(item?.price) ?? sub.metadata.planId;
  if (!workspaceId || !planId) return null;
  await applyStripeSubscription({
    workspaceId, planId,
    status: STATUS[sub.status] ?? "past_due",
    interval: item?.price.recurring?.interval ?? "month",
    customerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    subscriptionId: sub.id,
    periodEnd: item?.current_period_end ? new Date(item.current_period_end * 1000) : null,
    trialEnd: sub.trial_end ? new Date(sub.trial_end * 1000) : null,
  });
  return workspaceId;
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return new Response("Billing disabled", { status: 503 });
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }
  // Shared Stripe account: other products' events get 200 and are never claimed or processed here.
  if (!(await isOurEvent(event as never, async (id) => stripe!.subscriptions.retrieve(id) as never))) {
    return Response.json({ received: true, ignored: "not mewemarket" });
  }
  if (!(await claimStripeEvent(event.id, event.type))) return Response.json({ duplicate: true });
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object;
        if (s.subscription) await sync(String(s.subscription));
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await sync(event.data.object.id);
        break;
      // Renewals and failed payments: re-read the subscription so its status (active / past_due) and period stay right.
      case "invoice.paid": {
        const subId = invoiceSubscription(event.data.object);
        if (subId) await sync(subId);
        break;
      }
      case "invoice.payment_failed": {
        const subId = invoiceSubscription(event.data.object);
        const workspaceId = subId ? await sync(subId) : null;
        if (workspaceId) await notifyPaymentFailed(workspaceId);
        break;
      }
    }
  } catch (e) {
    await releaseStripeEvent(event.id);
    throw e;
  }
  return Response.json({ received: true });
}
