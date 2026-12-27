// Small helpers for rendering a person's name compactly. `Member.full_name`
// (and every other name snapshot in the app — activity_log.actor_name,
// task_notes.author_name) stays a single denormalized string by design
// (same "snapshot for display" precedent used throughout this app); these
// just extract what a given UI spot needs from that string rather than
// carrying first/last name as a second concept through every snapshot.

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? "";
}

export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
