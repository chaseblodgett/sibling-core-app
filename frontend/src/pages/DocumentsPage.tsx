import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import UploadIcon from "@mui/icons-material/Upload";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { type ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../api/client";
import { documentsApi } from "../api/documents";
import { familyApi } from "../api/family";
import { parentsApi } from "../api/parents";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/EmptyState";
import { FamilySection } from "../components/FamilySection";
import { FormDialog } from "../components/FormDialog";
import { SkeletonDocumentCard } from "../components/SkeletonDocumentCard";
import { useAuth } from "../context/AuthContext";
import { useFamilies } from "../context/FamilyContext";
import { useNotify } from "../context/NotificationContext";
import { useConfirm } from "../hooks/useConfirm";
import { useEditDialog } from "../hooks/useEditDialog";
import { DocumentIcon } from "../theme/icons";
import { DOCUMENT_CATEGORIES } from "../utils/documentCategories";
import { familyColorMap } from "../utils/familyColor";
import { matchesSearch } from "../utils/search";
import type { Document, Family, Member, Parent } from "../types";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentsPage() {
  const theme = useTheme();
  const { user } = useAuth();
  const { families, loading: familiesLoading } = useFamilies();
  const notify = useNotify();
  const { state: confirmState, confirm, close: closeConfirm, handleConfirm } = useConfirm();
  const { editing: editingDoc, openEdit: openEditDoc, close: closeEditDoc } = useEditDialog<Document>();
  const [editFileName, setEditFileName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  const [documents, setDocuments] = useState<Document[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  // Clicking a category chip in a family's breakdown sets this — same
  // single-filter shape as Expenses' categoryFilter (Phase 19).
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const [uploadFamilyId, setUploadFamilyId] = useState("");
  const [uploadParentId, setUploadParentId] = useState("");
  const [uploadCategory, setUploadCategory] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (targets: Family[]) => {
    if (targets.length === 0) {
      setDocuments([]);
      setParents([]);
      setMembers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [documentLists, parentLists, memberLists] = await Promise.all([
        Promise.all(targets.map((f) => documentsApi.list(f.id))),
        Promise.all(targets.map((f) => parentsApi.list(f.id))),
        Promise.all(targets.map((f) => familyApi.listMembers(f.id))),
      ]);
      setDocuments(documentLists.flat());
      setParents(parentLists.flat());
      setMembers(memberLists.flat());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!familiesLoading) {
      load(families);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [familiesLoading, families]);

  function isViewerOf(familyId: string) {
    return members.some((m) => m.user_id === user?.id && m.family_id === familyId && m.role === "viewer");
  }
  const writableFamilies = families.filter((f) => !isViewerOf(f.id));

  useEffect(() => {
    setUploadFamilyId((prev) => prev || writableFamilies[0]?.id || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [families, members]);

  const uploadFamilyParents = parents.filter((p) => p.family_id === uploadFamilyId);

  useEffect(() => {
    if (!editingDoc) return;
    setEditFileName(editingDoc.file_name);
    setEditCategory(editingDoc.category);
  }, [editingDoc]);

  async function handleSaveEditDoc() {
    if (!editingDoc) return;
    if (!editFileName.trim()) {
      notify("File name is required.", "error");
      return;
    }
    setEditSaving(true);
    try {
      const updated = await documentsApi.update(editingDoc.id, editFileName, editCategory);
      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      notify("Document updated.");
      closeEditDoc();
    } catch (err) {
      notify(err instanceof ApiError ? err.message : "Couldn't update that document.", "error");
    } finally {
      setEditSaving(false);
    }
  }

  async function handleFileChosen(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !uploadFamilyId) return;

    setError(null);
    setUploading(true);
    try {
      await documentsApi.upload(uploadFamilyId, file, uploadParentId || undefined, uploadCategory || undefined);
      setUploadParentId("");
      setUploadCategory("");
      notify(`${file.name} uploaded.`);
      await load(families);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't upload that file.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(doc: Document) {
    setError(null);
    try {
      await documentsApi.download(doc);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't download that file.");
    }
  }

  function confirmDelete(doc: Document) {
    confirm({
      title: "Delete document?",
      message: `Delete "${doc.file_name}"? This can't be undone.`,
      confirmLabel: "Delete",
      destructive: true,
      onConfirm: () => handleDelete(doc.id),
    });
  }

  async function handleDelete(docId: string) {
    setError(null);
    try {
      await documentsApi.delete(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      notify("Document deleted.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that document.");
    }
  }

  function parentName(id?: string) {
    return parents.find((p) => p.id === id)?.name;
  }
  function memberName(id?: string) {
    const member = members.find((m) => m.id === id);
    return member?.full_name || member?.email;
  }

  if (familiesLoading || loading) {
    return (
      <>
        <Skeleton variant="text" width={160} height={40} />
        <Skeleton variant="rounded" width="100%" height={40} sx={{ my: 2 }} />
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <Skeleton variant="rounded" width={70} height={24} />
          <Skeleton variant="rounded" width={70} height={24} />
          <Skeleton variant="rounded" width={70} height={24} />
        </Stack>
        <Stack spacing={2}>
          {[0, 1].map((i) => (
            <Paper key={i} sx={{ overflow: "hidden" }}>
              <Box sx={{ px: 3, py: 1.5 }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <Skeleton variant="circular" width={28} height={28} />
                  <Skeleton variant="text" width={160} height={24} />
                </Stack>
              </Box>
              <List disablePadding>
                {[0, 1, 2].map((j) => (
                  <ListItem key={j} disablePadding>
                    <SkeletonDocumentCard />
                  </ListItem>
                ))}
              </List>
            </Paper>
          ))}
        </Stack>
      </>
    );
  }

  if (families.length === 0) {
    return (
      <EmptyState
        icon={<DocumentIcon />}
        title="No family yet"
        description="Create or join a family first, then come back here to start sharing documents."
      />
    );
  }

  const colors = familyColorMap(families, theme.palette.mode);

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Typography variant="h4" component="h1">
          Documents
        </Typography>
        {categoryFilter && (
          <Chip label={`Category: ${categoryFilter}`} onDelete={() => setCategoryFilter(null)} color="primary" />
        )}
        {writableFamilies.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          {writableFamilies.length > 1 && (
            <Select size="small" value={uploadFamilyId} onChange={(e) => setUploadFamilyId(e.target.value)}>
              {writableFamilies.map((f) => (
                <MenuItem key={f.id} value={f.id}>
                  {f.name}
                </MenuItem>
              ))}
            </Select>
          )}
          <Select
            size="small"
            value={uploadParentId}
            onChange={(e) => setUploadParentId(e.target.value)}
            displayEmpty
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">No parent (general)</MenuItem>
            {uploadFamilyParents.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name}
              </MenuItem>
            ))}
          </Select>
          <Autocomplete
            freeSolo
            size="small"
            options={DOCUMENT_CATEGORIES}
            inputValue={uploadCategory}
            onInputChange={(_, value) => setUploadCategory(value)}
            renderInput={(params) => <TextField {...params} label="Category" />}
            sx={{ width: 160 }}
          />
          <input ref={fileInputRef} type="file" hidden onChange={handleFileChosen} />
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            disabled={uploading || !uploadFamilyId}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? "Uploading…" : "Upload"}
          </Button>
        </Stack>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TextField
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search documents…"
        size="small"
        fullWidth
        sx={{ mb: 2 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <Stack spacing={2}>
        {families.map((family) => {
          const familyDocumentsAll = documents.filter((d) => d.family_id === family.id);
          const familyDocuments = familyDocumentsAll.filter(
            (d) =>
              (!searchQuery ||
                matchesSearch(searchQuery, d.file_name, parentName(d.parent_id), memberName(d.uploaded_by))) &&
              (!categoryFilter || (d.category || "Uncategorized") === categoryFilter),
          );

          // Per-category document count, same idea as Expenses' spend
          // breakdown (Phase 19) but counting documents instead of
          // summing cents — always computed from the full list so
          // filtering down to one category doesn't shrink the breakdown.
          const categoryCounts = new Map<string, number>();
          for (const d of familyDocumentsAll) {
            const key = d.category || "Uncategorized";
            categoryCounts.set(key, (categoryCounts.get(key) ?? 0) + 1);
          }
          const categoryBreakdown = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1]);

          return (
            <FamilySection key={family.id} family={family} color={colors.get(family.id)!}>
              {categoryBreakdown.length > 0 && (
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}>
                  {categoryBreakdown.map(([cat, count]) => (
                    <Chip
                      key={cat}
                      label={`${cat} · ${count}`}
                      size="small"
                      variant={categoryFilter === cat ? "filled" : "outlined"}
                      color={categoryFilter === cat ? "primary" : "default"}
                      onClick={() => setCategoryFilter((prev) => (prev === cat ? null : cat))}
                    />
                  ))}
                </Stack>
              )}
              {familyDocuments.length === 0 ? (
                (searchQuery || categoryFilter) && familyDocumentsAll.length > 0 ? (
                  <EmptyState
                    icon={<SearchIcon />}
                    title="No matches"
                    description={
                      searchQuery && categoryFilter
                        ? `No documents match "${searchQuery}" in ${categoryFilter} for this family.`
                        : searchQuery
                          ? `No documents match "${searchQuery}" in this family.`
                          : `No documents in ${categoryFilter} for this family.`
                    }
                  />
                ) : (
                  <EmptyState
                    icon={<DocumentIcon />}
                    title="No documents yet"
                    description="Files uploaded for this family will show up here — upload one using the button above."
                  />
                )
              ) : (
                <List>
                  {familyDocuments.map((doc) => (
                    <ListItem
                      key={doc.id}
                      secondaryAction={
                        <Stack direction="row" spacing={0.5}>
                          <Tooltip title="Download">
                            <IconButton edge="end" aria-label="Download" onClick={() => handleDownload(doc)}>
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {!isViewerOf(family.id) && (
                            <Tooltip title="Edit document">
                              <IconButton edge="end" aria-label="Edit document" onClick={() => openEditDoc(doc)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {!isViewerOf(family.id) && (
                            <Tooltip title="Delete document">
                              <IconButton edge="end" aria-label="Delete document" onClick={() => confirmDelete(doc)}>
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      }
                    >
                      <ListItemText
                        primary={
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                            <span>{doc.file_name}</span>
                            <Chip label={formatBytes(doc.size_bytes)} size="small" variant="outlined" />
                            {doc.category && <Chip label={doc.category} size="small" variant="outlined" />}
                            {parentName(doc.parent_id) && <Chip label={parentName(doc.parent_id)} size="small" />}
                          </Stack>
                        }
                        secondary={`Uploaded by ${memberName(doc.uploaded_by) ?? "someone"}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </FamilySection>
          );
        })}
      </Stack>

      {confirmState && (
        <ConfirmDialog
          open
          title={confirmState.title}
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          destructive={confirmState.destructive}
          onConfirm={handleConfirm}
          onCancel={closeConfirm}
        />
      )}

      {editingDoc && (
        <FormDialog open title="Edit document" onClose={closeEditDoc} onSave={handleSaveEditDoc} saving={editSaving}>
          <TextField
            label="File name"
            value={editFileName}
            onChange={(e) => setEditFileName(e.target.value)}
            required
            fullWidth
            autoFocus
          />
          <Autocomplete
            freeSolo
            fullWidth
            options={DOCUMENT_CATEGORIES}
            inputValue={editCategory}
            onInputChange={(_, value) => setEditCategory(value)}
            renderInput={(params) => <TextField {...params} label="Category" />}
          />
        </FormDialog>
      )}
    </>
  );
}
