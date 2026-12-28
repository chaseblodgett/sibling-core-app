import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { QuickAddOptions, ResourceKind } from "../components/create/types";

interface QuickAddActive {
  kind: ResourceKind;
  options: QuickAddOptions;
}

interface QuickAddContextValue {
  active: QuickAddActive | null;
  openCreate: (kind: ResourceKind, options?: QuickAddOptions) => void;
  closeCreate: () => void;
}

const QuickAddContext = createContext<QuickAddContextValue | undefined>(undefined);

// State-only, like useEditDialog pairs with FormDialog: this provider just
// tracks "what's open" and does not render any dialog UI itself. Later
// tasks mount the actual create dialogs (CreateDialogs.tsx) as a sibling
// that reads this context and renders the right one.
export function QuickAddProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<QuickAddActive | null>(null);

  const openCreate = useCallback((kind: ResourceKind, options: QuickAddOptions = {}) => {
    setActive({ kind, options });
  }, []);

  const closeCreate = useCallback(() => {
    setActive(null);
  }, []);

  const value = useMemo(() => ({ active, openCreate, closeCreate }), [active, openCreate, closeCreate]);

  return <QuickAddContext.Provider value={value}>{children}</QuickAddContext.Provider>;
}

export function useQuickAdd(): QuickAddContextValue {
  const ctx = useContext(QuickAddContext);
  if (!ctx) {
    throw new Error("useQuickAdd must be used within a QuickAddProvider");
  }
  return ctx;
}
