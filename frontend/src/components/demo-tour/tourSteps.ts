/**
 * The guided tour's script: what each step points at, where it lives, and
 * what it says. Kept separate from DemoTour.tsx's spotlight/callout
 * mechanics so the copy can be read and edited on its own — it's product
 * writing, not layout math.
 *
 * `route: null` means "this step's route has to be resolved at runtime"
 * (the emergency card lives at /parents/:id/card, and the id depends on
 * which parent the demo seed created) — DemoTour resolves it from
 * useFamilyRoster and skips the step if no parent exists at all.
 *
 * Every `target` here is a `data-tour` attribute placed by Task 23; the
 * anchors themselves live in DashboardPage, TasksPage, ExpensesPage,
 * EmergencyCardPage and Sidebar.
 */
export interface TourStep {
  /** Matches a `data-tour="..."` attribute somewhere in the app. */
  target: string;
  /** Route the step's anchor lives on; null = resolved at runtime. */
  route: string | null;
  title: string;
  body: string;
}

export const tourSteps: TourStep[] = [
  {
    target: "priorities",
    route: "/app",
    title: "Everything at a glance",
    // Deliberately describes the quick-stats grid that actually exists —
    // open tasks, your balance, documents, parents — not a "today's
    // priorities" task list, which this dashboard doesn't have.
    body: "Open tasks, where your balance sits, how many documents and parents your family is tracking — the numbers a sibling would otherwise have to ask the group chat for.",
  },
  {
    target: "complete-task",
    route: "/tasks",
    title: "Checking something off",
    // The real control is a status dropdown (Select), not a checkbox.
    body: "Try it: the dropdown below sets a task to In progress or Done. Everyone in the family sees the change, so nobody has to send a message confirming it got handled.",
  },
  {
    target: "expense-balances",
    route: "/expenses",
    title: "Who owes what",
    body: "Log what you spent and Caretree splits it across the family, so these balances stay right without anyone sitting down to do the math.",
  },
  {
    target: "emergency-card",
    route: null,
    title: "The emergency card",
    body: "Doctor, medications, allergies, emergency contacts — one page, ready to print. It's what you'd want open at the hospital when you're not the sibling who usually handles this.",
  },
  {
    target: "command-palette",
    route: "/app",
    title: "Jump to anything",
    // Describes what the palette actually holds: pages, the create/settle
    // actions, and a short "Recent" list built from the latest activity
    // entries. It is NOT a content search — typing an older document's or
    // task's name returns "Nothing matches that" (see
    // command-palette/paletteData.ts and useRecentItems.ts). The earlier
    // "find a document from anywhere" wording sent the reader straight
    // into that empty state on their very next keystroke.
    body: "Press ⌘K (Ctrl+K on Windows) to add a task, log an expense, or jump to any page — plus whatever your family touched most recently, without digging through menus.",
  },
];

export const TOUR_STEP_COUNT = tourSteps.length;
