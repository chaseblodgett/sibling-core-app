// The marketing hero's product-preview vignette: its own slice of the
// Marsh-family fixtures (frontend/src/components/marketing/marsh*.ts),
// which mirror content.go's buildTasks/buildExpenses/buildDocuments/
// buildActivity directly — see each of those files for the
// character-for-character correspondence.
//
// One deliberate difference: buildActivity labels the insurance-card
// upload by its file name ("insurance-card-sample.pdf"). This fixture
// uses the document's title instead ("Blue Shield Insurance Card —
// SAMPLE", from buildDocuments) — a visitor who has never opened the
// vault would read a file name as an odd, technical thing to show off.
import type { ActivityEntry, Family, Task } from "../../types";
import { buildMarshActivity } from "./marshActivity";
import type { ExpenseWithSplits } from "./marshExpenses";
import { buildMarshExpenses } from "./marshExpenses";
import { buildMarshFamily, marshSiblings, siblingSarah } from "./marshShared";
import type { MarshSibling } from "./marshShared";
import { buildMarshTasks } from "./marshTasks";

export interface MarshFixture {
  family: Family;
  /** Daniel, Sarah, Kevin — plan.go's sibling order. */
  siblings: MarshSibling[];
  /** Non-"done" count across all of buildTasks' ~20 entries —
   * DashboardPage's "Open tasks" rule. */
  openTaskCount: number;
  /** The three visible tasks, in display order: one per sibling. */
  tasks: Task[];
  /** The expense slot's starting contents, so it's never empty. */
  initialExpense: ExpenseWithSplits;
  /** What the expense slot slides in to, mid-loop. */
  incomingExpense: ExpenseWithSplits;
  /** The feed's two pre-existing lines, newest first. */
  earlierActivity: ActivityEntry[];
  /** The line that appears live, timestamped at `now` because it happens
   * in front of the visitor rather than in the seeded backstory. */
  newActivity: ActivityEntry;
}

// The three tasks the vignette shows, in display order — ids from
// marshTasks.ts. One each for Daniel, Sarah and Kevin, because the page's
// promise is that no one sibling carries it all. Daniel's comes first: the
// loop checks that one off.
const HERO_TASK_IDS = ["marsh-task-refill-metformin", "marsh-task-insurance-hip-claim", "marsh-task-pay-aide-invoice"];

export function buildMarshFixture(now: Date): MarshFixture {
  const family = buildMarshFamily(now);

  const allTasks = buildMarshTasks(now);
  const openTaskCount = allTasks.filter((task) => task.status !== "done").length;
  const tasks = HERO_TASK_IDS.map((id) => allTasks.find((task) => task.id === id)!);

  const allExpenses = buildMarshExpenses(now);
  const initialExpense = allExpenses.find((e) => e.expense.id === "marsh-expense-pharmacy-refill")!;
  const incomingExpense = allExpenses.find((e) => e.expense.id === "marsh-expense-endocrinologist-copay")!;

  // The two most recent of buildMarshActivity's entries — it's already
  // sorted newest first.
  const earlierActivity = buildMarshActivity(now).slice(0, 2);

  const newActivity: ActivityEntry = {
    id: "marsh-activity-insurance-card",
    family_id: family.id,
    actor_id: siblingSarah.id,
    actor_name: siblingSarah.fullName,
    verb: "document.uploaded",
    subject_type: "document",
    subject_label: "Blue Shield Insurance Card — SAMPLE",
    created_at: now.toISOString(),
  };

  return {
    family,
    siblings: marshSiblings,
    openTaskCount,
    tasks,
    initialExpense,
    incomingExpense,
    earlierActivity,
    newActivity,
  };
}
