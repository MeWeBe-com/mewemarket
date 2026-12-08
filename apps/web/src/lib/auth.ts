import { db, schema } from "@mewe/db";
import { currentPlan, deleteHostedTenants, isUsableWorkspaceSlug, removeHostedMember, type Role, startTrial, syncHostedRole } from "@mewe/core";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink, organization, twoFactor } from "better-auth/plugins";
import { sendMail as sendMailRaw } from "./email";
import { allowMail } from "./mail-guard";
import { ac, roles } from "./permissions";

const appUrl = process.env.APP_URL ?? "http://localhost:3000";
import { redis as sharedRedis } from "./redis";

const redis = sharedRedis;

/** Account mail goes through the daily per-address and total caps (lib/mail-guard.ts); over a cap it is skipped silently. */
const sendMail: typeof sendMailRaw = async (mail) => {
  if (await allowMail(mail.to)) await sendMailRaw(mail);
  else console.warn("[mail-guard] daily cap reached, account mail skipped");
};

/**
 * Welcome e-mail (MM-P2-06), once per person, after their address is verified (or at sign-up for social accounts,
 * which arrive verified). Fixed wording only: nothing the person typed is repeated. Goes through the same daily
 * mail caps as other account mail. A Redis flag keeps it to one, even if the address is verified again later.
 */
async function sendWelcome(user: { id: string; email: string }) {
  if (redis && !(await redis.set(`welcome-sent:${user.id}`, "1", "EX", 60 * 60 * 24 * 365, "NX"))) return;
  await sendMail({
    to: user.email,
    subject: "Welcome to MeweMarket",
    heading: "Welcome to MeweMarket",
    body: "Your account is ready. Create your workspace, then add the apps your business runs on: each one opens with optional sample data so you can try it straight away. Your workspace starts with a 14-day Business trial, and the Free plan keeps 3 users and 3 apps free after that.\n\nIf you need a hand, reply to this e-mail or use the contact page.",
    cta: { label: "Open MeweMarket", url: `${appUrl}/dashboard` },
  }).catch((e) => console.error("[welcome] mail failed", (e as Error).message));
}

const social: Parameters<typeof betterAuth>[0]["socialProviders"] = {};
if (process.env.GOOGLE_CLIENT_ID)
  social.google = { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET! };
if (process.env.FACEBOOK_CLIENT_ID)
  social.facebook = { clientId: process.env.FACEBOOK_CLIENT_ID, clientSecret: process.env.FACEBOOK_CLIENT_SECRET! };
if (process.env.GITHUB_CLIENT_ID)
  social.github = { clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET! };

/** Hosted-app sync must not block the workspace change itself; failures are logged for follow-up. */
async function hostedSync(what: string, fn: () => Promise<unknown>) {
  try { await fn(); } catch (e) { console.error(`hosted ${what} sync failed`, e); }
}

export const auth = betterAuth({
  hooks: {
    // Leaving a workspace fires no organization hook, so catch the endpoint.
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/organization/leave") return;
      // The endpoint returns the member that left.
      const left = ctx.context.returned as { userId?: string; organizationId?: string } | undefined;
      if (left?.userId && left.organizationId) await hostedSync("leave", () => removeHostedMember(left.organizationId!, left.userId!));
    }),
  },
  appName: "MeweMarket",
  baseURL: appUrl,
  // Requests from www (if one ever gets past the www -> apex redirect) must not fail Better Auth's origin check
  // with a bare 403: a visitor from ChatGPT hit that on sign-up five times and left.
  trustedOrigins: [...new Set([appUrl, new URL(appUrl).origin, "https://mewemarket.com", "https://www.mewemarket.com"])],
  secret: process.env.AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
      organization: schema.workspaces,
      member: schema.members,
      invitation: schema.invitations,
      twoFactor: schema.twoFactors,
    },
  }),
  // Shared across PM2 cluster instances: rate limits and session cache.
  secondaryStorage: redis
    ? {
        get: (key) => redis.get(key),
        set: async (key, value, ttl) => {
          if (ttl) await redis.set(key, value, "EX", ttl);
          else await redis.set(key, value);
        },
        delete: async (key) => {
          await redis.del(key);
        },
        getAndDelete: (key) => redis.getdel(key),
        // TTL only on creation, per the SecondaryStorage contract.
        increment: async (key, ttl) => {
          const [[, count]] = (await redis.multi().incr(key).exec()) as [[null, number]];
          if (count === 1) await redis.expire(key, ttl);
          return count;
        },
      }
    : undefined,
  // X-Real-IP is set by nginx from Cloudflare's CF-Connecting-IP (trusted Cloudflare ranges only), so a
  // visitor cannot fake it; X-Forwarded-For holds two entries behind Cloudflare + nginx (see lib/client-ip.ts).
  advanced: { ipAddress: { ipAddressHeaders: ["x-real-ip"] } },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: { "/sign-in/*": { window: 60, max: 10 }, "/sign-up/*": { window: 60, max: 5 }, "/forget-password": { window: 300, max: 3 } },
  },
  user: {
    additionalFields: { role: { type: "string", defaultValue: "user", input: false } },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) =>
      sendMail({
        to: user.email, subject: "Reset your MeweMarket password", heading: "Reset your password",
        body: "Someone asked to reset the password for this account. If that wasn't you, ignore this email.",
        cta: { label: "Choose a new password", url },
      }),
  },
  emailVerification: {
    sendOnSignUp: true,
    // Signing in to an unverified account sends a fresh link (so "We've sent you a new link" is true).
    // The daily mail caps in mail-guard still apply.
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    afterEmailVerification: async (user) => sendWelcome(user),
    sendVerificationEmail: async ({ user, url }) =>
      sendMail({
        // Fixed wording: nothing the sign-up form collected (e.g. the name) is repeated in the email.
        to: user.email, subject: "Confirm your email for MeweMarket", heading: "Confirm your email address",
        body: "Confirm your email address to finish setting up your MeweMarket account. If you didn't sign up, you can ignore this email.",
        cta: { label: "Verify email", url },
      }),
  },
  socialProviders: social,
  databaseHooks: {
    user: { create: { after: async (user) => { if (user.emailVerified) await sendWelcome(user); } } },
  },
  session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
  plugins: [
    organization({
      ac,
      roles,
      creatorRole: "owner",
      // Plan seat limit; -1 means unlimited.
      membershipLimit: async (_user, ws) => {
        const n = (await currentPlan(ws.id)).limits.users;
        return n < 0 ? 100_000 : n;
      },
      sendInvitationEmail: async ({ id, email }) =>
        sendMail({
          // Fixed wording: the inviter's name and the workspace name are typed by users, so they are not put in the
          // email (it would let anyone send our domain's mail with their own text). The invite page shows them after sign-in.
          to: email, subject: "You're invited to a workspace on MeweMarket", heading: "You're invited to a MeweMarket workspace",
          body: "Someone has invited you to join their workspace on MeweMarket. Open the invitation to see who invited you and to accept it. If you weren't expecting this, you can ignore this email.",
          cta: { label: "Accept invitation", url: `${appUrl}/invite/${id}` },
        }),
      organizationHooks: {
        // The slug is the company's address (mewemarket.com/{slug}), so it may not shadow a site page.
        beforeCreateOrganization: async ({ organization: ws }) => {
          if (!isUsableWorkspaceSlug(String(ws.slug ?? ""))) throw new APIError("BAD_REQUEST", { message: "That address is not available. Try another." });
        },
        beforeUpdateOrganization: async ({ organization: ws }) => {
          if (ws.slug !== undefined && !isUsableWorkspaceSlug(String(ws.slug))) throw new APIError("BAD_REQUEST", { message: "That address is not available. Try another." });
        },
        afterCreateOrganization: async ({ organization: ws }) => startTrial(ws.id),
        // Hosted apps (e.g. the CRM) have their own member lists; keep them in step so access ends when it should.
        afterRemoveMember: async ({ member }) => hostedSync("remove", () => removeHostedMember(member.organizationId, member.userId)),
        afterUpdateMemberRole: async ({ member }) => hostedSync("role", () => syncHostedRole(member.organizationId, member.userId, member.role as Role)),
        // Before, so a failure leaves the workspace in place to try again rather than orphaning its CRM data.
        beforeDeleteOrganization: async ({ organization: ws }) => deleteHostedTenants(ws.id),
      },
    }),
    twoFactor({ issuer: "MeweMarket" }),
    magicLink({
      sendMagicLink: async ({ email, url }) =>
        sendMail({ to: email, subject: "Your MeweMarket sign-in link", heading: "Sign in to MeweMarket", body: "This link expires in 5 minutes.", cta: { label: "Sign in", url } }),
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
