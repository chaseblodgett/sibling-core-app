// Two groups, both Outlined (see DESIGN.md's Iconography section for the
// Outlined-vs-Rounded justification):
// - one icon per resource, used everywhere that resource appears in a
//   label/empty-state/nav context (not for ad-hoc action icons like "add
//   parent" or "invite sibling", which keep their own icon);
// - below that, shared UI-control icons — not tied to any resource, used
//   wherever that control itself appears (nav toggle, dismiss, transport).
export { default as DashboardIcon } from "@mui/icons-material/DashboardOutlined"; // Dashboard
export { default as TaskIcon } from "@mui/icons-material/AssignmentOutlined"; // Tasks
export { default as ExpenseIcon } from "@mui/icons-material/AttachMoneyOutlined"; // Expenses
export { default as DocumentIcon } from "@mui/icons-material/DescriptionOutlined"; // Documents
export { default as ParentIcon } from "@mui/icons-material/ElderlyOutlined"; // Parents
export { default as CalendarIcon } from "@mui/icons-material/CalendarMonthOutlined"; // Calendar
export { default as FamilyIcon } from "@mui/icons-material/GroupsOutlined"; // Family
export { default as ActivityIcon } from "@mui/icons-material/TimelineOutlined"; // Activity
export { default as SettingsIcon } from "@mui/icons-material/SettingsOutlined"; // Settings

export { default as MenuIcon } from "@mui/icons-material/MenuOutlined"; // Nav menu toggle
export { default as CloseIcon } from "@mui/icons-material/CloseOutlined"; // Dismiss/close
export { default as PauseIcon } from "@mui/icons-material/PauseOutlined"; // Pause (hero vignette)
export { default as PlayIcon } from "@mui/icons-material/PlayArrowOutlined"; // Play/resume (hero vignette)
export { default as RepeatIcon } from "@mui/icons-material/RepeatOutlined"; // Repeats (a recurring task)
export { default as ExpandIcon } from "@mui/icons-material/ExpandMoreOutlined"; // Expand/collapse (FAQ accordion)
