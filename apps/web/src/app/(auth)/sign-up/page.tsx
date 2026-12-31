import type { Metadata } from "next";
import { SocialButtons } from "@/components/social-buttons";
import { parsePlanIntent, planQuery } from "@/lib/plan-intent";
import { enabledProviders } from "@/lib/providers";
import { safeNext } from "@/lib/safe-next";
import { SignUpForm } from "./form";

export const metadata: Metadata = { title: "Create your account", robots: { index: false, follow: true } };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ app?: string; next?: string; plan?: string; interval?: string }> }) {
  const { app, next, plan, interval } = await searchParams;
  const appSlug = app && /^[a-z0-9-]{1,60}$/.test(app) ? app : undefined;
  const intent = parsePlanIntent(plan, interval);
  return (
    <>
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mb-6 mt-1 text-sm text-[var(--muted)]">
        {intent
          ? `Your workspace starts with a 14-day Business trial, no card needed. To keep the ${intent.plan.name} plan after it, add a card in the next step: nothing is charged until the trial ends, and you can cancel before then.`
          : plan === "supporter"
            ? "The $1 a month supporter plan isn't open yet, so nothing will be charged. You can create a free account now (it includes a 14-day Business trial, no card needed), and the supporter option will appear on your billing page when it opens."
            : "14-day Business trial. No card needed."}
      </p>
      <SocialButtons providers={enabledProviders()} />
      <SignUpForm app={appSlug} next={safeNext(next, "") || undefined} planQuery={planQuery(intent) || undefined} />
    </>
  );
}
