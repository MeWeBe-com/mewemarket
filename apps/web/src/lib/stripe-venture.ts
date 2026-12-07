// Which product a Stripe event belongs to. The MeWeBe Limited Stripe account is shared by several products, so the
// webhook answers 200 and does nothing (never claims the event) unless it is MeweMarket's.
// Kept free of server-only imports so it can be unit-tested (stripe-venture.test.ts).

export const VENTURE = "mewemarket";

type Meta = Record<string, string> | null | undefined;
type SubLike = { metadata?: Meta; items?: { data?: { price?: { lookup_key?: string | null } | null }[] } };
type Obj = Record<string, unknown> & { metadata?: Meta };
export type StripeEventLike = { type: string; data: { object: Obj } };

/** A subscription is MeweMarket's when it carries our venture tag or sits on one of our stored prices. */
export function subscriptionIsOurs(sub: SubLike | null | undefined): boolean {
  if (!sub) return false;
  if (sub.metadata?.venture === VENTURE) return true;
  return (sub.items?.data ?? []).some((i) => (i.price?.lookup_key ?? "").startsWith(`${VENTURE}_`));
}

const idOf = (v: unknown): string | null =>
  typeof v === "string" ? v : v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string" ? (v as { id: string }).id : null;

/**
 * True when the event is MeweMarket's. `getSubscription` is only called for an invoice or checkout session whose own
 * payload doesn't say (e.g. an invoice without subscription metadata); any other product's event resolves to false.
 */
export async function isOurEvent(event: StripeEventLike, getSubscription: (id: string) => Promise<SubLike | null>): Promise<boolean> {
  const o = event.data.object;
  if (event.type.startsWith("checkout.session.")) {
    if (o.metadata?.venture === VENTURE) return true;
    // The super-admin $1 live payment test (before it carried the venture tag).
    if (o.metadata?.purpose === "live-payment-test") return true;
    const sub = idOf(o.subscription);
    return sub ? subscriptionIsOurs(await getSubscription(sub)) : false;
  }
  if (event.type.startsWith("customer.subscription.")) return subscriptionIsOurs(o as SubLike);
  if (event.type.startsWith("invoice.")) {
    const parent = o.parent as { subscription_details?: { metadata?: Meta; subscription?: unknown } } | null | undefined;
    if (parent?.subscription_details?.metadata?.venture === VENTURE) return true;
    const sub = idOf(parent?.subscription_details?.subscription) ?? idOf(o.subscription);
    return sub ? subscriptionIsOurs(await getSubscription(sub)) : false;
  }
  return false;
}
