"use server";
import { PLANS, canManageWorkspace, getSubscription, setStripeCustomer } from "@mewe/core";
import { redirect } from "next/navigation";
import { requireWorkspace } from "@/lib/session";
import { portalConfiguration, stripe } from "@/lib/stripe";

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
  if (sub?.sub.stripeSubscriptionId && sub.sub.status !== "canceled") return portalAction(slug);
  // Keep the rest of the free trial: Stripe takes the card now and charges when the trial ends.
  // Stripe needs trial_end at least 48 hours ahead, so a trial ending sooner bills straight away.
  const trialEndsAt = sub?.sub.status === "trialing" ? sub.sub.trialEndsAt : null;
  const trialEnd = trialEndsAt && trialEndsAt.getTime() > Date.now() + 2 * 86_400_000 ? Math.floor(trialEndsAt.getTime() / 1000) : undefined;
  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: workspace.id,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: interval === "year" ? plan.priceYearlyCents : plan.priceMonthlyCents,
        recurring: { interval },
        product_data: { name: `MeweMarket ${plan.name}` },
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
  const { workspace, stripe } = await owner(slug);
  const sub = await getSubscription(workspace.id);
  if (!sub?.sub.stripeCustomerId) redirect(`/${slug}/billing`);
  const portal = await stripe.billingPortal.sessions.create({
    customer: sub.sub.stripeCustomerId,
    return_url: `${appUrl}/${slug}/billing`,
    ...(portalConfiguration ? { configuration: portalConfiguration } : {}),
  });
  redirect(portal.url);
}
