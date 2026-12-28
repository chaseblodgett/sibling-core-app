import { useEffect, useState } from "react";
import { tasksApi } from "../api/tasks";
import { useFamilies } from "../context/FamilyContext";
import { isOverdue } from "../utils/dates";

/**
 * Overdue-task count for the sidebar's Tasks badge, across every family
 * the user belongs to. Reuses the family list FamilyProvider already
 * fetched (context/FamilyContext.tsx's useFamilies()) rather than
 * fetching it again, but still issues one tasksApi.list() per family —
 * the same per-family-call shape the dashboard audit flagged, kept to a
 * single run on Layout mount rather than per navigation since Layout
 * doesn't remount on route changes. A real fix is Phase 8's aggregated
 * dashboard endpoint; this is a scoped stand-in until that lands.
 */
export function useOverdueTaskCount(): number {
  const { families } = useFamilies();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (families.length === 0) {
      setCount(0);
      return;
    }

    let cancelled = false;

    async function load() {
      // allSettled rather than all: one family's request failing (a
      // transient 5xx, a revoked membership) shouldn't blank out the
      // count contributed by every other family that succeeded.
      const results = await Promise.allSettled(families.map((f) => tasksApi.list(f.id)));
      if (cancelled) return;
      const total = results
        .filter((r) => r.status === "fulfilled")
        .flatMap((r) => r.value)
        .filter((task) => task.status !== "done" && task.due_date && isOverdue(task.due_date)).length;
      setCount(total);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [families]);

  return count;
}
