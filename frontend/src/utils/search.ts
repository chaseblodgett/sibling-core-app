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

/**
 * Ranks how well `query` matches `target` for the command palette, where a
 * row either matches and gets a sortable score or doesn't appear at all:
 *
 * - A contiguous substring hit scores `1000 - matchIndex`, so "task" ranks
 *   "Tasks" (index 0) above "New task" (index 4). The index is clamped so a
 *   pathologically long target (a 600-character document name) can't score
 *   below a subsequence hit, which is always a small number.
 * - Otherwise `target` is walked once, consuming `query`'s characters in
 *   order (a subsequence match, so "nd" finds "New document"): +2 for a
 *   character continuing an unbroken run from the previous match, +1
 *   otherwise, rewarding matches that cluster together.
 * - `null` means no match at all — not a weak one — so callers drop the row
 *   rather than ranking it last.
 *
 * Separate from `matchesSearch` above, which stays a boolean filter for the
 * resource pages' search boxes; only the palette needs an ordering.
 */
export function fuzzyScore(query: string, target: string): number | null {
  const q = query.trim().toLowerCase();
  const t = target.toLowerCase();

  const direct = t.indexOf(q);
  if (direct !== -1) return 1000 - Math.min(direct, 500);

  let score = 0;
  let targetIndex = 0;
  let previousMatchIndex = -2;

  for (const char of q) {
    let matchIndex = -1;
    while (targetIndex < t.length) {
      const current = targetIndex;
      targetIndex += 1;
      if (t[current] === char) {
        matchIndex = current;
        break;
      }
    }
    if (matchIndex === -1) return null;
    score += matchIndex === previousMatchIndex + 1 ? 2 : 1;
    previousMatchIndex = matchIndex;
  }

  return score;
}
