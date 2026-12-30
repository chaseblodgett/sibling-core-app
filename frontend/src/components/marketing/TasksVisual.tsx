import { Box, Chip, List, ListItem, ListItemText, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { RepeatIcon } from "../../theme/icons";
import { tabularNums } from "../../theme/theme";
import type { Task, TaskNote } from "../../types";
import { formatDueDate, isOverdue } from "../../utils/dates";
import { familyColorMap } from "../../utils/familyColor";
import { FamilySection } from "../FamilySection";
import { buildMarshFamily, marshSiblings } from "./marshShared";
import { buildMarshTaskNotes, buildMarshTasks } from "./marshTasks";
import { VignetteFrame } from "./VignetteFrame";

// In the app's own order: soonest due first.
const TASK_IDS = [
  "marsh-task-drop-off-poa",
  "marsh-task-insurance-hip-claim",
  "marsh-task-refill-metformin",
  "marsh-task-check-in-daily",
  "marsh-task-confirm-aide-schedule",
];
const OPEN_NOTE_TASK_ID = TASK_IDS[0];

/** The Marsh family's week on the Tasks page, with one task's note open. */
export function TasksVisual() {
  const mode = useTheme().palette.mode;
  const [{ family, tasks, notes }] = useState(() => buildRecords(new Date()));

  return (
    <Box role="group" aria-label="Preview: the Marsh family's tasks" sx={{ height: "100%" }}>
      <VignetteFrame height={{ height: "100%" }}>
        <Typography variant="h4" component="p" sx={{ fontSize: 24, px: 0.5 }}>
          Tasks
        </Typography>
        <FamilySection
          family={family}
          color={familyColorMap([family], mode).get(family.id)!}
          titleComponent="p"
          highContrastAvatar
        >
          <List sx={{ py: 0.5 }}>
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} note={task.id === OPEN_NOTE_TASK_ID ? notes.get(task.id) : undefined} />
            ))}
          </List>
        </FamilySection>
      </VignetteFrame>
    </Box>
  );
}

// The Tasks page's row, without its controls.
function TaskRow({ task, note }: { task: Task; note?: TaskNote }) {
  const assignee = marshSiblings.find(({ id }) => id === task.assignee_id)!;

  return (
    <ListItem sx={{ display: "block", px: { xs: 1.5, sm: 2 }, py: 1.25 }}>
      <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, flexWrap: { sm: "wrap" }, columnGap: 1.5, rowGap: 0.75 }}>
        <Typography component="span" sx={{ fontSize: { xs: 15, sm: 16 }, lineHeight: 1.4 }}>
          {task.title}
        </Typography>
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
          <Chip label={assignee.fullName} size="small" variant="outlined" />
          <Chip
            label={formatDueDate(task.due_date!)}
            size="small"
            color={task.status !== "done" && isOverdue(task.due_date!) ? "error" : "default"}
            variant="outlined"
            sx={tabularNums}
          />
          {task.recurrence_rule !== "none" && (
            <Chip icon={<RepeatIcon />} label={task.recurrence_rule} size="small" variant="outlined" />
          )}
        </Stack>
      </Stack>
      {note && (
        <ListItemText
          primary={note.author_name}
          secondary={note.body}
          slotProps={{ primary: { variant: "body2", sx: { fontWeight: 600 } } }}
          sx={{ mt: 1.5, mb: 0.5, pl: 2 }}
        />
      )}
    </ListItem>
  );
}

function buildRecords(now: Date) {
  const allTasks = buildMarshTasks(now);
  return {
    family: buildMarshFamily(now),
    tasks: TASK_IDS.map((id) => allTasks.find((task) => task.id === id)!),
    notes: new Map(buildMarshTaskNotes(allTasks).map((note) => [note.task_id, note])),
  };
}
