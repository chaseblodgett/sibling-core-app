import { useEffect, useRef } from "react";
import type { QuickAddOptions, ResourceKind } from "../components/create/types";

export interface GlobalShortcutsCallbacks {
  openCreate: (kind: ResourceKind, options?: QuickAddOptions) => void;
  navigate: (to: string) => void;
  onTogglePalette: () => void;
  onOpenShortcuts: () => void;
}

// The `g`-chord destinations (Global Constraint 8's mapping). Settings has
// no letter on purpose — 7 letters for 7 of the 8 nav destinations — and
// `o` (not `d`) goes to Documents since `d` is already Dashboard.
const CHORD_ROUTES: Record<string, string> = {
  d: "/app",
  t: "/tasks",
  c: "/calendar",
  e: "/expenses",
  o: "/documents",
  p: "/parents",
  f: "/family",
};

const CHORD_WINDOW_MS = 600;

// Elements a key event anywhere inside counts as "the user is typing" or
// "a dialog/menu/select already owns the keyboard" — the same four tag
// names, contentEditable, and role list the task brief spells out, so a
// bare `n`/`g`/`?`/`/` never hijacks normal typing or collides with
// CommandPalette, ShortcutsSheet, the create dialogs, or any MUI Select/Menu.
function isSuppressedTarget(element: Element | null): boolean {
  if (!element) return false;
  if (element instanceof HTMLElement) {
    if (element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.tagName === "SELECT") return true;
    if (element.isContentEditable) return true;
  }
  return element.closest('[role="dialog"], [role="menu"], [role="listbox"], [role="combobox"]') !== null;
}

/**
 * Global keyboard shortcuts for the whole app: `n` (new task), `/`/`⌘K`
 * (command palette), `?` (this sheet), and `g`-then-letter chords (nav).
 * One `window` keydown listener, attached once — see the empty effect
 * dependency array below — with the latest callbacks read from a ref each
 * time, so re-renders of the caller never tear down and re-add it
 * (`useOnResourceCreated` in `resourceEvents.ts` uses the same ref-stash
 * pattern for the same reason).
 *
 * Pure key-interpretation, no rendering: `Layout.tsx` owns the state this
 * hook's callbacks flip.
 */
export function useGlobalShortcuts(callbacks: GlobalShortcutsCallbacks): void {
  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  // "g" was just pressed and we're waiting up to CHORD_WINDOW_MS for the
  // second key of the chord.
  const pendingGRef = useRef(false);
  const pendingGTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    function clearPendingG() {
      pendingGRef.current = false;
      if (pendingGTimeoutRef.current !== null) {
        window.clearTimeout(pendingGTimeoutRef.current);
        pendingGTimeoutRef.current = null;
      }
    }

    // Starts the window, or restarts it if "g" is pressed again while
    // already pending ("g g d" still works).
    function armPendingG() {
      pendingGRef.current = true;
      if (pendingGTimeoutRef.current !== null) {
        window.clearTimeout(pendingGTimeoutRef.current);
      }
      pendingGTimeoutRef.current = window.setTimeout(() => {
        pendingGRef.current = false;
        pendingGTimeoutRef.current = null;
      }, CHORD_WINDOW_MS);
    }

    function handleKeyDown(event: KeyboardEvent) {
      // ⌘K/Ctrl+K is checked first, unconditionally, before the typing
      // suppression and before the modifier guard below — it's a
      // modifier-chorded combo that can't collide with normal typing, and
      // it must be able to close the palette even while focus is inside
      // the palette's own (plain <input>) search box. Every other
      // shortcut still goes through the full suppression + modifier guard.
      if ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        clearPendingG();
        callbacksRef.current.onTogglePalette();
        return;
      }

      if (isSuppressedTarget(document.activeElement)) return;
      // So Ctrl+N, Cmd+G, etc. are left alone for the browser/OS.
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

      if (pendingGRef.current) {
        if (key === "g") {
          armPendingG();
          return;
        }
        clearPendingG();
        const path = CHORD_ROUTES[key];
        if (path) {
          event.preventDefault();
          callbacksRef.current.navigate(path);
        }
        return;
      }

      if (key === "g") {
        armPendingG();
        return;
      }

      if (key === "n") {
        event.preventDefault();
        callbacksRef.current.openCreate("task", {});
        return;
      }

      if (key === "/") {
        event.preventDefault();
        callbacksRef.current.onTogglePalette();
        return;
      }

      if (key === "?") {
        event.preventDefault();
        callbacksRef.current.onOpenShortcuts();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearPendingG();
    };
    // Intentionally empty: the listener is attached exactly once and reads
    // callbacksRef.current for the latest closures, so it never needs to
    // be torn down and re-added as the caller re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
