// Shared types for the quick-add system: the resource kinds the command
// palette / global "+" can create, and the options a caller can pass to
// seed a create dialog (e.g. opening the task dialog already scoped to a
// family, or the expense dialog pre-filled with a parent).

export type ResourceKind = "task" | "expense" | "document" | "parent";

export interface QuickAddOptions {
  familyId?: string;
  parentId?: string;
}
