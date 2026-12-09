"use client";
import { useEffect, useState } from "react";
import { ResendVerification } from "@/components/resend-verification";

export function CheckEmailAddress({ legacyEmail }: { legacyEmail?: string }) {
  const [email, setEmail] = useState<string | null>(legacyEmail ?? null);
  useEffect(() => {
    if (legacyEmail) return;
    try { setEmail(sessionStorage.getItem("mm_check_email")); } catch {}
  }, [legacyEmail]);
  return (
    <>
      <p className="mt-3 text-[var(--muted)]">
        We sent a verification link to {email ? <strong className="text-[var(--fg)]">{email}</strong> : "your inbox"}.
        Click it to finish setting up your account.
      </p>
      <p className="mt-2 text-sm text-[var(--muted)]">Nothing after a few minutes? Check your spam folder, or:</p>
      <div className="mt-2">{email ? <ResendVerification email={email} /> : null}</div>
    </>
  );
}
