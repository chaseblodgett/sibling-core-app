import AddIcon from "@mui/icons-material/Add";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import RepeatIcon from "@mui/icons-material/Repeat";
import SearchIcon from "@mui/icons-material/Search";
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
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
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ApiError } from "../api/client";
import { exportApi } from "../api/export";
import { familyApi } from "../api/family";
import { parentsApi } from "../api/parents";
import { tasksApi } from "../api/tasks";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/EmptyState";
import { FamilySection } from "../components/FamilySection";
import { FormDialog } from "../components/FormDialog";
import { SkeletonTaskRow } from "../components/SkeletonTaskRow";
import { useAuth } from "../context/AuthContext";
import { useFamilies } from "../context/FamilyContext";
import { useNotify } from "../context/NotificationContext";
import { useConfirm } from "../hooks/useConfirm";
import { useEditDialog } from "../hooks/useEditDialog";
import { TaskIcon } from "../theme/icons";
import { tabularNums } from "../theme/theme";
import { isOverdue } from "../utils/dates";
import { familyColorMap } from "../utils/familyColor";
import { matchesSearch } from "../utils/search";
import type { Family, Member, Parent, RecurrenceRule, Task, TaskNote, TaskStatus } from "../types";

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

const RECURRENCE_LABEL: Record<RecurrenceRule, string> = {
  none: "Doesn't repeat",
  daily: "Repeats daily",
  weekly: "Repeats weekly",
  monthly: "Repeats monthly",
};

function formatDueDate(dueDate: string) {
  return new Date(dueDate).toLocaleDateString(undefined, { timeZone: "UTC", month: "short", day: "numeric" });
}

// Same relative-time formatting as ActivityFeed.tsx's own local timeAgo —
// duplicated here rather than shared, matching how this app already
// duplicates small single-use helpers per page.
function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// For pre-filling a native <input type="date"> from a stored timestamp.
// Must go through a real Date object (not a raw string slice) so the
// result matches formatDueDate's UTC calendar day even when the stored
// value isn't already UTC-midnight — a raw slice silently reads whatever
// offset happens to be serialized and can be off by a day.
function toUTCDateInputValue(iso: string) {
  return new Date(iso).toISOString().slice(0, 10);
}

export function TasksPage() {
  const theme = useTheme();
  const { user } = useAuth();
  const { families, loading: familiesLoading } = useFamilies();
  const notify = useNotify();
  const { state: confirmState, confirm, close: closeConfirm, handleConfirm } = useConfirm();
  const { editing: editingTask, openEdit: openEditTask, close: closeEditTask } = useEditDialog<Task>();
  const [searchParams, setSearchParams] = useSearchParams();
  const parentFilter = searchParams.get("parent_id") ?? "";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Pre-filled from `?q=` when arriving from a deep link (e.g. clicking a
  // task on the Calendar page) — a one-time initializer, not kept in sync
  // with the URL afterward, so clearing the search box doesn't fight the
  // param on every render.
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") ?? "");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [createFamilyId, setCreateFamilyId] = useState("");
  const [parentId, setParentId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRule>("none");
  const [submitting, setSubmitting] = useState(false);

  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editAssigneeId, setEditAssigneeId] = useState("");
  const [editParentId, setEditParentId] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editRecurrenceRule, setEditRecurrenceRule] = useState<RecurrenceRule>("none");
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    if (!editingTask) return;
    setEditTitle(editingTask.title);
    setEditDescription(editingTask.description);
    setEditAssigneeId(editingTask.assignee_id ?? "");
    setEditParentId(editingTask.parent_id ?? "");
    setEditDueDate(editingTask.due_date ? toUTCDateInputValue(editingTask.due_date) : "");
    setEditRecurrenceRule(editingTask.recurrence_rule);
  }, [editingTask]);

  const load = useCallback(async (targets: Family[], parentIdFilter: string) => {
    if (targets.length === 0) {
      setTasks([]);
      setParents([]);
      setMembers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [taskLists, parentLists, memberLists] = await Promise.all([
        Promise.all(targets.map((f) => tasksApi.list(f.id, parentIdFilter || undefined))),
        Promise.all(targets.map((f) => parentsApi.list(f.id))),
        Promise.all(targets.map((f) => familyApi.listMembers(f.id))),
      ]);
      setTasks(taskLists.flat());
      setParents(parentLists.flat());
      setMembers(memberLists.flat());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!familiesLoading) {
      load(families, parentFilter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [familiesLoading, families, parentFilter]);

  function isViewerOf(familyId: string) {
    return members.some((m) => m.user_id === user?.id && m.family_id === familyId && m.role === "viewer");
  }
  const writableFamilies = families.filter((f) => !isViewerOf(f.id));

  useEffect(() => {
    setCreateFamilyId((prev) => prev || writableFamilies[0]?.id || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [families, members]);

  const createFamilyParents = parents.filter((p) => p.family_id === createFamilyId);
  const createFamilyMembers = members.filter((m) => m.family_id === createFamilyId);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!createFamilyId) return;
    if (recurrenceRule !== "none" && !dueDate) {
      setError("Repeating tasks need a due date — that's what the next occurrence is scheduled from.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await tasksApi.create(createFamilyId, {
        title,
        description,
        parent_id: parentId || undefined,
        assignee_id: assigneeId || undefined,
        due_date: dueDate ? `${dueDate}T00:00:00Z` : undefined,
        recurrence_rule: recurrenceRule !== "none" ? recurrenceRule : undefined,
      });
      setTitle("");
      setDescription("");
      setParentId("");
      setAssigneeId("");
      setDueDate("");
      setRecurrenceRule("none");
      notify("Task created.");
      await load(families, parentFilter);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't create that task.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(task: Task, status: TaskStatus) {
    setError(null);
    try {
      await tasksApi.update(task.id, { status });
      // Full reload rather than a local splice: completing a recurring
      // task spawns a new row server-side, which a local update can't see.
      await load(families, parentFilter);
      if (status === "done") {
        notify(
          task.recurrence_rule !== "none"
            ? "Nice work — task marked done. Next occurrence scheduled."
            : "Nice work — task marked done.",
        );
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't update that task.");
    }
  }

  async function handleSaveEditTask() {
    if (!editingTask) return;
    if (editRecurrenceRule !== "none" && !editDueDate) {
      notify("Repeating tasks need a due date — that's what the next occurrence is scheduled from.", "error");
      return;
    }
    setEditSaving(true);
    try {
      await tasksApi.update(editingTask.id, {
        title: editTitle,
        description: editDescription,
        assignee_id: editAssigneeId || undefined,
        parent_id: editParentId || undefined,
        due_date: editDueDate ? `${editDueDate}T00:00:00Z` : undefined,
        recurrence_rule: editRecurrenceRule,
      });
      notify("Task updated.");
      closeEditTask();
      await load(families, parentFilter);
    } catch (err) {
      notify(err instanceof ApiError ? err.message : "Couldn't update that task.", "error");
    } finally {
      setEditSaving(false);
    }
  }

  function confirmDelete(task: Task) {
    confirm({
      title: "Delete task?",
      message: `Delete "${task.title}"? This can't be undone.`,
      confirmLabel: "Delete",
      destructive: true,
      onConfirm: () => handleDelete(task.id),
    });
  }

  async function handleDelete(taskId: string) {
    setError(null);
    try {
      await tasksApi.delete(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      notify("Task deleted.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that task.");
    }
  }

  function clearParentFilter() {
    const next = new URLSearchParams(searchParams);
    next.delete("parent_id");
    setSearchParams(next);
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
        <Skeleton variant="text" width={120} height={40} />
        <Skeleton variant="rounded" width="100%" height={40} sx={{ my: 2 }} />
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
                  <SkeletonTaskRow key={j} />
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
        icon={<TaskIcon />}
        title="No family yet"
        description="Create or join a family first, then come back here to start tracking tasks."
      />
    );
  }

  const colors = familyColorMap(families, theme.palette.mode);
  const filteredParentName = parentFilter ? parentName(parentFilter) : undefined;

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Typography variant="h4" component="h1">
          Tasks
        </Typography>
        {parentFilter && (
          <Chip label={`Filtered by: ${filteredParentName ?? "parent"}`} onDelete={clearParentFilter} color="primary" />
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
        placeholder="Search tasks…"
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
        {writableFamilies.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Stack spacing={2} component="form" onSubmit={handleCreate}>
            <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
              <TextField
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                size="small"
                sx={{ flex: 1, minWidth: 200 }}
              />
              <TextField
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                size="small"
                sx={{ flex: 1, minWidth: 200 }}
              />
            </Stack>
            <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", alignItems: "center" }}>
              {writableFamilies.length > 1 && (
                <Select
                  size="small"
                  value={createFamilyId}
                  onChange={(e) => {
                    setCreateFamilyId(e.target.value);
                    setParentId("");
                    setAssigneeId("");
                  }}
                  sx={{ minWidth: 180 }}
                >
                  {writableFamilies.map((f) => (
                    <MenuItem key={f.id} value={f.id}>
                      {f.name}
                    </MenuItem>
                  ))}
                </Select>
              )}
              <Select
                size="small"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                displayEmpty
                sx={{ minWidth: 180 }}
              >
                <MenuItem value="">No parent (general)</MenuItem>
                {createFamilyParents.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </Select>
              <Select
                size="small"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                displayEmpty
                sx={{ minWidth: 180 }}
              >
                <MenuItem value="">Unassigned</MenuItem>
                {createFamilyMembers.map((m) => (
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
                size="small"
                sx={{ minWidth: 160 }}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <Select
                size="small"
                value={recurrenceRule}
                onChange={(e) => setRecurrenceRule(e.target.value as RecurrenceRule)}
                sx={{ minWidth: 180 }}
              >
                {(Object.keys(RECURRENCE_LABEL) as RecurrenceRule[]).map((rule) => (
                  <MenuItem key={rule} value={rule}>
                    {RECURRENCE_LABEL[rule]}
                  </MenuItem>
                ))}
              </Select>
              <Button type="submit" variant="contained" startIcon={<AddIcon />} disabled={submitting}>
                New task
              </Button>
            </Stack>
          </Stack>
        </Paper>
        )}

        {families
          .filter((f) => !parentFilter || tasks.some((t) => t.family_id === f.id))
          .map((family) => {
            const familyTasksAll = tasks.filter((t) => t.family_id === family.id);
            // Open tasks first, then done ones at the bottom; within each
            // group, soonest-due first and undated tasks last.
            const familyTasks = familyTasksAll
              .filter(
                (t) =>
                  !searchQuery ||
                  matchesSearch(searchQuery, t.title, t.description, parentName(t.parent_id), memberName(t.assignee_id)),
              )
              .sort((a, b) => {
                const doneDiff = Number(a.status === "done") - Number(b.status === "done");
                if (doneDiff !== 0) return doneDiff;
                if (a.due_date && b.due_date) return a.due_date < b.due_date ? -1 : a.due_date > b.due_date ? 1 : 0;
                if (a.due_date) return -1;
                if (b.due_date) return 1;
                return 0;
              });
            return (
              <FamilySection
                key={family.id}
                family={family}
                color={colors.get(family.id)!}
                action={
                  <Button
                    size="small"
                    startIcon={<DownloadIcon />}
                    onClick={() => exportApi.tasks(family.id).catch(() => notify("Couldn't export tasks.", "error"))}
                    sx={{ color: colors.get(family.id)!.text }}
                  >
                    Export CSV
                  </Button>
                }
              >
                {familyTasks.length === 0 ? (
                  searchQuery && familyTasksAll.length > 0 ? (
                    <EmptyState
                      icon={<SearchIcon />}
                      title="No matches"
                      description={`No tasks match "${searchQuery}" in this family.`}
                    />
                  ) : (
                    <EmptyState
                      icon={<TaskIcon />}
                      title="No tasks yet"
                      description="Tasks assigned to family members will show up here — add one using the form above."
                    />
                  )
                ) : (
                  <List>
                    {familyTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        isViewer={isViewerOf(task.family_id)}
                        parentLabel={parentName(task.parent_id)}
                        assigneeLabel={memberName(task.assignee_id)}
                        onStatusChange={(status) => handleStatusChange(task, status)}
                        onEdit={() => openEditTask(task)}
                        onDelete={() => confirmDelete(task)}
                      />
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

      {editingTask && (
        <FormDialog
          open
          title="Edit task"
          onClose={closeEditTask}
          onSave={handleSaveEditTask}
          saving={editSaving}
        >
          <TextField label="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required fullWidth />
          <TextField
            label="Description"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            fullWidth
            multiline
            minRows={2}
          />
          <Select
            value={editParentId}
            onChange={(e) => setEditParentId(e.target.value)}
            displayEmpty
            fullWidth
            size="small"
          >
            <MenuItem value="">No parent (general)</MenuItem>
            {parents
              .filter((p) => p.family_id === editingTask.family_id)
              .map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
          </Select>
          <Select
            value={editAssigneeId}
            onChange={(e) => setEditAssigneeId(e.target.value)}
            displayEmpty
            fullWidth
            size="small"
          >
            <MenuItem value="">Unassigned</MenuItem>
            {members
              .filter((m) => m.family_id === editingTask.family_id)
              .map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.full_name || m.email}
                </MenuItem>
              ))}
          </Select>
          <TextField
            label="Due date"
            type="date"
            value={editDueDate}
            onChange={(e) => setEditDueDate(e.target.value)}
            fullWidth
            size="small"
            helperText={editingTask.due_date ? "Clearing this won't remove the existing due date." : undefined}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Select
            value={editRecurrenceRule}
            onChange={(e) => setEditRecurrenceRule(e.target.value as RecurrenceRule)}
            fullWidth
            size="small"
          >
            {(Object.keys(RECURRENCE_LABEL) as RecurrenceRule[]).map((rule) => (
              <MenuItem key={rule} value={rule}>
                {RECURRENCE_LABEL[rule]}
              </MenuItem>
            ))}
          </Select>
        </FormDialog>
      )}
    </>
  );
}

function TaskRow({
  task,
  isViewer,
  parentLabel,
  assigneeLabel,
  onStatusChange,
  onEdit,
  onDelete,
}: {
  task: Task;
  isViewer: boolean;
  parentLabel?: string;
  assigneeLabel?: string;
  onStatusChange: (status: TaskStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const notify = useNotify();
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState<TaskNote[]>([]);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const [postingNote, setPostingNote] = useState(false);

  async function toggleNotes() {
    setNotesOpen((prev) => !prev);
    if (!notesLoaded) {
      try {
        setNotes(await tasksApi.listNotes(task.id));
        setNotesLoaded(true);
      } catch {
        // best-effort — the section still works without existing notes loaded
      }
    }
  }

  async function handleAddNote() {
    const body = noteBody.trim();
    if (!body) return;
    setPostingNote(true);
    try {
      const note = await tasksApi.addNote(task.id, body);
      setNotes((prev) => [...prev, note]);
      setNoteBody("");
    } catch (err) {
      notify(err instanceof ApiError ? err.message : "Couldn't add that note.", "error");
    } finally {
      setPostingNote(false);
    }
  }

  return (
    <>
      <ListItem
        secondaryAction={
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Select
              size="small"
              value={task.status}
              onChange={(e) => onStatusChange(e.target.value as TaskStatus)}
              disabled={isViewer}
              sx={{ minWidth: 140 }}
            >
              {Object.entries(STATUS_LABEL).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Select>
            <Tooltip title={notesOpen ? "Hide notes" : "Notes"}>
              <IconButton
                edge="end"
                aria-label={notesOpen ? "Hide notes" : "Show notes"}
                onClick={toggleNotes}
                color={notesOpen ? "primary" : "default"}
              >
                <ChatBubbleOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {!isViewer && (
              <>
                <Tooltip title="Edit task">
                  <IconButton edge="end" aria-label="Edit task" onClick={onEdit}>
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete task">
                  <IconButton edge="end" aria-label="Delete task" onClick={onDelete}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Stack>
        }
      >
        <ListItemText
          primary={
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ textDecoration: task.status === "done" ? "line-through" : "none" }}>{task.title}</span>
              {parentLabel && <Chip label={parentLabel} size="small" />}
              {assigneeLabel && <Chip label={assigneeLabel} size="small" variant="outlined" />}
              {task.due_date && (
                <Chip
                  label={formatDueDate(task.due_date)}
                  size="small"
                  color={task.status !== "done" && isOverdue(task.due_date) ? "error" : "default"}
                  variant="outlined"
                  sx={tabularNums}
                />
              )}
              {task.recurrence_rule !== "none" && (
                <Chip icon={<RepeatIcon fontSize="small" />} label={task.recurrence_rule} size="small" variant="outlined" />
              )}
            </Stack>
          }
          secondary={task.description || undefined}
        />
      </ListItem>
      <Collapse in={notesOpen} unmountOnExit>
        <Box sx={{ pl: 4, pr: 2, pb: 2 }}>
          <List dense>
            {notes.map((note) => (
              <ListItem key={note.id} disableGutters sx={{ alignItems: "flex-start" }}>
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1}>
                      <Typography component="span" variant="body2" sx={{ fontWeight: 600 }}>
                        {note.author_name}
                      </Typography>
                      <Typography component="span" variant="caption" color="text.secondary">
                        {timeAgo(note.created_at)}
                      </Typography>
                    </Stack>
                  }
                  secondary={note.body}
                  slotProps={{ secondary: { sx: { whiteSpace: "pre-wrap" } } }}
                />
              </ListItem>
            ))}
            {notesLoaded && notes.length === 0 && (
              <ListItem disableGutters>
                <ListItemText secondary="No notes yet." />
              </ListItem>
            )}
          </List>
          {!isViewer && (
            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                fullWidth
                placeholder="Add a note…"
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                multiline
                maxRows={3}
              />
              <Button size="small" variant="outlined" onClick={handleAddNote} disabled={postingNote || !noteBody.trim()}>
                Post
              </Button>
            </Stack>
          )}
        </Box>
      </Collapse>
    </>
  );
}
