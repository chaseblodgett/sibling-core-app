import { Alert, MenuItem, Select, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { ApiError } from "../../api/client";
import { parentsApi } from "../../api/parents";
import { useNotify } from "../../context/NotificationContext";
import type { Family } from "../../types";
import { FormDialog } from "../FormDialog";

interface CreateParentDialogProps {
  open: boolean;
  defaultFamilyId?: string;
  writableFamilies: Family[];
  onClose: () => void;
  onCreated: () => void;
}

// Extracted from ParentsPage.tsx's former inline create form (Phase 3b
// Task 5) — same fields, same validation, same payload shape — so it can
// be opened from anywhere via QuickAddContext, not just the Parents page.
// Simplest of the four create dialogs: a Parent isn't itself tied to a
// parent or an assignee, so there's no parent/member sub-select here.
export function CreateParentDialog({ open, defaultFamilyId, writableFamilies, onClose, onCreated }: CreateParentDialogProps) {
  const notify = useNotify();

  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [familyId, setFamilyId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset to the dialog's default scope each time it opens, mirroring
  // ParentsPage's old createFamilyId-default effect but seeded from
  // defaultFamilyId when the caller provided it.
  useEffect(() => {
    if (!open) return;
    setName("");
    setRelation("");
    setFamilyId(defaultFamilyId || writableFamilies[0]?.id || "");
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleSave() {
    if (!familyId) return;
    setError(null);
    setSubmitting(true);
    try {
      await parentsApi.create(familyId, { name, relation });
      notify(`${name} added.`);
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't add that parent.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormDialog open={open} title="New parent" onClose={onClose} onSave={handleSave} saving={submitting} saveLabel="Add parent">
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} required fullWidth autoFocus />
      <TextField
        label="Relation"
        placeholder="Mom, Dad, Stepmom…"
        value={relation}
        onChange={(e) => setRelation(e.target.value)}
        fullWidth
      />
      {writableFamilies.length > 1 && (
        <Select size="small" value={familyId} onChange={(e) => setFamilyId(e.target.value)} fullWidth>
          {writableFamilies.map((f) => (
            <MenuItem key={f.id} value={f.id}>
              {f.name}
            </MenuItem>
          ))}
        </Select>
      )}
    </FormDialog>
  );
}
