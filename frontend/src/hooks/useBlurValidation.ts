import { type FocusEvent, useRef, useState } from "react";

type Values<F extends string> = Record<F, string>;
type Validators<F extends string> = Record<F, (value: string, values: Values<F>) => string | undefined>;
type Errors<F extends string> = Partial<Record<F, string>>;

/**
 * Validate-on-blur for a form. A field is checked when it loses focus, not
 * on each keystroke; once it shows an error, `revalidateOnChange` re-checks
 * as the user types so the error clears the moment it's fixed. A validator
 * gets the field's value and all the form's values (for rules that compare
 * fields, like a password against the email).
 */
export function useBlurValidation<F extends string>(values: Values<F>, validators: Validators<F>) {
  const [errors, setErrors] = useState<Errors<F>>({});
  const inputs = useRef<Partial<Record<F, HTMLInputElement | null>>>({});
  const fields = Object.keys(validators) as F[];

  function setError(field: F, message: string | undefined) {
    setErrors((prev) => {
      if (prev[field] === message) return prev;
      const next = { ...prev };
      if (message === undefined) delete next[field];
      else next[field] = message;
      return next;
    });
  }

  function bind(field: F) {
    return {
      onBlur: (e: FocusEvent<HTMLElement>) => {
        // Focus moving to a button outside this field (Cancel, Create account)
        // is left to submit. An error line appearing on mousedown would grow
        // the dialog and move the button from under the cursor, losing the
        // click, and Cancel would flash errors as it closes. A button inside
        // the field, like the show/hide toggle, still counts as a blur.
        const next = e.relatedTarget;
        if (next instanceof HTMLElement && next.closest("button") && !e.currentTarget.closest(".MuiFormControl-root")?.contains(next)) {
          return;
        }
        setError(field, validators[field](values[field], values));
      },
      inputRef: (el: HTMLInputElement | null) => {
        inputs.current[field] = el;
      },
    };
  }

  /** Call from onChange with the new value: re-checks only a field that shows an error. */
  function revalidateOnChange(field: F, value: string) {
    if (!errors[field]) return;
    setError(field, validators[field](value, { ...values, [field]: value }));
  }

  /** Checks every field, focuses the first invalid one, and says whether the form is valid. */
  function validateAll(): boolean {
    const next: Errors<F> = {};
    let first: F | undefined;
    for (const field of fields) {
      const message = validators[field](values[field], values);
      if (message !== undefined) {
        next[field] = message;
        first ??= field;
      }
    }
    setErrors(next);
    if (first) inputs.current[first]?.focus();
    return first === undefined;
  }

  function reset() {
    setErrors({});
  }

  return { errors, bind, revalidateOnChange, validateAll, setError, reset };
}
