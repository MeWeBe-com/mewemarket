import "server-only";
import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
export const billingEnabled = stripe !== null;

/**
 * MeweMarket's own branded Stripe customer-portal configuration (bpc_...): its name, terms/privacy links,
 * return page, cancel-at-period-end and plan switching limited to MeweMarket's plans. Without it Stripe uses
 * the account's shared default portal.
 */
// Either name works (STRIPE_PORTAL_CONFIGURATION_ID is the name used in MeWeBe's shared payment notes).
const portalConfig = (process.env.STRIPE_PORTAL_CONFIGURATION || process.env.STRIPE_PORTAL_CONFIGURATION_ID)?.trim();
export const portalConfiguration = portalConfig && /^bpc_[A-Za-z0-9]+$/.test(portalConfig) ? portalConfig : undefined;
