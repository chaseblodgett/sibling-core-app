import { useEffect, useState } from "react";
import { familyApi } from "../api/family";
import { parentsApi } from "../api/parents";
import { useAuth } from "../context/AuthContext";
import { useFamilies } from "../context/FamilyContext";
import type { Family, Member, Parent } from "../types";

interface FamilyRoster {
  writableFamilies: Family[];
  parentsByFamily: Map<string, Parent[]>;
  membersByFamily: Map<string, Member[]>;
  loading: boolean;
}

/**
 * Cross-family parent/member roster for create dialogs that can be opened
 * from anywhere (including pages with no page-local family/parent/member
 * data of their own, e.g. a quick-add triggered from the dashboard).
 *
 * Fans out across every family the user belongs to with Promise.allSettled
 * — the same tolerate-partial-failure shape as hooks/useOverdueTaskCount.ts
 * — so one family's requests failing (a transient 5xx, a revoked
 * membership) doesn't blank out the roster contributed by every other
 * family that succeeded.
 */
export function useFamilyRoster(): FamilyRoster {
  const { user } = useAuth();
  const { families } = useFamilies();
  const [parentsByFamily, setParentsByFamily] = useState<Map<string, Parent[]>>(new Map());
  const [membersByFamily, setMembersByFamily] = useState<Map<string, Member[]>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (families.length === 0) {
      setParentsByFamily(new Map());
      setMembersByFamily(new Map());
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    async function load() {
      const results = await Promise.allSettled(
        families.map(async (family) => ({
          familyId: family.id,
          parents: await parentsApi.list(family.id),
          members: await familyApi.listMembers(family.id),
        })),
      );
      if (cancelled) return;

      const nextParentsByFamily = new Map<string, Parent[]>();
      const nextMembersByFamily = new Map<string, Member[]>();
      for (const result of results) {
        if (result.status !== "fulfilled") continue;
        nextParentsByFamily.set(result.value.familyId, result.value.parents);
        nextMembersByFamily.set(result.value.familyId, result.value.members);
      }
      setParentsByFamily(nextParentsByFamily);
      setMembersByFamily(nextMembersByFamily);
      setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [families]);

  // Same isViewerOf/writableFamilies logic as TasksPage: a family is
  // writable unless the current user's membership role in it is "viewer".
  // A family whose member fetch failed (so it's absent from
  // membersByFamily) has no known viewer role and so is treated as
  // writable by default, matching the page-level behavior this replicates.
  function isViewerOf(familyId: string) {
    return (membersByFamily.get(familyId) ?? []).some((m) => m.user_id === user?.id && m.role === "viewer");
  }

  const writableFamilies = families.filter((f) => !isViewerOf(f.id));

  return { writableFamilies, parentsByFamily, membersByFamily, loading };
}
