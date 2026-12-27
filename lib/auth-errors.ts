import { DB_UNAVAILABLE } from "@/lib/db";

/**
 * Messages the sign-in panel may show. The `error` query parameter is only ever
 * matched against this list, never printed, so a crafted link can't put words
 * on the page.
 */
export const ACCOUNT_CREATED = "Account created — please sign in.";

const KNOWN: Record<string, string> = {
  AccessDenied: "Access denied. This app is currently invite-only.",
  [ACCOUNT_CREATED]: "Your account is ready. Please sign in.",
};

/** Whether signing in failed because of the database, not a wrong email or password. */
export function isDatabaseFailure(e: unknown): boolean {
  // Auth.js wraps whatever `authorize` threw.
  const cause = e instanceof Error ? (e.cause as { err?: unknown } | undefined)?.err : undefined;
  return cause instanceof Error && cause.message === DB_UNAVAILABLE;
}

export function describeAuthError(error: string): string {
  return KNOWN[error] ?? "We couldn't sign you in just now. Please try again in a moment.";
}
