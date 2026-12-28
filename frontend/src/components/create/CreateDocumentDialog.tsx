import UploadIcon from "@mui/icons-material/Upload";
import { Alert, Autocomplete, Button, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { ApiError } from "../../api/client";
import { documentsApi } from "../../api/documents";
import { useNotify } from "../../context/NotificationContext";
import type { Family, Parent } from "../../types";
import { DOCUMENT_CATEGORIES } from "../../utils/documentCategories";
import { FormDialog } from "../FormDialog";

interface CreateDocumentDialogProps {
  open: boolean;
  defaultFamilyId?: string;
  defaultParentId?: string;
  writableFamilies: Family[];
  parentsByFamily: Map<string, Parent[]>;
  onClose: () => void;
  onCreated: () => void;
}

// Extracted from DocumentsPage.tsx's former inline upload control (Phase 3b
// Task 4) — same fields, same validation, same payload shape as before, but
// with a deliberate presentation change: picking a file no longer opens the
// OS picker straight from the page header. Family/parent/category and the
// file-chooser all live inside this dialog's body now, and the dialog's own
// "Upload" button (FormDialog's footer) is the actual submit action.
export function CreateDocumentDialog({
  open,
  defaultFamilyId,
  defaultParentId,
  writableFamilies,
  parentsByFamily,
  onClose,
  onCreated,
}: CreateDocumentDialogProps) {
  const notify = useNotify();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [familyId, setFamilyId] = useState("");
  const [parentId, setParentId] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset to the dialog's default scope each time it opens, mirroring
  // CreateTaskDialog/CreateExpenseDialog's reset effect but seeded from
  // defaultFamilyId/defaultParentId when the caller provided them.
  useEffect(() => {
    if (!open) return;
    setFamilyId(defaultFamilyId || writableFamilies[0]?.id || "");
    setParentId(defaultParentId || "");
    setCategory("");
    setFile(null);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const familyParents = parentsByFamily.get(familyId) ?? [];

  function handleFamilyChange(nextFamilyId: string) {
    setFamilyId(nextFamilyId);
    setParentId("");
  }

  function handleFileChosen(e: ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (chosen) setFile(chosen);
  }

  async function handleSave() {
    if (!file || !familyId) return;
    setError(null);
    setSubmitting(true);
    try {
      await documentsApi.upload(familyId, file, parentId || undefined, category || undefined);
      notify(`${file.name} uploaded.`);
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't upload that file.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormDialog
      open={open}
      title="Upload document"
      onClose={onClose}
      onSave={handleSave}
      saving={submitting}
      saveDisabled={!file || !familyId}
      saveLabel="Upload"
    >
      {error && <Alert severity="error">{error}</Alert>}
      {writableFamilies.length > 1 && (
        <Select size="small" value={familyId} onChange={(e) => handleFamilyChange(e.target.value)} fullWidth>
          {writableFamilies.map((f) => (
            <MenuItem key={f.id} value={f.id}>
              {f.name}
            </MenuItem>
          ))}
        </Select>
      )}
      <Select size="small" value={parentId} onChange={(e) => setParentId(e.target.value)} displayEmpty fullWidth>
        <MenuItem value="">No parent (general)</MenuItem>
        {familyParents.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.name}
          </MenuItem>
        ))}
      </Select>
      <Autocomplete
        freeSolo
        options={DOCUMENT_CATEGORIES}
        inputValue={category}
        onInputChange={(_, value) => setCategory(value)}
        renderInput={(params) => <TextField {...params} label="Category" />}
        fullWidth
      />
      <Stack spacing={1} sx={{ alignItems: "flex-start" }}>
        <input ref={fileInputRef} type="file" hidden onChange={handleFileChosen} />
        <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileInputRef.current?.click()}>
          {file ? "Change file" : "Choose file"}
        </Button>
        <Typography variant="body2" color="text.secondary">
          {file ? `Selected: ${file.name}` : "No file chosen yet."}
        </Typography>
      </Stack>
    </FormDialog>
  );
}
