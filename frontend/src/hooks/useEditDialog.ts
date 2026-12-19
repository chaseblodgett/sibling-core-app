import { useCallback, useState } from "react";

// Pairs with <FormDialog>. Holds "which item is being edited" (or null,
// meaning closed) — the same shape as useConfirm, but for an edit modal
// instead of a confirmation. The page owns its own form-field state,
// reset from `editing` when it changes; this hook only owns open/closed.
export function useEditDialog<T>() {
  const [editing, setEditing] = useState<T | null>(null);

  const openEdit = useCallback((item: T) => setEditing(item), []);
  const close = useCallback(() => setEditing(null), []);

  return { editing, isOpen: editing !== null, openEdit, close };
}
