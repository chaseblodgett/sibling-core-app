import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import TodayIcon from "@mui/icons-material/Today";
import { Box, Button, CircularProgress, IconButton, Paper, Stack, Tooltip, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { tasksApi } from "../api/tasks";
import { EmptyState } from "../components/EmptyState";
import { useFamilies } from "../context/FamilyContext";
import { tabularNums } from "../theme/theme";
import { defaultBorderColor, familyColorMap } from "../utils/familyColor";
import type { Task } from "../types";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Same UTC-day-key approach as TasksPage's toUTCDateInputValue — a due
// date stored as a timestamp is bucketed by its UTC calendar day, so a
// task lands on the same day here as the date chip shown on Tasks.
function dayKey(iso: string) {
  return new Date(iso).toISOString().slice(0, 10);
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// The grid itself is built from local Date components (see buildMonthGrid
// below), so "today" must be keyed the same way — not via
// `new Date().toISOString()`, which reads the UTC calendar day and, for
// any timezone behind UTC, rolls over to tomorrow hours before local
// midnight. That mismatch surfaced immediately in manual testing: in the
// evening, the 20th was highlighted as "today" while the system clock
// still read the 19th.
function todayLocalKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Weeks of a calendar month grid, each cell a UTC-style "YYYY-MM-DD" key
// plus whether it belongs to the displayed month. Starts on Sunday,
// always a whole number of 7-day weeks (no partial trailing row).
function buildMonthGrid(monthStart: Date): { key: string; day: number; inMonth: boolean }[] {
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);
  const daysInGrid = startOffset + new Date(year, month + 1, 0).getDate() <= 35 ? 35 : 42;

  return Array.from({ length: daysInGrid }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      day: d.getDate(),
      inMonth: d.getMonth() === month,
    };
  });
}

export function CalendarPage() {
  const theme = useTheme();
  const { families, loading: familiesLoading } = useFamilies();
  const navigate = useNavigate();
  const [monthStart, setMonthStart] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (targets: typeof families) => {
    if (targets.length === 0) {
      setTasks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const lists = await Promise.all(targets.map((f) => tasksApi.list(f.id)));
      setTasks(lists.flat());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load tasks.");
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

  const colors = familyColorMap(families, theme.palette.mode);
  const familyName = (id: string) => families.find((f) => f.id === id)?.name ?? "";

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.due_date) continue;
      const key = dayKey(task.due_date);
      map.set(key, [...(map.get(key) ?? []), task]);
    }
    return map;
  }, [tasks]);

  const grid = useMemo(() => buildMonthGrid(monthStart), [monthStart]);
  const todayKey = monthKey(new Date()) === monthKey(monthStart) ? todayLocalKey() : "";

  function openTask(task: Task) {
    navigate(`/tasks?q=${encodeURIComponent(task.title)}`);
  }

  if (familiesLoading || loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress sx={{ color: "primary.main" }} />
      </Box>
    );
  }

  if (families.length === 0) {
    return (
      <EmptyState
        icon={<CalendarMonthOutlinedIcon />}
        title="No family yet"
        description="Create or join a family first, then come back here to see tasks laid out by due date."
      />
    );
  }

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Typography variant="h4" component="h1">
          Calendar
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <IconButton
            aria-label="Previous month"
            onClick={() => setMonthStart((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
          >
            <ChevronLeftIcon />
          </IconButton>
          <Typography variant="h6" sx={{ minWidth: 160, textAlign: "center" }}>
            {monthStart.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </Typography>
          <IconButton
            aria-label="Next month"
            onClick={() => setMonthStart((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
          >
            <ChevronRightIcon />
          </IconButton>
          <Button
            size="small"
            startIcon={<TodayIcon />}
            onClick={() => {
              const now = new Date();
              setMonthStart(new Date(now.getFullYear(), now.getMonth(), 1));
            }}
          >
            Today
          </Button>
        </Stack>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <Paper sx={{ p: { xs: 1, sm: 2 }, overflowX: "auto" }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", minWidth: 700 }}>
          {WEEKDAY_LABELS.map((label) => (
            <Typography
              key={label}
              variant="caption"
              sx={{ textAlign: "center", color: "text.secondary", pb: 1, fontWeight: 600 }}
            >
              {label}
            </Typography>
          ))}
          {grid.map((cell) => {
            const dayTasks = tasksByDay.get(cell.key) ?? [];
            const isToday = cell.key === todayKey;
            return (
              <Box
                key={cell.key}
                sx={{
                  minHeight: 96,
                  border: "1px solid",
                  borderColor: "divider",
                  p: 0.75,
                  opacity: cell.inMonth ? 1 : 0.4,
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    ...tabularNums,
                    fontWeight: isToday ? 700 : 400,
                    color: isToday ? "primary.main" : "text.secondary",
                    display: "inline-block",
                  }}
                >
                  {cell.day}
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, maxHeight: 140, overflowY: "auto" }}>
                  {dayTasks.map((task) => {
                    const color = colors.get(task.family_id);
                    const overdue = task.status !== "done" && cell.key < todayLocalKey();
                    return (
                      <Tooltip
                        key={task.id}
                        title={`${task.title}${families.length > 1 ? ` — ${familyName(task.family_id)}` : ""}`}
                      >
                        <Box
                          component="button"
                          onClick={() => openTask(task)}
                          sx={{
                            textAlign: "left",
                            font: "inherit",
                            cursor: "pointer",
                            borderRadius: "4px",
                            border: "none",
                            borderLeft: `3px solid ${overdue ? theme.palette.error.main : (color?.border ?? defaultBorderColor(theme.palette.mode))}`,
                            backgroundColor: color?.bg ?? "action.hover",
                            color: color?.text ?? "inherit",
                            px: 0.75,
                            py: 0.25,
                            fontSize: 12,
                            lineHeight: 1.4,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            textDecoration: task.status === "done" ? "line-through" : "none",
                          }}
                        >
                          {task.title}
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Paper>
    </>
  );
}
