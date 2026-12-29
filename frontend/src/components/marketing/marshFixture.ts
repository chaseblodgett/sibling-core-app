// Static data for the marketing hero's product-preview vignette, mirroring
// the "Marsh" demo family that backend/api/internal/demoseed seeds for the
// live /demo flow. Names, titles, amounts and day offsets come from
// content.go's buildTasks/buildExpenses/buildDocuments/buildActivity;
// sibling order comes from plan.go. Every string and cent amount below
// must match content.go character for character.
//
// One deliberate difference: buildActivity labels the insurance-card
// upload by its file name ("insurance-card-sample.pdf"). This fixture
// uses the document's title instead ("Blue Shield Insurance Card —
// SAMPLE", from buildDocuments).
import type { ActivityEntry, Expense, ExpenseSplit, Family, Task } from "../../types";

/** A demo sibling, trimmed to what the vignette needs to render an avatar. */
export interface MarshSibling {
  id: string;
  fullName: string;
}

export interface ExpenseWithSplits {
  expense: Expense;
  splits: ExpenseSplit[];
}

export interface MarshFixture {
  family: Family;
  /** Daniel, Sarah, Kevin — plan.go's sibling order. */
  siblings: MarshSibling[];
  /** Non-"done" count across all of buildTasks' ~20 entries —
   * DashboardPage's "Open tasks" rule. */
  openTaskCount: number;
  /** Daniel's three visible tasks, in display order. */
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

// For timestamps, where elapsed time is what matters. Like content.go's
// days(now, n).
function offsetDays(now: Date, n: number): string {
  const d = new Date(now);
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

// Due dates are read back as a UTC calendar day, so this stores the
// visitor's own calendar day as UTC midnight. offsetDays would be a day
// off near midnight.
function dueDateOffset(now: Date, n: number): string {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + n)).toISOString();
}

const siblingDaniel: MarshSibling = { id: "marsh-sibling-daniel", fullName: "Daniel Marsh" };
const siblingSarah: MarshSibling = { id: "marsh-sibling-sarah", fullName: "Sarah Marsh" };
const siblingKevin: MarshSibling = { id: "marsh-sibling-kevin", fullName: "Kevin Marsh" };

export function buildMarshFixture(now: Date): MarshFixture {
  const familyCreatedAt = offsetDays(now, -21);

  const family: Family = {
    id: "marsh-family",
    name: "Marsh",
    invite_code: "MARSH-DEMO",
    created_by: siblingDaniel.id,
    created_at: familyCreatedAt,
    updated_at: familyCreatedAt,
  };

  const tasks: Task[] = [
    {
      id: "marsh-task-refill-metformin",
      family_id: family.id,
      title: "Refill metformin",
      description:
        "Monthly refill — call it in before the 90-day supply from the hip-replacement hospital stay runs out.",
      status: "todo",
      assignee_id: siblingDaniel.id,
      created_by: siblingDaniel.id,
      due_date: dueDateOffset(now, -3),
      recurrence_rule: "monthly",
      created_at: familyCreatedAt,
      updated_at: familyCreatedAt,
    },
    {
      id: "marsh-task-pt-appointment",
      family_id: family.id,
      title: "PT appointment — Tuesday 2pm",
      description: "Physical therapy at Bright Path Rehab, Tuesday 2pm, focus on hip mobility.",
      status: "todo",
      assignee_id: siblingDaniel.id,
      created_by: siblingDaniel.id,
      due_date: dueDateOffset(now, 2),
      recurrence_rule: "weekly",
      created_at: familyCreatedAt,
      updated_at: familyCreatedAt,
    },
    {
      id: "marsh-task-endocrinologist-followup",
      family_id: family.id,
      title: "Grace's endocrinologist follow-up",
      description:
        "Follow-up with Dr. Okonkwo-Reyes, Tuesday Jan 6 at 10:15am, to review the new diabetes diagnosis.",
      status: "todo",
      assignee_id: siblingDaniel.id,
      created_by: siblingDaniel.id,
      due_date: dueDateOffset(now, 9),
      recurrence_rule: "none",
      created_at: familyCreatedAt,
      updated_at: familyCreatedAt,
    },
  ];

  // buildTasks has 20 entries; 10 "todo" + 2 "in_progress" = 12 not "done".
  const openTaskCount = 12;

  const pharmacyIncurredAt = offsetDays(now, -18);
  const pharmacyExpense: Expense = {
    id: "marsh-expense-pharmacy-refill",
    family_id: family.id,
    paid_by: siblingDaniel.id,
    description: "Pharmacy — metformin and lisinopril refill",
    amount_cents: 6200,
    currency: "USD",
    category: "Pharmacy",
    incurred_at: pharmacyIncurredAt,
    created_at: pharmacyIncurredAt,
    updated_at: pharmacyIncurredAt,
  };
  const pharmacySplits: ExpenseSplit[] = [
    { id: "marsh-split-pharmacy-daniel", expense_id: pharmacyExpense.id, member_id: siblingDaniel.id, share_cents: 2066, settled: true },
    { id: "marsh-split-pharmacy-sarah", expense_id: pharmacyExpense.id, member_id: siblingSarah.id, share_cents: 2067, settled: true },
    { id: "marsh-split-pharmacy-kevin", expense_id: pharmacyExpense.id, member_id: siblingKevin.id, share_cents: 2067, settled: false },
  ];

  const copayIncurredAt = offsetDays(now, -19);
  const copayExpense: Expense = {
    id: "marsh-expense-endocrinologist-copay",
    family_id: family.id,
    paid_by: siblingSarah.id,
    description: "Copay — Grace's endocrinologist visit",
    amount_cents: 4500,
    currency: "USD",
    category: "Medical",
    incurred_at: copayIncurredAt,
    created_at: copayIncurredAt,
    updated_at: copayIncurredAt,
  };
  const copaySplits: ExpenseSplit[] = [
    { id: "marsh-split-copay-daniel", expense_id: copayExpense.id, member_id: siblingDaniel.id, share_cents: 1500, settled: true },
    { id: "marsh-split-copay-sarah", expense_id: copayExpense.id, member_id: siblingSarah.id, share_cents: 1500, settled: true },
    { id: "marsh-split-copay-kevin", expense_id: copayExpense.id, member_id: siblingKevin.id, share_cents: 1500, settled: false },
  ];

  const earlierActivity: ActivityEntry[] = [
    {
      id: "marsh-activity-glucose-strips",
      family_id: family.id,
      actor_name: siblingDaniel.fullName,
      verb: "task.completed",
      subject_type: "task",
      subject_label: "Pick up new glucose test strips",
      created_at: offsetDays(now, -1),
    },
    {
      id: "marsh-activity-diabetic-shoes",
      family_id: family.id,
      actor_name: siblingSarah.fullName,
      verb: "task.completed",
      subject_type: "task",
      subject_label: "Order diabetic-safe shoes",
      created_at: offsetDays(now, -2),
    },
  ];

  const newActivity: ActivityEntry = {
    id: "marsh-activity-insurance-card",
    family_id: family.id,
    actor_name: siblingSarah.fullName,
    verb: "document.uploaded",
    subject_type: "document",
    subject_label: "Blue Shield Insurance Card — SAMPLE",
    created_at: now.toISOString(),
  };

  return {
    family,
    siblings: [siblingDaniel, siblingSarah, siblingKevin],
    openTaskCount,
    tasks,
    initialExpense: { expense: pharmacyExpense, splits: pharmacySplits },
    incomingExpense: { expense: copayExpense, splits: copaySplits },
    earlierActivity,
    newActivity,
  };
}
