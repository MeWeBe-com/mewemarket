import { sql } from "@mewe/db";
import { Alert, Button } from "@/components/ui";
import { portalConfiguration, stripe } from "@/lib/stripe";
import { Table } from "../table";
import { openTestBillingPortal, refundLiveTestPayment, startLiveTestPayment } from "./actions";

export const dynamic = "force-dynamic";

type Search = { paid?: string; cancelled?: string; refunded?: string; error?: string; portal?: string };

export default async function StripeTestPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  const mode = /^(sk|rk)_live_/.test(key) ? "live" : stripe ? "test" : "off";
  const dash = mode === "live" ? "https://dashboard.stripe.com" : "https://dashboard.stripe.com/test";

  // The session we just came back from (ids only), and whether its webhook event has been recorded yet.
  let paid: { id: string; status: string; amount: string; paymentIntent: string | null; recorded: boolean; refunded: boolean } | null = null;
  if (sp.paid && stripe && /^cs_[A-Za-z0-9_]+$/.test(sp.paid)) {
    const s = await stripe.checkout.sessions.retrieve(sp.paid, { expand: ["payment_intent.latest_charge"] });
    if (s.metadata?.purpose === "live-payment-test") {
      const pi = s.payment_intent && typeof s.payment_intent !== "string" ? s.payment_intent : null;
      const charge = pi?.latest_charge && typeof pi.latest_charge !== "string" ? pi.latest_charge : null;
      const [row] = await sql<{ n: number }[]>`select count(*)::int n from stripe_events where type = 'checkout.session.completed' and processed_at > now() - interval '1 day'`;
      paid = {
        id: s.id, status: s.payment_status, amount: `$${((s.amount_total ?? 0) / 100).toFixed(2)}`,
        paymentIntent: pi?.id ?? null, recorded: (row?.n ?? 0) > 0, refunded: !!charge?.refunded,
      };
    }
  }
  const events = await sql<{ id: string; type: string; processed_at: Date }[]>`select id, type, processed_at from stripe_events order by processed_at desc limit 15`;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Stripe payment test</h1>
        <p className="mt-1 text-[var(--muted)]">
          A real $1.00 card payment through Stripe Checkout, to prove payments reach Stripe and its webhook reaches MeweMarket.
          It creates no subscription and changes no plan. Refund it below afterwards.
        </p>
        <p className="mt-2 text-sm">
          Stripe mode: <b className={mode === "live" ? "text-red-600" : ""}>{mode}</b>
          {mode === "live" && " (your card is really charged $1.00; refund it below)."}
        </p>
      </div>
      {sp.error && <Alert>{sp.error}</Alert>}
      {sp.cancelled && <Alert>Checkout was cancelled; nothing was charged.</Alert>}
      {sp.refunded && <Alert tone="success">Refund created. It shows in Stripe straight away and reaches the card in 5–10 days.</Alert>}
      {paid && (
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-sm">
          <p className="font-bold">Payment {paid.status === "paid" ? "received" : paid.status}: {paid.amount}</p>
          <p>Checkout session: <a className="underline" target="_blank" rel="noreferrer" href={`${dash}/checkout/sessions/${paid.id}`}>{paid.id}</a></p>
          {paid.paymentIntent && <p>Payment: <a className="underline" target="_blank" rel="noreferrer" href={`${dash}/payments/${paid.paymentIntent}`}>{paid.paymentIntent}</a></p>}
          <p>Webhook event recorded in MeweMarket: <b>{paid.recorded ? "yes ✓" : "not yet, refresh in a few seconds"}</b></p>
          {paid.status === "paid" && !paid.refunded && (
            <form action={refundLiveTestPayment.bind(null, paid.id)}><Button variant="secondary">Refund this $1.00</Button></form>
          )}
          {paid.refunded && <p>Refunded ✓</p>}
        </div>
      )}
      {mode !== "off" && (
        <form action={startLiveTestPayment}><Button>Pay $1.00 {mode === "live" ? "(live)" : "(test)"} with Stripe</Button></form>
      )}
      <section className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-sm">
        <h2 className="font-bold">Billing portal (Manage billing)</h2>
        <p>
          Portal configuration: <b>{portalConfiguration ?? "not set (Stripe's shared default portal is used)"}</b>
          {sp.portal && " · back from the portal"}
        </p>
        <p className="text-[var(--muted)]">Opens the branded portal for a dedicated test customer (no card, no subscription, no charge) so you can check it shows MeweMarket&apos;s name, terms and privacy links.</p>
        {mode !== "off" && portalConfiguration && (
          <form action={openTestBillingPortal}><Button variant="secondary">Open billing portal (test)</Button></form>
        )}
      </section>
      <section>
        <h2 className="mb-3 font-bold">Latest Stripe webhook events received</h2>
        <Table head={["Event", "Type", "Received (UTC)"]} rows={events.map((e) => [
          <a key={e.id} className="underline" target="_blank" rel="noreferrer" href={`${dash}/events/${e.id}`}>{e.id}</a>, e.type, e.processed_at.toISOString().replace("T", " ").slice(0, 19)])}
          empty="No webhook events received yet." />
      </section>
    </div>
  );
}
