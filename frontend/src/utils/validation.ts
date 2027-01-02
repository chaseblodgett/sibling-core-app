// Field validators shared by the auth forms. Each returns an error message,
// or undefined when the value is fine.
export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export function validateEmail(value: string): string | undefined {
  return EMAIL_PATTERN.test(value) ? undefined : "Enter a valid email address";
}

export function validateRequired(value: string, message: string): string | undefined {
  return value.trim().length === 0 ? message : undefined;
}
