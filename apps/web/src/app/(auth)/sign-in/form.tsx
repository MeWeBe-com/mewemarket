"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Field, Input, TextLink } from "@/components/ui";
import { ResendVerification } from "@/components/resend-verification";
import { authClient } from "@/lib/auth-client";
import { friendlyAuthError, isUnverified } from "@/lib/auth-errors";
import { safeNext } from "@/lib/safe-next";

export function SignInForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [unverified, setUnverified] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setUnverified(null);
    setPending(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    if (mode === "magic") {
      const { error } = await authClient.signIn.magicLink({ email, callbackURL: next });
      if (error) setError(friendlyAuthError(error, "Could not send the link. Please try again."));
      else setSent(true);
    } else {
      const { error } = await authClient.signIn.email({ email, password: String(f.get("password")) });
      if (error) {
        // Unverified: Better Auth has just sent a new link (sendOnSignIn), so the message is true.
        if (isUnverified(error)) setUnverified(email);
        else setError(friendlyAuthError(error, "Sign in failed. Check your email and password."));
      } else {
        router.push(next);
        router.refresh();
      }
    }
    setPending(false);
  }

  if (sent) return <Alert tone="success">Check your inbox. We sent a sign-in link that expires in 5 minutes.</Alert>;

  return (
    <form onSubmit={onSubmit} method="post" className="space-y-4">
      {error && <Alert>{error}</Alert>}
      {unverified && (
        <Alert tone="success">
          <span className="block">Please verify your email first. We&apos;ve sent you a new link.</span>
          <span className="mt-2 block"><ResendVerification email={unverified} callbackURL={next} /></span>
        </Alert>
      )}
      <Field label="Email"><Input name="email" type="email" autoComplete="email" required autoFocus /></Field>
      {mode === "password" && (
        <Field label="Password" hint={<TextLink href="/forgot-password">Forgot password?</TextLink>}>
          <Input name="password" type="password" autoComplete="current-password" required />
        </Field>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Please wait…" : mode === "password" ? "Sign in" : "Email me a sign-in link"}
      </Button>
      <button type="button" className="w-full text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        onClick={() => setMode(mode === "password" ? "magic" : "password")}>
        {mode === "password" ? "Sign in with an email link instead" : "Sign in with a password instead"}
      </button>
      <p className="text-center text-sm text-[var(--muted)]">New here? <TextLink href={next === "/dashboard" ? "/sign-up" : `/sign-up?next=${encodeURIComponent(next)}`}>Create an account</TextLink></p>
    </form>
  );
}
