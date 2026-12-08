"use client";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { friendlyAuthError } from "@/lib/auth-errors";

const WAIT = 60; // seconds between sends (the server also caps per IP, per address and per day)

/** "Resend verification email" with a visible cooldown. The answer never says whether the address has an account. */
export function ResendVerification({ email, callbackURL = "/onboarding" }: { email: string; callbackURL?: string }) {
  const [left, setLeft] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  async function resend() {
    if (!email || left > 0 || pending) return;
    setPending(true);
    const { error } = await authClient.sendVerificationEmail({ email, callbackURL });
    setPending(false);
    setLeft(WAIT);
    setMsg(error && error.status !== 400
      ? { ok: false, text: friendlyAuthError(error, "Could not send the email. Please try again.") }
      : { ok: true, text: "If that address needs verifying, a new link is on its way. Check your inbox and spam folder." });
  }

  return (
    <div className="space-y-2 text-sm">
      <button type="button" onClick={resend} disabled={!email || left > 0 || pending}
        className="font-semibold text-accent hover:underline disabled:cursor-not-allowed disabled:text-[var(--muted)] disabled:no-underline">
        {pending ? "Sending…" : left > 0 ? `Resend verification email (${left}s)` : "Resend verification email"}
      </button>
      {msg && <p role="status" className={msg.ok ? "text-emerald-600" : "text-red-600"}>{msg.text}</p>}
    </div>
  );
}
