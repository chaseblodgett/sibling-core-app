import { ApiError } from "../api/client";

export type AuthErrorContext =
  | "login"
  | "signup"
  | "google"
  | "forgot"
  | "reset"
  | "password"
  | "delete"
  | "profile";

const GENERIC = "That didn't work. Try again.";

// The server's validation messages (service/validation.go), which may arrive
// prefixed "invalid input: ", mapped to the copy in utils/password.ts.
const SERVER_MESSAGES: [match: string, copy: string][] = [
  ["password must be at least 8 characters", "Use at least 8 characters"],
  ["password must be 72 bytes or fewer", "That's too long. Keep it under 72 bytes."],
  ["password can't be your email address", "Pick something other than your email"],
  ["invalid email", "Enter a valid email address"],
];

function waitCopy(retryAfter?: number): string {
  if (!retryAfter || retryAfter <= 0) return "in a few minutes";
  const minutes = Math.ceil(retryAfter / 60);
  return minutes <= 1 ? "in about a minute" : `in about ${minutes} minutes`;
}

/** The message to show for a failed auth request, in Caretree's voice. */
export function friendlyAuthError(err: unknown, context: AuthErrorContext): string {
  if (!(err instanceof ApiError) || err.status >= 500) {
    return "We couldn't reach Caretree. Check your connection and try again.";
  }
  const { status, message } = err;

  if (status === 429) {
    return `Too many tries for now. Take a breather and try again ${waitCopy(err.retryAfter)}.`;
  }
  if (context === "login" && status === 401) {
    return "That email and password don't match. Check for a typo, or reset your password.";
  }
  if (context === "signup" && status === 409) {
    return "There's already an account with that email.";
  }
  if (context === "google" && (status === 400 || status === 401)) {
    return "Google sign-in didn't go through. Try again, or use your email.";
  }
  if (status === 400) {
    if (context === "reset") return message || GENERIC;
    const known = SERVER_MESSAGES.find(([match]) => message.includes(match));
    if (known) return known[1];
  }
  if ((status === 403 || status === 409) && (context === "password" || context === "delete" || context === "profile")) {
    return message || GENERIC;
  }
  return GENERIC;
}
