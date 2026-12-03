import { applyStripeSubscription, claimStripeEvent, releaseStripeEvent } from "@mewe/core";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { planFromPrice } from "@/lib/stripe-prices";

const STATUS: Record<string, string> = {
  active: "active", trialing: "trialing", past_due: "past_due", unpaid: "unpaid", canceled: "canceled",
  incomplete: "incomplete", incomplete_expired: "canceled", paused: "paused",
};

// Always re-read the subscription: Stripe doesn't guarantee event order, so the payload may be stale.
async function sync(id: string) {
  const sub = await stripe!.subscriptions.retrieve(id);
  const workspaceId = sub.metadata.workspaceId;
  const item = sub.items.data[0];
  // The MeWeBe Limited Stripe account is shared by several products: act only on MeweMarket's subscriptions
  // (venture tag from our checkout, or on one of MeweMarket's stored prices).
  if (sub.metadata.venture !== "mewemarket" && !planFromPrice(item?.price)) return;
  // A switch in the portal changes the price, not the metadata: the stored price's lookup key names the plan.
  const planId = planFromPrice(item?.price) ?? sub.metadata.planId;
  if (!workspaceId || !planId) return;
  await applyStripeSubscription({
    workspaceId, planId,
    status: STATUS[sub.status] ?? "past_due",
    interval: item?.price.recurring?.interval ?? "month",
    customerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    subscriptionId: sub.id,
    periodEnd: item?.current_period_end ? new Date(item.current_period_end * 1000) : null,
    trialEnd: sub.trial_end ? new Date(sub.trial_end * 1000) : null,
  });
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
    }
  } catch (e) {
    await releaseStripeEvent(event.id);
    throw e;
  }
  return Response.json({ received: true });
}
