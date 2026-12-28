import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from "@mui/material";
import type { FormEvent, ReactNode } from "react";

interface FormDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onSave: () => void | Promise<void>;
  saving?: boolean;
  // Lets a caller keep the save button disabled for reasons beyond "a save
  // is in flight" — e.g. CreateDocumentDialog disabling "Upload" until a
  // file has actually been chosen. Combined with `saving` in the button's
  // own disabled check; omitting it changes nothing for existing callers.
  saveDisabled?: boolean;
  saveLabel?: string;
  children: ReactNode;
}

// Pairs with hooks/useEditDialog.ts, the same way ConfirmDialog pairs with
// useConfirm — a shared edit-modal shell so every resource's "edit"
// affordance looks and behaves the same way, instead of each page
// building its own Dialog from scratch.
export function FormDialog({
  open,
  title,
  onClose,
  onSave,
  saving,
  saveDisabled,
  saveLabel = "Save",
  children,
}: FormDialogProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave();
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            {children}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving || saveDisabled}>
            {saving ? "Saving…" : saveLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
