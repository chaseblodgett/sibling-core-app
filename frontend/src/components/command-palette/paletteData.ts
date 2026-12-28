import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import type SvgIcon from "@mui/material/SvgIcon";
import { DocumentIcon, ExpenseIcon, ParentIcon, TaskIcon } from "../../theme/icons";
import type { QuickAddOptions, ResourceKind } from "../create/types";
import { allNavItems } from "../nav/navConfig";

/**
 * Everything an action needs to actually do something, handed in by
 * CommandPalette.tsx — which is where `useNavigate`/`useQuickAdd`/
 * `useThemeMode` live. Keeping it a parameter rather than calling those
 * hooks here is what lets this file stay pure data: no React, no imports
 * from the router or any context, so the palette's catalogue can be read
 * (and changed) without reasoning about the component that renders it.
 */
export interface PaletteActionContext {
  navigate: (to: string) => void;
  openCreate: (kind: ResourceKind, options?: QuickAddOptions) => void;
  toggleMode: () => void;
}

export interface PalettePage {
  /** Stable row key; also how the empty state's chips find a page again. */
  key: string;
  label: string;
  to: string;
  icon: typeof SvgIcon;
}

export interface PaletteAction {
  /** Stable row key; also how the empty state's chips find an action again. */
  key: string;
  label: string;
  icon: typeof SvgIcon;
  run: (context: PaletteActionContext) => void;
}

/**
 * The "Pages" group — every nav destination, straight from navConfig so a
 * new screen shows up in the palette the moment it's added to the sidebar,
 * rather than needing a second list kept in sync by hand.
 */
export const palettePages: PalettePage[] = allNavItems.map((item) => ({
  key: `page:${item.to}`,
  label: item.label,
  to: item.to,
  icon: item.icon,
}));

/**
 * The "Actions" group — things the palette does rather than navigates to.
 * The four creates reuse the same `openCreate` quick-add path as the
 * sidebar's "+ New" menu; "Settle up" and "Invite sibling" are shortcuts
 * to the screens where those jobs actually happen.
 */
export const paletteActions: PaletteAction[] = [
  { key: "action:new-task", label: "New task", icon: TaskIcon, run: (ctx) => ctx.openCreate("task", {}) },
  { key: "action:new-expense", label: "New expense", icon: ExpenseIcon, run: (ctx) => ctx.openCreate("expense", {}) },
  { key: "action:new-document", label: "New document", icon: DocumentIcon, run: (ctx) => ctx.openCreate("document", {}) },
  { key: "action:new-parent", label: "New parent", icon: ParentIcon, run: (ctx) => ctx.openCreate("parent", {}) },
  { key: "action:settle-up", label: "Settle up", icon: ExpenseIcon, run: (ctx) => ctx.navigate("/expenses") },
  { key: "action:invite-sibling", label: "Invite sibling", icon: PersonAddAltOutlinedIcon, run: (ctx) => ctx.navigate("/family") },
  { key: "action:toggle-theme", label: "Toggle theme", icon: DarkModeOutlinedIcon, run: (ctx) => ctx.toggleMode() },
];
