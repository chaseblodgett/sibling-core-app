import { Alert, MenuItem, Select, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { ApiError } from "../../api/client";
import { tasksApi } from "../../api/tasks";
import { useNotify } from "../../context/NotificationContext";
import type { Family, Member, Parent, RecurrenceRule } from "../../types";
import { FormDialog } from "../FormDialog";

const RECURRENCE_LABEL: Record<RecurrenceRule, string> = {
  none: "Doesn't repeat",
  daily: "Repeats daily",
  weekly: "Repeats weekly",
  monthly: "Repeats monthly",
};

interface CreateTaskDialogProps {
  open: boolean;
  defaultFamilyId?: string;
  defaultParentId?: string;
  writableFamilies: Family[];
  parentsByFamily: Map<string, Parent[]>;
  membersByFamily: Map<string, Member[]>;
  onClose: () => void;
  onCreated: () => void;
}

// Extracted from TasksPage.tsx's former inline create form (Phase 3b Task
// 2) — same fields, same validation, same payload shape — so it can be
// opened from anywhere via QuickAddContext, not just the Tasks page.
export function CreateTaskDialog({
  open,
  defaultFamilyId,
  defaultParentId,
  writableFamilies,
  parentsByFamily,
  membersByFamily,
  onClose,
  onCreated,
}: CreateTaskDialogProps) {
  const notify = useNotify();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [familyId, setFamilyId] = useState("");
  const [parentId, setParentId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRule>("none");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset to the dialog's default scope each time it opens, mirroring
  // TasksPage's old createFamilyId-default effect but seeded from
  // defaultFamilyId/defaultParentId when the caller (e.g. a parent's page)
  // provided them.
  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDescription("");
    setFamilyId(defaultFamilyId || writableFamilies[0]?.id || "");
    setParentId(defaultParentId || "");
    setAssigneeId("");
    setDueDate("");
    setRecurrenceRule("none");
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const familyParents = parentsByFamily.get(familyId) ?? [];
  const familyMembers = membersByFamily.get(familyId) ?? [];

  function handleFamilyChange(nextFamilyId: string) {
    setFamilyId(nextFamilyId);
    setParentId("");
    setAssigneeId("");
  }

  async function handleSave() {
    if (!familyId) return;
    if (recurrenceRule !== "none" && !dueDate) {
      setError("Repeating tasks need a due date — that's what the next occurrence is scheduled from.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await tasksApi.create(familyId, {
        title,
        description,
        parent_id: parentId || undefined,
        assignee_id: assigneeId || undefined,
        due_date: dueDate ? `${dueDate}T00:00:00Z` : undefined,
        recurrence_rule: recurrenceRule !== "none" ? recurrenceRule : undefined,
      });
      notify("Task created.");
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't create that task.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormDialog open={open} title="New task" onClose={onClose} onSave={handleSave} saving={submitting} saveLabel="Create">
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required fullWidth autoFocus />
      <TextField
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        fullWidth
        multiline
        minRows={2}
      />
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
      <Select size="small" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} displayEmpty fullWidth>
        <MenuItem value="">Unassigned</MenuItem>
        {familyMembers.map((m) => (
          <MenuItem key={m.id} value={m.id}>
            {m.full_name || m.email}
          </MenuItem>
        ))}
      </Select>
      <TextField
        label="Due date"
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        fullWidth
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <Select
        size="small"
        value={recurrenceRule}
        onChange={(e) => setRecurrenceRule(e.target.value as RecurrenceRule)}
        fullWidth
      >
        {(Object.keys(RECURRENCE_LABEL) as RecurrenceRule[]).map((rule) => (
          <MenuItem key={rule} value={rule}>
            {RECURRENCE_LABEL[rule]}
          </MenuItem>
        ))}
      </Select>
    </FormDialog>
  );
}
