import { useLayoutEffect, useRef, useState } from "react";

/** The list's rows, top to bottom. Each one starts as a chat message. */
export const ROW_KINDS = ["task", "document", "expense"] as const;
export type RowKind = (typeof ROW_KINDS)[number];

/** Where each message's text sits in the chat, and where it ends up in the list. */
export type TravelRefs = Record<RowKind, { from: HTMLElement | null; to: HTMLElement | null }>;

/**
 * The transform that puts each chat message on its row, left edges and
 * vertical middles together. `containerRef` has to be positioned, and hold
 * both ends.
 *
 * Measured again whenever any of them changes size (the window is resized,
 * a font arrives), and when `layout` changes, which can move them without
 * resizing them.
 */
export function useTravel(layout: unknown) {
  const containerRef = useRef<HTMLDivElement>(null);
  const travelRefs = useRef<TravelRefs>({
    task: { from: null, to: null },
    document: { from: null, to: null },
    expense: { from: null, to: null },
  });
  const [transforms, setTransforms] = useState<Partial<Record<RowKind, string>>>({});

  useLayoutEffect(() => {
    const container = containerRef.current!;
    // Also reports once as soon as it starts observing.
    const observer = new ResizeObserver(() => {
      const next: Partial<Record<RowKind, string>> = {};
      for (const kind of ROW_KINDS) {
        const { from, to } = travelRefs.current[kind];
        const start = positionIn(container, from!);
        const end = positionIn(container, to!);
        next[kind] = `translate(${end.left - start.left}px, ${end.middle - start.middle}px)`;
      }
      setTransforms(next);
    });
    observer.observe(container);
    for (const { from, to } of Object.values(travelRefs.current)) {
      observer.observe(from!);
      observer.observe(to!);
    }
    return () => observer.disconnect();
  }, [layout]);

  return { containerRef, travelRefs, transforms };
}

// From layout offsets rather than getBoundingClientRect, which would count
// a transform that is still running.
function positionIn(container: HTMLElement, element: HTMLElement) {
  let left = 0;
  let top = 0;
  let current = element;
  while (current !== container) {
    left += current.offsetLeft;
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement;
  }
  return { left, middle: top + element.offsetHeight / 2 };
}
