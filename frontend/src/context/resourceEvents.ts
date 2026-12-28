import { useEffect, useRef } from "react";
import type { ResourceKind } from "../components/create/types";

// Not a React context: publishers (future create dialogs, wherever they're
// mounted) and subscribers (a page's load() function) share no
// ancestor/descendant relationship, so a module-level EventTarget singleton
// is the right tool rather than forcing this through context/props.
const bus = new EventTarget();

const RESOURCE_CREATED_EVENT = "resource-created";

interface ResourceCreatedDetail {
  kind: ResourceKind;
}

export function emitResourceCreated(kind: ResourceKind): void {
  bus.dispatchEvent(new CustomEvent<ResourceCreatedDetail>(RESOURCE_CREATED_EVENT, { detail: { kind } }));
}

/**
 * Subscribes to resource-created events for one kind. Pages use this to
 * re-run their load() after a create dialog (opened from anywhere, not
 * necessarily that page) successfully creates a resource they display.
 *
 * `callback` is stashed in a ref updated every render so the effect's
 * dependency array can stay [kind] — we don't want to tear down and
 * re-add the listener on every parent re-render, but we still want the
 * current closure (with the latest reload function, etc.) invoked.
 */
export function useOnResourceCreated(kind: ResourceKind, callback: () => void): void {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    function handler(event: Event) {
      const detail = (event as CustomEvent<ResourceCreatedDetail>).detail;
      if (detail.kind === kind) {
        callbackRef.current();
      }
    }

    bus.addEventListener(RESOURCE_CREATED_EVENT, handler);
    return () => {
      bus.removeEventListener(RESOURCE_CREATED_EVENT, handler);
    };
  }, [kind]);
}
