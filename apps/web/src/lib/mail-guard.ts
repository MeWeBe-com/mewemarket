import "server-only";
import { createHash } from "node:crypto";
import { redis } from "./redis";
import { clientIp as visitorIp } from "./client-ip";

/**
 * Daily caps on account e-mail sent to an address someone typed (sign-up verification, password reset,
 * magic link, invitation).
 *
 * Better Auth's own limiter (rateLimit in auth.ts) counts per minute, so a bot that posts slowly, or from many
 * addresses, could still make the sign-up form e-mail strangers ("subscription bombing", seen on a sister
 * MeWeBe site on 26 Nov 2026). That hurts the sending domain's reputation. Two layers, counted in Redis
 * (shared by the PM2 cluster), keyed by hashes only, so no address or IP is stored in clear:
 *   - per client IP per 24 h on the auth POST endpoints that send mail (the route answers 429 over the cap);
 *   - per address per 24 h and in total per 24 h on the mail itself (over a cap the mail is skipped silently,
 *     so the answer is the same whether or not the address exists).
 * Fails closed in production: if Redis is down, no account mail is sent. Without REDIS_URL (local dev) the
 * caps are off, and email.ts only logs mail anyway.
 */

const DAY = 24 * 60 * 60;
const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
export const LIMITS = {
  perIp: num(process.env.AUTH_MAIL_PER_IP_DAY, 20),
  perAddress: num(process.env.AUTH_MAIL_PER_ADDRESS_DAY, 3),
  total: num(process.env.AUTH_MAIL_TOTAL_DAY, 300),
};

/** Better Auth paths (after /api/auth) whose POST can send an e-mail to a typed address. */
// Invitations e-mail a typed address too, so they share the per-IP daily cap (MM-P1-05).
const MAIL_PATHS = ["/sign-up/email", "/send-verification-email", "/forget-password", "/request-password-reset", "/sign-in/magic-link", "/organization/invite-member"];

export function guardedAuthPath(pathname: string): string | null {
  const p = pathname.replace(/^\/api\/auth/, "").replace(/\/+$/, "");
  return MAIL_PATHS.includes(p) ? p : null;
}

const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);
const today = () => new Date().toISOString().slice(0, 10);

/** Adds one to a daily counter and says whether it is still within `max`. Throws if Redis fails. */
async function within(key: string, max: number): Promise<boolean> {
  if (!redis) return true;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, DAY);
  return count <= max;
}

export function clientIp(headers: Headers): string {
  return visitorIp(headers) ?? "unknown";
}

/** Per-IP daily cap on the auth POSTs that send mail. False means answer 429. */
export async function allowAuthRequest(ip: string): Promise<boolean> {
  try {
    return await within(`mailguard:ip:${today()}:${hash(ip)}`, LIMITS.perIp);
  } catch (e) {
    console.error("[mail-guard] redis error, failing closed", (e as Error).message);
    return false;
  }
}

/** Per-address and total daily caps. False means skip the mail (silently). */
export async function allowMail(to: string): Promise<boolean> {
  try {
    const d = today();
    if (!(await within(`mailguard:to:${d}:${hash(to.trim().toLowerCase())}`, LIMITS.perAddress))) return false;
    return await within(`mailguard:total:${d}`, LIMITS.total);
  } catch (e) {
    console.error("[mail-guard] redis error, failing closed", (e as Error).message);
    return false;
  }
}
