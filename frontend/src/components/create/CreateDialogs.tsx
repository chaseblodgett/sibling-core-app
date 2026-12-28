import { useQuickAdd } from "../../context/QuickAddContext";
import { emitResourceCreated } from "../../context/resourceEvents";
import { useFamilyRoster } from "../../hooks/useFamilyRoster";
import { CreateDocumentDialog } from "./CreateDocumentDialog";
import { CreateExpenseDialog } from "./CreateExpenseDialog";
import { CreateParentDialog } from "./CreateParentDialog";
import { CreateTaskDialog } from "./CreateTaskDialog";

// Single mount point for every create dialog in the app, rendered once from
// Layout.tsx. Reads QuickAddContext for which resource (if any) is being
// created and renders just that dialog. All four resource kinds (task,
// expense, document, parent) are wired as of Phase 3b Task 5.
export function CreateDialogs() {
  const { active, closeCreate } = useQuickAdd();
  const { writableFamilies, parentsByFamily, membersByFamily } = useFamilyRoster();

  return (
    <>
      {active?.kind === "task" && (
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
      {active?.kind === "expense" && (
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
      {active?.kind === "document" && (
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
      {active?.kind === "parent" && (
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
