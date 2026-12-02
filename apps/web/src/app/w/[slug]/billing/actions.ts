"use server";
import { PLANS, canManageWorkspace, getSubscription, setStripeCustomer } from "@mewe/core";
import { redirect } from "next/navigation";
import { requireWorkspace } from "@/lib/session";
import { portalConfiguration, stripe } from "@/lib/stripe";
import { storedPriceId } from "@/lib/stripe-prices";

const appUrl = process.env.APP_URL ?? "http://localhost:3000";

async function owner(slug: string) {
  const ctx = await requireWorkspace(slug);
  if (!canManageWorkspace(ctx.role)) redirect(`/${slug}/billing?error=${encodeURIComponent("Only owners and admins can change the plan.")}`);
  if (!stripe) redirect(`/${slug}/billing?error=${encodeURIComponent("Online payments are not switched on yet.")}`);
  return { ...ctx, stripe };
}

export async function checkoutAction(slug: string, planId: string, interval: "month" | "year") {
  const { workspace, session, stripe } = await owner(slug);
  const plan = PLANS.find((p) => p.id === planId && p.priceMonthlyCents > 0);
  if (!plan || (interval !== "month" && interval !== "year")) redirect(`/${slug}/billing`);
  const sub = await getSubscription(workspace.id);
  let customer = sub?.sub.stripeCustomerId ?? undefined;
  if (!customer) {
    customer = (await stripe.customers.create({ name: workspace.name, email: session.user.email, metadata: { workspaceId: workspace.id } })).id;
    await setStripeCustomer(workspace.id, customer);
  }
  // Already paying: plan changes go through the portal so proration is handled by Stripe.
  // Already paying: plan changes go through MeweMarket's portal, opened straight on its "switch plan" screen.
  if (sub?.sub.stripeSubscriptionId && sub.sub.status !== "canceled") return openPortal(slug, true);
  // Keep the rest of the free trial: Stripe takes the card now and charges when the trial ends.
  // Stripe needs trial_end at least 48 hours ahead, so a trial ending sooner bills straight away.
  const trialEndsAt = sub?.sub.status === "trialing" ? sub.sub.trialEndsAt : null;
  const trialEnd = trialEndsAt && trialEndsAt.getTime() > Date.now() + 2 * 86_400_000 ? Math.floor(trialEndsAt.getTime() / 1000) : undefined;
  const priceId = await storedPriceId(plan.id, interval);
  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: workspace.id,
    // Stored price (switchable in the portal) when it exists; otherwise an inline price as before.
    line_items: [priceId ? { quantity: 1, price: priceId } : {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: interval === "year" ? plan.priceYearlyCents : plan.priceMonthlyCents,
        recurring: { interval },
        product_data: {
          name: `MeweMarket ${plan.name}`,
          description: `MeweMarket (mewemarket.com) ${plan.name} plan, billed ${interval === "year" ? "yearly" : "monthly"}. Manage or cancel any time from Plan & billing.`,
        },
      },
    }],
    subscription_data: { metadata: { workspaceId: workspace.id, planId: plan.id }, ...(trialEnd ? { trial_end: trialEnd } : {}) },
    payment_method_collection: "always",
    metadata: { workspaceId: workspace.id, planId: plan.id },
    allow_promotion_codes: true,
    success_url: `${appUrl}/${slug}/billing?success=1`,
    cancel_url: `${appUrl}/${slug}/billing`,
  });
  redirect(checkout.url!);
}

export async function portalAction(slug: string) {
  return openPortal(slug, false);
}

async function openPortal(slug: string, switchPlan: boolean) {
  const { workspace, stripe } = await owner(slug);
  const sub = await getSubscription(workspace.id);
  if (!sub?.sub.stripeCustomerId) redirect(`/${slug}/billing`);
  const base = {
    customer: sub.sub.stripeCustomerId,
    return_url: `${appUrl}/${slug}/billing`,
    ...(portalConfiguration ? { configuration: portalConfiguration } : {}),
  };
  let url: string;
  try {
    // "Switch plan" opens the portal on its plan picker; Stripe refuses that when the subscription is on a
    // price the portal can't switch (e.g. an older inline price), so fall back to the portal's home page.
    url = (await stripe.billingPortal.sessions.create(switchPlan && sub.sub.stripeSubscriptionId
      ? { ...base, flow_data: { type: "subscription_update", subscription_update: { subscription: sub.sub.stripeSubscriptionId } } }
      : base)).url;
  } catch {
    url = (await stripe.billingPortal.sessions.create(base)).url;
  }
  redirect(url);
}
