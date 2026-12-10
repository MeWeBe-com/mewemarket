import { TextLink } from "@/components/ui";
import { CheckEmailAddress } from "./address";

// The address comes from this browser tab (set by the sign-up form), not from the URL. `?email=` is still read so links
// opened from before this change keep working, but nothing new puts the address in a URL.
export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return (
    <div className="text-center">
      <h1 className="text-2xl font-bold">Check your email</h1>
      <CheckEmailAddress legacyEmail={email} />
      <p className="mt-6 text-sm"><TextLink href="/sign-in">Back to sign in</TextLink></p>
    </div>
  );
}
