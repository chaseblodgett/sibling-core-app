import { useEffect } from "react";
import { useNotify } from "../../context/NotificationContext";
import { useQuickAdd } from "../../context/QuickAddContext";
import { emitResourceCreated } from "../../context/resourceEvents";
import { useFamilyRoster } from "../../hooks/useFamilyRoster";
import { CreateDocumentDialog } from "./CreateDocumentDialog";
import { CreateExpenseDialog } from "./CreateExpenseDialog";
import { CreateParentDialog } from "./CreateParentDialog";
import { CreateTaskDialog } from "./CreateTaskDialog";
import type { ResourceKind } from "./types";

// Each page's own "+ Add" button is guarded by writableFamilies.length > 0
// and simply doesn't render otherwise (see TasksPage/ExpensesPage/
// DocumentsPage/ParentsPage). The global triggers that land here — the
// sidebar's "+ New" menu, the mobile FAB menu, the command palette's "New
// X" actions, and the `n` shortcut — have no page to hide behind, so when
// there's no writable family they get this message instead of a dialog
// whose Save button would silently no-op.
const NO_FAMILY_MESSAGE: Record<ResourceKind, string> = {
  task: "Create or join a family first, then you can add a task.",
  expense: "Create or join a family first, then you can log an expense.",
  document: "Create or join a family first, then you can upload a document.",
  parent: "Create or join a family first, then you can add a parent.",
};

// Single mount point for every create dialog in the app, rendered once from
// Layout.tsx. Reads QuickAddContext for which resource (if any) is being
// created and renders just that dialog. All four resource kinds (task,
// expense, document, parent) are wired as of Phase 3b Task 5.
export function CreateDialogs() {
  const { active, closeCreate } = useQuickAdd();
  const { writableFamilies, parentsByFamily, membersByFamily, loading } = useFamilyRoster();
  const notify = useNotify();

  // True only once the roster has actually finished loading and come back
  // with no writable family — never during the brief window right after a
  // trigger fires but before useFamilyRoster's first load resolves, so a
  // fast click can't get a false "no family" toast moments before the real
  // family list shows up.
  const blockedForNoFamily = active !== null && !loading && writableFamilies.length === 0;

  useEffect(() => {
    if (!blockedForNoFamily || !active) return;
    notify(NO_FAMILY_MESSAGE[active.kind], "error");
    closeCreate();
  }, [blockedForNoFamily, active, notify, closeCreate]);

  // Nothing to render yet: either there's no request, the roster is still
  // loading (simplest correct behavior for that race — the dialog just
  // doesn't open yet rather than opening onto a stale/empty family list),
  // or the effect above is about to close this request.
  if (!active || loading || blockedForNoFamily) return null;

  return (
    <>
      {active.kind === "task" && (
        <CreateTaskDialog
          open
          defaultFamilyId={active.options.familyId}
          defaultParentId={active.options.parentId}
          writableFamilies={writableFamilies}
          parentsByFamily={parentsByFamily}
          membersByFamily={membersByFamily}
          onClose={closeCreate}
          onCreated={() => {
            emitResourceCreated("task");
            closeCreate();
          }}
        />
      )}
      {active.kind === "expense" && (
        <CreateExpenseDialog
          open
          defaultFamilyId={active.options.familyId}
          defaultParentId={active.options.parentId}
          writableFamilies={writableFamilies}
          parentsByFamily={parentsByFamily}
          membersByFamily={membersByFamily}
          onClose={closeCreate}
          onCreated={() => {
            emitResourceCreated("expense");
            closeCreate();
          }}
        />
      )}
      {active.kind === "document" && (
        <CreateDocumentDialog
          open
          defaultFamilyId={active.options.familyId}
          defaultParentId={active.options.parentId}
          writableFamilies={writableFamilies}
          parentsByFamily={parentsByFamily}
          onClose={closeCreate}
          onCreated={() => {
            emitResourceCreated("document");
            closeCreate();
          }}
        />
      )}
      {active.kind === "parent" && (
        <CreateParentDialog
          open
          defaultFamilyId={active.options.familyId}
          writableFamilies={writableFamilies}
          onClose={closeCreate}
          onCreated={() => {
            emitResourceCreated("parent");
            closeCreate();
          }}
        />
      )}
    </>
  );
}
