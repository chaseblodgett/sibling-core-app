/**
 * Case-insensitive substring match across any number of fields — the
 * same simple "does this row match what I typed" check used by the
 * search box on Tasks/Expenses/Documents. Undefined/empty fields are
 * skipped rather than treated as a non-match, so a row missing some
 * optional field (no assignee, no parent, ...) can still match on its
 * other fields.
 */
export function matchesSearch(query: string, ...fields: (string | undefined)[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((field) => field?.toLowerCase().includes(q));
}
