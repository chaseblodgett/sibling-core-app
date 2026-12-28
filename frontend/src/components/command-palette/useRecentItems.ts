import type SvgIcon from "@mui/material/SvgIcon";
import { useEffect, useState } from "react";
import { activityApi } from "../../api/activity";
import { useFamilies } from "../../context/FamilyContext";
import { DocumentIcon, ParentIcon, TaskIcon } from "../../theme/icons";
import type { ActivityEntry, ActivityVerb } from "../../types";

/** One palette row's worth of a recently-touched resource. */
export interface RecentItem {
  /** The activity entry's own id — stable key, unique across families. */
  id: string;
  label: string;
  /** Which family it belongs to, so the palette can colour-dot the row. */
  familyId: string;
  createdAt: string;
  icon: typeof SvgIcon;
  /** Where selecting the row goes. Recent items are navigate-only. */
  to: string;
}

// Creations only: "recent items" means things that now exist and can be
// opened, so task.completed (not a new thing), expense.created (Global
// Constraint 9 keeps money out of the palette) and member.joined (a person,
// not a resource) are all excluded.
const RECENT_VERBS: ActivityVerb[] = ["task.created", "document.uploaded", "parent.created"];

// Keyed on the entry's `subject_type`, which the backend writes alongside
// each verb (see service/task_service.go et al: "task", "document",
// "parent", plus "expense"/"member" for the verbs filtered out above).
const SUBJECTS: Record<string, { icon: typeof SvgIcon; to: string }> = {
  task: { icon: TaskIcon, to: "/tasks" },
  document: { icon: DocumentIcon, to: "/documents" },
  parent: { icon: ParentIcon, to: "/parents" },
};

const RECENT_LIMIT = 8;

function toRecentItem(entry: ActivityEntry): RecentItem | null {
  if (!RECENT_VERBS.includes(entry.verb)) return null;
  const subject = SUBJECTS[entry.subject_type];
  // Defensive: a verb we want whose subject_type we don't recognise (a
  // backend rename, say) is skipped rather than rendered iconless.
  if (!subject || !entry.subject_label) return null;
  return {
    id: entry.id,
    label: entry.subject_label,
    familyId: entry.family_id,
    createdAt: entry.created_at,
    icon: subject.icon,
    to: subject.to,
  };
}

/**
 * The command palette's "Recent" group: the newest few tasks, documents and
 * parents created across *every* family the user belongs to (not just the
 * writable ones — these rows only navigate, so a viewer-role family's items
 * are just as useful).
 *
 * Fans out one activityApi.list() per family with Promise.allSettled, the
 * same tolerate-partial-failure shape as hooks/useOverdueTaskCount.ts and
 * hooks/useFamilyRoster.ts, so one family's request failing (a transient
 * 5xx, a revoked membership) doesn't blank out the whole group.
 *
 * `enabled` gates the fetch so the always-mounted palette doesn't add N
 * requests to every app load — it fetches the first time the palette is
 * opened, and keeps what it got so reopening is instant.
 */
export function useRecentItems(enabled: boolean): RecentItem[] {
  const { families } = useFamilies();
  const [items, setItems] = useState<RecentItem[]>([]);

  useEffect(() => {
    if (!enabled) return;
    if (families.length === 0) {
      setItems([]);
      return;
    }

    let cancelled = false;

    async function load() {
      const results = await Promise.allSettled(
        families.map((family) => activityApi.list(family.id, RECENT_LIMIT)),
      );
      if (cancelled) return;

      const merged = results
        .filter((result) => result.status === "fulfilled")
        .flatMap((result) => result.value)
        .map(toRecentItem)
        .filter((item): item is RecentItem => item !== null)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, RECENT_LIMIT);

      setItems(merged);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [enabled, families]);

  return items;
}
