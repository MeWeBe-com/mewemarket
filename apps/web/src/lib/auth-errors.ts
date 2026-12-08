// Messages shown to people for auth errors. Raw "403" / "Forbidden" / "Invalid origin" texts from the server must
// never reach the page (a visitor from ChatGPT saw five of them on sign-up and left): they all mean "this page is
// stale or came from another address", which a reload fixes.

type AuthError = { status?: number; code?: string; message?: string } | null | undefined;

export const RELOAD_MESSAGE = "Please reload and try again.";

export function isUnverified(error: AuthError) {
  return error?.code === "EMAIL_NOT_VERIFIED";
}

export function friendlyAuthError(error: AuthError, fallback: string): string {
  if (!error) return fallback;
  const msg = error.message ?? "";
  if (error.status === 429) return "Too many attempts. Please wait a minute and try again.";
  if (error.status === 403 || /\b403\b|forbidden|invalid origin|origin|csrf/i.test(msg)) return RELOAD_MESSAGE;
  if (!msg || /^[A-Z_]+$/.test(msg)) return fallback;
  return msg;
}
