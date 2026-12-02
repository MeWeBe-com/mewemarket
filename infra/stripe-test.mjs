// Stripe TEST-MODE helper for the deploy workflow ("stripe-test" task). Refuses to run with a live key.
//   node infra/stripe-test.mjs verify <email>   mark a test sign-up's e-mail as verified
//   node infra/stripe-test.mjs report <slug>    show the workspace's subscription and recent stripe_events (read-only; any key)
//   node infra/stripe-test.mjs events           recent stripe_events + subscriptions linked to Stripe (read-only; any key)
//   node infra/stripe-test.mjs event <slug>     send one test event: update the workspace's test subscription
//                                              in Stripe (-> customer.subscription.updated to the webhook)
// Run from the app folder; reads .env itself so no secret is on a command line.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const env = {};
for (const raw of readFileSync(".env", "utf8").split(/\r?\n/)) {
  const m = raw.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^(["'])(.*)\1$/, "$2");
}
const key = env.STRIPE_SECRET_KEY ?? "";
// `report` only reads MeweMarket's own database (no Stripe call, no change), so it also runs with a live key,
// e.g. to confirm a real checkout reached the webhook. Everything else is test mode only.
// setup-prices writes to Stripe on purpose (live included): it is the one-off MeweMarket price setup.
const readOnly = ["report", "events", "portal", "setup-prices"].includes(process.argv[2]);
if (!readOnly && !/^(sk|rk)_test_/.test(key)) {
  // Only the kind of key is printed, never the key.
  const kind = key ? (key.match(/^[a-z]+_(test|live)_/)?.[0] ?? `unrecognised (${key.length} chars)`) : "not set";
  console.error(`Refusing: STRIPE_SECRET_KEY is not a test-mode key (it is ${kind}).`);
  process.exit(1);
}

// pnpm keeps each package's dependencies in its own folder: postgres belongs to packages/db, stripe to apps/web.
const postgres = createRequire(new URL("../packages/db/package.json", import.meta.url))("postgres");
const Stripe = createRequire(new URL("../apps/web/package.json", import.meta.url))("stripe");
const sql = postgres(env.DATABASE_URL, { max: 1 });
// Read-only commands only GET from Stripe (portal); nothing is created or changed.
const stripe = key ? new Stripe(key) : null;
const [cmd, arg] = process.argv.slice(2);

async function sub(slug) {
  const [row] = await sql`select w.id, w.name, w.slug, s.plan_id, s.status, s.stripe_customer_id, s.stripe_subscription_id, s.trial_ends_at, s.current_period_end, s.updated_at
    from workspaces w left join subscriptions s on s.workspace_id = w.id where w.slug = ${slug}`;
  if (!row) throw new Error(`No workspace ${slug}`);
  return row;
}
const events = () => sql`select id, type, processed_at from stripe_events order by processed_at desc limit 8`;

try {
  if (cmd === "verify") {
    if (!/^stripe-test[^@]*@mewemarket\.com$/.test(arg ?? "")) throw new Error("Only stripe-test…@mewemarket.com addresses can be verified here.");
    const r = await sql`update users set email_verified = true where email = ${arg} returning email`;
    console.log(r.length ? `verified ${arg}` : `no user ${arg}`);
  } else if (cmd === "portal") {
    // Which products/prices the site's portal configuration lets customers switch between (read-only GETs).
    const id = (env.STRIPE_PORTAL_CONFIGURATION || env.STRIPE_PORTAL_CONFIGURATION_ID || "").trim();
    if (!id) throw new Error("No portal configuration in .env");
    // Newer API versions only return the product list when it is expanded.
    const c = await stripe.billingPortal.configurations.retrieve(id, { expand: ["features.subscription_update.products"] });
    const su = c.features.subscription_update;
    console.log({ id: c.id, active: c.active, name: c.name, headline: c.business_profile?.headline, return_url: c.default_return_url,
      cancel: c.features.subscription_cancel?.mode, switching_enabled: su?.enabled, proration: su?.proration_behavior });
    for (const p of su?.products ?? []) {
      const prod = await stripe.products.retrieve(p.product);
      for (const priceId of p.prices) {
        const pr = await stripe.prices.retrieve(priceId);
        console.log(`  ${prod.name} | ${pr.id} | ${pr.currency} ${(pr.unit_amount ?? 0) / 100} / ${pr.recurring?.interval} | lookup_key=${pr.lookup_key ?? "-"} | active=${pr.active}`);
      }
    }
  } else if (cmd === "setup-prices") {
    // MeweMarket's stored prices (idempotent): one product per paid plan, a monthly and a yearly price with lookup
    // keys mewemarket_<plan>_<month|year>, amounts from packages/core/src/plans.ts; then attach them to MeweMarket's
    // portal configuration so customers can switch between MeweMarket's plans only.
    const src = readFileSync(new URL("../packages/core/src/plans.ts", import.meta.url), "utf8");
    const plans = [...src.matchAll(/id: "([a-z]+)", name: "([^"]+)", priceMonthlyCents: (\d[\d_]*), priceYearlyCents: (\d[\d_]*)/g)]
      .map((m) => ({ id: m[1], name: m[2], month: Number(m[3].replaceAll("_", "")), year: Number(m[4].replaceAll("_", "")) }))
      .filter((p) => p.month > 0);
    if (plans.length === 0) throw new Error("Could not read the paid plans from plans.ts");
    const configId = (env.STRIPE_PORTAL_CONFIGURATION || env.STRIPE_PORTAL_CONFIGURATION_ID || "").trim();
    if (!/^bpc_/.test(configId)) throw new Error("No portal configuration (bpc_...) in .env");
    const products = [];
    for (const p of plans) {
      const found = await stripe.products.search({ query: `metadata["site"]:"mewemarket" AND metadata["planId"]:"${p.id}"`, limit: 1 });
      const product = found.data[0] ?? await stripe.products.create({
        name: `MeweMarket ${p.name}`,
        description: `MeweMarket (mewemarket.com) ${p.name} plan. Manage or cancel any time from Plan & billing.`,
        metadata: { site: "mewemarket", planId: p.id },
      });
      const ids = [];
      for (const [interval, amount] of [["month", p.month], ["year", p.year]]) {
        const key = `mewemarket_${p.id}_${interval}`;
        let price = (await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 })).data[0];
        if (price && (price.unit_amount !== amount || price.recurring?.interval !== interval || price.product !== product.id)) {
          // Amount changed on the pricing page: a new price takes over the lookup key; the old one stays for existing customers.
          price = null;
        }
        if (!price) {
          price = await stripe.prices.create({ product: product.id, currency: "usd", unit_amount: amount, recurring: { interval },
            lookup_key: key, transfer_lookup_key: true, nickname: `MeweMarket ${p.name} (${interval === "year" ? "yearly" : "monthly"})`,
            metadata: { site: "mewemarket", planId: p.id, interval } });
          console.log(`created ${key} ${price.id} $${amount / 100}/${interval}`);
        } else console.log(`exists  ${key} ${price.id} $${amount / 100}/${interval}`);
        ids.push(price.id);
      }
      products.push({ product: product.id, prices: ids });
    }
    const c = await stripe.billingPortal.configurations.retrieve(configId);
    await stripe.billingPortal.configurations.update(configId, {
      features: { subscription_update: { enabled: true, products, default_allowed_updates: ["price"],
        proration_behavior: c.features.subscription_update?.proration_behavior ?? "create_prorations" } },
    });
    console.log(`portal ${configId}: switching between ${products.length} MeweMarket products / ${products.length * 2} prices`);
  } else if (cmd === "events") {
    // Recent webhook events and paid subscriptions (ids and statuses only; no customer details).
    console.log("stripe_events:", await events());
    console.log("subscriptions with Stripe:", await sql`select w.slug, s.plan_id, s.status, s.trial_ends_at, s.updated_at
      from subscriptions s join workspaces w on w.id = s.workspace_id where s.stripe_subscription_id is not null order by s.updated_at desc limit 10`);
  } else if (cmd === "report") {
    console.log("subscription:", await sub(arg));
    console.log("stripe_events:", await events());
  } else if (cmd === "event") {
    const s = await sub(arg);
    if (!s.stripe_subscription_id) throw new Error("Workspace has no Stripe subscription yet.");
    const before = (await events()).length;
    const t0 = Date.now();
    await stripe.subscriptions.update(s.stripe_subscription_id, { metadata: { workspaceId: s.id, planId: s.plan_id, webhookTest: new Date().toISOString() } });
    console.log(`updated ${s.stripe_subscription_id}; waiting for the webhook…`);
    let row;
    for (let i = 0; i < 30 && !row; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      [row] = await sql`select id, type, processed_at from stripe_events where type = 'customer.subscription.updated' and processed_at > to_timestamp(${t0 / 1000}) order by processed_at desc limit 1`;
    }
    console.log(row ? `webhook OK: ${row.type} ${row.id} recorded at ${row.processed_at.toISOString()} (${((+row.processed_at - t0) / 1000).toFixed(1)}s)` : "no event recorded within 60s");
    const [e] = await stripe.events.list({ type: "customer.subscription.updated", limit: 1 }).then((r) => r.data);
    if (e) console.log(`Stripe: event ${e.id}, pending webhooks ${e.pending_webhooks}`);
    void before;
    if (!row) process.exitCode = 1;
  } else {
    throw new Error("usage: verify <email> | report <slug> | events | portal | setup-prices | event <slug>");
  }
} catch (e) {
  console.error(e.message); process.exitCode = 1;
} finally {
  await sql.end();
}
