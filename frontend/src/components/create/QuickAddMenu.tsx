import { ListItemIcon, ListItemText, MenuItem } from "@mui/material";
import { DocumentIcon, ExpenseIcon, ParentIcon, TaskIcon } from "../../theme/icons";
import type { ResourceKind } from "./types";

interface QuickAddMenuProps {
  onSelect: (kind: ResourceKind) => void;
}

// One row per creatable resource, shared by Sidebar's "+ New" menu and
// MobileTabBar's FAB menu. Renders bare MenuItems (no Menu wrapper) so
// each caller can anchor/position it differently.
const QUICK_ADD_ITEMS: Array<{ kind: ResourceKind; label: string; icon: typeof TaskIcon }> = [
  { kind: "task", label: "Task", icon: TaskIcon },
  { kind: "expense", label: "Expense", icon: ExpenseIcon },
  { kind: "document", label: "Document", icon: DocumentIcon },
  { kind: "parent", label: "Parent", icon: ParentIcon },
];

export function QuickAddMenu({ onSelect }: QuickAddMenuProps) {
  return (
    <>
      {QUICK_ADD_ITEMS.map(({ kind, label, icon: Icon }) => (
        <MenuItem key={kind} onClick={() => onSelect(kind)}>
          <ListItemIcon>
            <Icon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{label}</ListItemText>
        </MenuItem>
      ))}
    </>
  );
}
