import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from "@mui/material";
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
  // Most callers (CreateTaskDialog, CreateParentDialog, ...) have no
  // custom per-field validation and lean on the browser's own HTML5
  // `required` checks to block an empty submit — so this form stays
  // natively validated by default. A caller with its own field-level
  // validate()/error state (e.g. ConvertDemoDialog, matching
  // SignupPage's pattern) should opt in here: without it, a `type="email"`
  // field's native format check intercepts the submit event before
  // onSave ever runs, leaving that caller's own errors stale instead of
  // being recomputed.
  noValidate?: boolean;
  // Shown below the action buttons, outside the scrolling content.
  footerNote?: ReactNode;
  // DESIGN.md › Destructive-action confirmation: the save button takes the
  // error colour, as ConfirmDialog's does, for a form that deletes.
  destructive?: boolean;
  // The button's label while `saving` ("Deleting…" reads truer than
  // "Saving…" on a destructive form).
  savingLabel?: string;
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
  noValidate,
  footerNote,
  destructive,
  savingLabel = "Saving…",
  children,
}: FormDialogProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave();
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <form onSubmit={handleSubmit} noValidate={noValidate}>
        {/* MUI drops DialogContent's top padding only when it directly
            follows DialogTitle; the form in between defeats that, leaving
            ~40px above the fields. 8px, not 0, so a floated outlined
            label isn't clipped. */}
        <DialogContent sx={{ pt: 1 }}>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            {children}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: footerNote ? 1 : 2 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color={destructive ? "error" : "primary"}
            disabled={saving || saveDisabled}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {saving ? savingLabel : saveLabel}
          </Button>
        </DialogActions>
        {footerNote && <Box sx={{ px: 3, pb: 2 }}>{footerNote}</Box>}
      </form>
    </Dialog>
  );
}
