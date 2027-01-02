// The password rule, applied identically by the server in
// backend/api/internal/service/validation.go (validatePassword): at least 8
// characters, at most 72 bytes (bcrypt's limit), and not the account's email
// address. Keep the two in step.
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_BYTES = 72;

function charCount(pw: string): number {
  // Code points, like the server's utf8.RuneCountInString.
  return [...pw].length;
}

function byteLength(pw: string): number {
  return new TextEncoder().encode(pw).length;
}

function isEmail(pw: string, email?: string): boolean {
  return !!email && pw.trim().toLowerCase() === email.trim().toLowerCase();
}

/** The first rule the password breaks, in the server's order, or undefined. */
export function passwordProblem(pw: string, email?: string): string | undefined {
  if (charCount(pw) < MIN_PASSWORD_LENGTH) return "Use at least 8 characters";
  if (byteLength(pw) > MAX_PASSWORD_BYTES) return "That's too long. Keep it under 72 bytes.";
  if (isEmail(pw, email)) return "Pick something other than your email";
  return undefined;
}

export interface PasswordRequirement {
  id: "length" | "not-email";
  label: string;
  met: boolean;
}

/** The checklist shown under a new-password field. */
export function passwordRequirements(pw: string, email?: string): PasswordRequirement[] {
  const list: PasswordRequirement[] = [
    { id: "length", label: "At least 8 characters", met: charCount(pw) >= MIN_PASSWORD_LENGTH },
  ];
  if (email) list.push({ id: "not-email", label: "Not your email", met: pw.length > 0 && !isEmail(pw, email) });
  return list;
}

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

function characterClasses(pw: string): number {
  return [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((re) => re.test(pw)).length;
}

/** A rough 0-4 score. Guidance only: the rule above is what the server enforces. */
export function passwordStrength(pw: string): PasswordStrength {
  const len = charCount(pw);
  if (len < MIN_PASSWORD_LENGTH) return 0;
  const classes = characterClasses(pw);
  if (len >= 16 && classes >= 3) return 4;
  if (len >= 14 && classes >= 2) return 3;
  if (len >= 12 || classes >= 3) return 2;
  return 1;
}

/** Empty string for an empty password, since nothing has been typed to rate. */
export function passwordStrengthLabel(pw: string): string {
  if (pw.length === 0) return "";
  return ["Too short", "Okay", "Good", "Strong", "Very strong"][passwordStrength(pw)];
}
