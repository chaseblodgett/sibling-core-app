import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  IconButton,
  Link,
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
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { familyApi } from "../api/family";
import { parentsApi } from "../api/parents";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/EmptyState";
import { FamilySection } from "../components/FamilySection";
import { SkeletonParentRow } from "../components/SkeletonParentRow";
import { FormDialog } from "../components/FormDialog";
import { ParentKeyInfo } from "../components/ParentKeyInfo";
import { useAuth } from "../context/AuthContext";
import { useFamilies } from "../context/FamilyContext";
import { useNotify } from "../context/NotificationContext";
import { useConfirm } from "../hooks/useConfirm";
import { useEditDialog } from "../hooks/useEditDialog";
import { FamilyIcon, ParentIcon } from "../theme/icons";
import { familyColorMap } from "../utils/familyColor";
import type { Family, Member, Parent } from "../types";

export function ParentsPage() {
  const theme = useTheme();
  const { user } = useAuth();
  const { families, loading: familiesLoading } = useFamilies();
  const notify = useNotify();
  const navigate = useNavigate();
  const { state: confirmState, confirm, close: closeConfirm, handleConfirm } = useConfirm();
  const { editing: editingParent, openEdit: openEditParent, close: closeEditParent } = useEditDialog<Parent>();
  const [editName, setEditName] = useState("");
  const [editRelation, setEditRelation] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  const [parents, setParents] = useState<Parent[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [createFamilyId, setCreateFamilyId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = useCallback(async (targets: Family[]) => {
    if (targets.length === 0) {
      setParents([]);
      setMembers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [parentLists, memberLists] = await Promise.all([
        Promise.all(targets.map((f) => parentsApi.list(f.id))),
        Promise.all(targets.map((f) => familyApi.listMembers(f.id))),
      ]);
      setParents(parentLists.flat());
      setMembers(memberLists.flat());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load parents.");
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

  const isOwnerOf = useCallback(
    (familyId: string) => members.some((m) => m.user_id === user?.id && m.family_id === familyId && m.role === "owner"),
    [members, user?.id],
  );
  const isViewerOf = useCallback(
    (familyId: string) => members.some((m) => m.user_id === user?.id && m.family_id === familyId && m.role === "viewer"),
    [members, user?.id],
  );
  const writableFamilies = families.filter((f) => !isViewerOf(f.id));

  useEffect(() => {
    setCreateFamilyId((prev) => prev || writableFamilies[0]?.id || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [families, members]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!createFamilyId) return;
    setError(null);
    setSubmitting(true);
    try {
      await parentsApi.create(createFamilyId, { name, relation });
      notify(`${name} added.`);
      setName("");
      setRelation("");
      await load(families);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't add that parent.");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (!editingParent) return;
    setEditName(editingParent.name);
    setEditRelation(editingParent.relation);
  }, [editingParent]);

  async function handleSaveEditParent() {
    if (!editingParent) return;
    if (!editName.trim()) {
      notify("Name is required.", "error");
      return;
    }
    setEditSaving(true);
    try {
      const updated = await parentsApi.update(editingParent.id, { name: editName, relation: editRelation });
      setParents((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      notify("Parent updated.");
      closeEditParent();
    } catch (err) {
      notify(err instanceof ApiError ? err.message : "Couldn't update that parent.", "error");
    } finally {
      setEditSaving(false);
    }
  }

  function confirmDelete(parent: Parent) {
    confirm({
      title: "Remove parent?",
      message: `Remove ${parent.name}? Tasks, expenses, and documents tied to them will become general (not deleted).`,
      confirmLabel: "Remove",
      destructive: true,
      onConfirm: () => handleDelete(parent.id),
    });
  }

  async function handleDelete(parentId: string) {
    setError(null);
    try {
      await parentsApi.delete(parentId);
      setParents((prev) => prev.filter((p) => p.id !== parentId));
      notify("Parent removed.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't remove that parent.");
    }
  }

  if (familiesLoading || loading) {
    return (
      <>
        <Skeleton variant="text" width={140} height={40} />
        <Skeleton variant="text" width="60%" height={20} sx={{ mb: 2 }} />
        <Stack spacing={2}>
          {[0, 1].map((i) => (
            <Paper key={i} sx={{ overflow: "hidden" }}>
              <Box sx={{ px: 3, py: 1.5 }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <Skeleton variant="circular" width={28} height={28} />
                  <Skeleton variant="text" width={160} height={24} />
                </Stack>
              </Box>
              <SkeletonParentRow />
              <SkeletonParentRow />
            </Paper>
          ))}
        </Stack>
      </>
    );
  }

  if (families.length === 0) {
    return (
      <EmptyState
        icon={<FamilyIcon />}
        title="No family yet"
        description="Create or join a family first, then come back here to start tracking parents."
        actionLabel="Go to Family"
        onAction={() => navigate("/family")}
      />
    );
  }

  const colors = familyColorMap(families, theme.palette.mode);

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Parents
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        The people your family is coordinating care for. Tasks, expenses, and documents can be tied to a parent.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Stack spacing={2}>
        {writableFamilies.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Stack direction="row" spacing={2} component="form" onSubmit={handleCreate} sx={{ flexWrap: "wrap" }}>
            {writableFamilies.length > 1 && (
              <Select size="small" value={createFamilyId} onChange={(e) => setCreateFamilyId(e.target.value)}>
                {writableFamilies.map((f) => (
                  <MenuItem key={f.id} value={f.id}>
                    {f.name}
                  </MenuItem>
                ))}
              </Select>
            )}
            <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} required size="small" />
            <TextField
              label="Relation"
              placeholder="Mom, Dad, Stepmom…"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              size="small"
            />
            <Button type="submit" variant="contained" disabled={submitting}>
              Add parent
            </Button>
          </Stack>
        </Paper>
        )}

        {families.map((family) => {
          const familyParents = parents.filter((p) => p.family_id === family.id);
          return (
            <FamilySection key={family.id} family={family} color={colors.get(family.id)!}>
              {familyParents.length === 0 ? (
                <EmptyState
                  icon={<ParentIcon />}
                  title="No parents yet"
                  description="Add the person this family is coordinating care for, using the form above."
                />
              ) : (
                <Stack divider={<Box sx={{ borderBottom: 1, borderColor: "divider" }} />}>
                  {familyParents.map((parent) => {
                    const expanded = expandedId === parent.id;
                    return (
                      <Box key={parent.id} sx={{ px: 2, py: 1 }}>
                        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                          <Box>
                            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                              <span>{parent.name}</span>
                              {parent.relation && <Chip label={parent.relation} size="small" />}
                            </Stack>
                            <Stack direction="row" spacing={1.5}>
                              <Link component={RouterLink} to={`/tasks?parent_id=${parent.id}`} variant="body2">
                                View tasks
                              </Link>
                              <Link component={RouterLink} to={`/parents/${parent.id}/card`} variant="body2">
                                Emergency card
                              </Link>
                            </Stack>
                          </Box>
                          <Stack direction="row" spacing={0.5}>
                            <Tooltip title={expanded ? "Hide key info" : "Show key info"}>
                              <IconButton
                                edge="end"
                                aria-label={expanded ? "Hide key info" : "Show key info"}
                                onClick={() => setExpandedId(expanded ? null : parent.id)}
                                color={expanded ? "primary" : "default"}
                              >
                                <MedicalInformationIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            {!isViewerOf(parent.family_id) && (
                              <Tooltip title="Edit parent">
                                <IconButton edge="end" aria-label="Edit parent" onClick={() => openEditParent(parent)}>
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {isOwnerOf(parent.family_id) && (
                              <Tooltip title="Remove parent">
                                <IconButton edge="end" aria-label="Remove parent" onClick={() => confirmDelete(parent)}>
                                  <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Stack>
                        </Stack>
                        <Collapse in={expanded} unmountOnExit>
                          <ParentKeyInfo
                            parent={parent}
                            readOnly={isViewerOf(parent.family_id)}
                            onSaved={(updated) =>
                              setParents((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                            }
                          />
                        </Collapse>
                      </Box>
                    );
                  })}
                </Stack>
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

      {editingParent && (
        <FormDialog
          open
          title="Edit parent"
          onClose={closeEditParent}
          onSave={handleSaveEditParent}
          saving={editSaving}
        >
          <TextField label="Name" value={editName} onChange={(e) => setEditName(e.target.value)} required fullWidth />
          <TextField
            label="Relation"
            placeholder="Mom, Dad, Stepmom…"
            value={editRelation}
            onChange={(e) => setEditRelation(e.target.value)}
            fullWidth
          />
        </FormDialog>
      )}
    </>
  );
}
