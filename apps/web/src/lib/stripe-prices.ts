import "server-only";
import { PLANS } from "@mewe/core";
import type Stripe from "stripe";
import { stripe } from "./stripe";

/**
 * MeweMarket's stored Stripe prices, one per paid plan and interval, found by lookup key
 * (`mewemarket_<plan>_<month|year>`). They are created once by `infra/stripe-test.mjs setup-prices`, which also adds
 * them to MeweMarket's branded portal configuration, so customers can switch plans in "Manage billing" — only between
 * MeweMarket's own plans, never another MeWeBe site's.
 */
export const priceLookupKey = (planId: string, interval: "month" | "year") => `mewemarket_${planId}_${interval}`;

const cache = new Map<string, { id: string | null; at: number }>();

/** The stored price for a plan, or null (checkout then falls back to an inline price). Cached for 10 minutes. */
export async function storedPriceId(planId: string, interval: "month" | "year"): Promise<string | null> {
  if (!stripe) return null;
  const key = priceLookupKey(planId, interval);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.id;
  const plan = PLANS.find((p) => p.id === planId);
  const want = plan ? (interval === "year" ? plan.priceYearlyCents : plan.priceMonthlyCents) : -1;
  const res = await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 });
  const price = res.data[0];
  // Only use it if it still matches the price on our pricing page.
  const id = price && price.unit_amount === want && price.currency === "usd" && price.recurring?.interval === interval ? price.id : null;
  cache.set(key, { id, at: Date.now() });
  return id;
}

/** The plan a subscription is on, read from its stored price's lookup key (set when a customer switches in the portal). */
export function planFromPrice(price: Pick<Stripe.Price, "lookup_key"> | null | undefined): string | null {
  const m = price?.lookup_key?.match(/^mewemarket_([a-z]+)_(month|year)$/);
  return m && PLANS.some((p) => p.id === m[1] && p.priceMonthlyCents > 0) ? m[1]! : null;
}
