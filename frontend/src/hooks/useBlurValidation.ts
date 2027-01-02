import { type FocusEvent, useEffect, useRef, useState } from "react";

const BUTTON = "button, [role=button]";
// How long a released press still counts, when no click follows it.
const RELEASE_FALLBACK_MS = 1000;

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
  // The button a pointer press started on, until its click has settled.
  const pressedButton = useRef<Element | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clearAfter = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        pressedButton.current = null;
      }, ms);
    };
    const down = (e: PointerEvent) => {
      clearTimeout(timer);
      pressedButton.current = e.target instanceof Element ? e.target.closest(BUTTON) : null;
    };
    // Not cleared on pointerup: on touch, the blur comes with the mouse
    // events the browser sends after the finger lifts, and iOS Safari gives
    // it no relatedTarget. The click comes last, so the flag goes once that
    // has run. A press dragged off the button gets no click, so pointerup
    // clears it a second later anyway.
    const up = () => clearAfter(RELEASE_FALLBACK_MS);
    const click = () => clearAfter(0);
    const cancel = () => {
      clearTimeout(timer);
      pressedButton.current = null;
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointerup", up, true);
    document.addEventListener("click", click, true);
    document.addEventListener("pointercancel", cancel, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointerup", up, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("pointercancel", cancel, true);
    };
  }, []);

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
        // A press on a button outside this field (Cancel, Create account) is
        // left to submit. An error line appearing on mousedown would grow the
        // dialog and move the button from under the cursor, losing the click,
        // and Cancel would flash errors as it closes. A button inside the
        // field, like the show/hide toggle, still counts as a blur.
        const fieldRoot = e.currentTarget.parentElement; // wraps the input and its adornments
        const outside = (button: Element | null) => !!button && !fieldRoot?.contains(button);
        const focused = e.relatedTarget instanceof Element ? e.relatedTarget.closest(BUTTON) : null;
        // relatedTarget covers keyboard Tab; the pointer flag covers Safari
        // and macOS Firefox, which don't focus a button on click.
        if (outside(focused) || outside(pressedButton.current)) return;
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
