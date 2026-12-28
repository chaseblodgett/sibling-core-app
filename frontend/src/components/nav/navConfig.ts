import type SvgIcon from "@mui/material/SvgIcon";
import {
  CalendarIcon,
  DashboardIcon,
  DocumentIcon,
  ExpenseIcon,
  FamilyIcon,
  ParentIcon,
  SettingsIcon,
  TaskIcon,
} from "../../theme/icons";

export interface NavItem {
  label: string;
  to: string;
  icon: typeof SvgIcon;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

// Each destination declared once; navSections/mobileTabs/moreItems all
// reference these rather than re-declaring the same {label, to, icon}.
const dashboard: NavItem = { label: "Dashboard", to: "/app", icon: DashboardIcon };
const calendar: NavItem = { label: "Calendar", to: "/calendar", icon: CalendarIcon };
const parents: NavItem = { label: "Parents", to: "/parents", icon: ParentIcon };
const tasks: NavItem = { label: "Tasks", to: "/tasks", icon: TaskIcon };
const expenses: NavItem = { label: "Expenses", to: "/expenses", icon: ExpenseIcon };
const documents: NavItem = { label: "Documents", to: "/documents", icon: DocumentIcon };
const family: NavItem = { label: "Family", to: "/family", icon: FamilyIcon };
const settings: NavItem = { label: "Settings", to: "/settings", icon: SettingsIcon };

// The desktop sidebar's grouping, in order.
export const navSections: NavSection[] = [
  { label: "Overview", items: [dashboard, calendar] },
  { label: "Care", items: [parents, tasks, expenses, documents] },
  { label: "Family", items: [family, settings] },
];

// All nav destinations flattened, for the per-page browser-tab-title
// lookup (DESIGN.md "Per-page browser tab titles") — one list still
// drives both the nav and the title.
export const allNavItems: NavItem[] = navSections.flatMap((section) => section.items);

// Mobile bottom tab bar: the 4 screens a sibling actually opens day to
// day — what needs me now (Dashboard), today's actions (Tasks), upcoming
// appointments (Calendar), money owed/owing (Expenses). Parents,
// Documents, Family and Settings are reference/admin screens visited far
// less often, so they live in the More sheet instead.
export const mobileTabs: NavItem[] = [dashboard, tasks, calendar, expenses];

export const moreItems: NavItem[] = [parents, documents, family, settings];
