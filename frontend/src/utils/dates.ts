// Shared date-only helpers. due_date is an ISO timestamp but every
// due-date comparison in the app only cares about the calendar date
// (UTC), not the time of day.
export function todayISODate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDueDate(dueDate: string) {
  return new Date(dueDate).toLocaleDateString(undefined, { timeZone: "UTC", month: "short", day: "numeric" });
}

export function isOverdue(dueDate: string) {
  return dueDate.slice(0, 10) < todayISODate();
}
