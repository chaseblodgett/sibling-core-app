// The Marsh family's full task board (content.go's buildTasks, ~20
// entries) and the notes attached to a few of them (buildTasks' `Note`
// field, which apply.go turns into a TaskNote authored by the task's
// assignee). Every title, description, due-date offset and recurrence
// rule below matches buildTasks character for character.
import type { MarshSibling } from "./marshShared";
import { dueDateOffset, marshFamilyCreatedAt, MARSH_FAMILY_ID, siblingDaniel, siblingKevin, siblingSarah } from "./marshShared";
import type { RecurrenceRule, Task, TaskNote, TaskStatus } from "../../types";

interface TaskRow {
  /** Used for both the task id (`marsh-task-<slug>`) and, where present, the note id. */
  slug: string;
  title: string;
  description: string;
  /** Days from "now" — content.go's `days(now, n)`. */
  dueDays: number;
  status: TaskStatus;
  /** `null` for content.go's one unassigned task. */
  assignee: MarshSibling | null;
  recurrence: RecurrenceRule;
  /** content.go's `Note`; omitted where content.go has none. */
  note?: string;
}

// content.go's buildTasks, top to bottom. A table instead of 20 object
// literals: every row maps the same way, and this keeps the diff between
// this file and content.go easy to eyeball.
const TASK_ROWS: TaskRow[] = [
  {
    slug: "refill-metformin",
    title: "Refill metformin",
    description: "Monthly refill — call it in before the 90-day supply from the hip-replacement hospital stay runs out.",
    dueDays: -3,
    status: "todo",
    assignee: siblingDaniel,
    recurrence: "monthly",
  },
  {
    slug: "pickup-prescription",
    title: "Pick up prescription before pharmacy closes at 6",
    description: "Grace's refilled metformin is ready at the pharmacy on 5th — they close at 6.",
    dueDays: -8,
    status: "done",
    assignee: siblingDaniel,
    recurrence: "none",
    note: "Picked up, no issues.",
  },
  {
    slug: "endocrinologist-followup",
    title: "Grace's endocrinologist follow-up",
    description: "Follow-up with Dr. Okonkwo-Reyes, Tuesday Jan 6 at 10:15am, to review the new diabetes diagnosis.",
    dueDays: 9,
    status: "todo",
    assignee: siblingDaniel,
    recurrence: "none",
  },
  {
    slug: "insurance-hip-claim",
    title: "Call insurance about the hip surgery claim",
    description:
      "Blue Shield is disputing the hip-replacement facility fee — need the itemized bill from Riverside Ortho before they'll reprocess it.",
    dueDays: -5,
    status: "in_progress",
    assignee: siblingSarah,
    recurrence: "none",
    note: "On hold with them for 40 minutes yesterday, got disconnected.",
  },
  {
    slug: "install-grab-bars",
    title: "Install grab bars in the bathroom",
    description: "Install grab bars by the tub and toilet before Grace comes home from the rehab facility.",
    dueDays: -14,
    status: "done",
    assignee: siblingDaniel,
    recurrence: "none",
    note: "Done — used the contractor Sarah found, receipt logged.",
  },
  {
    slug: "pt-appointment",
    title: "PT appointment — Tuesday 2pm",
    description: "Physical therapy at Bright Path Rehab, Tuesday 2pm, focus on hip mobility.",
    dueDays: 2,
    status: "todo",
    assignee: siblingDaniel,
    recurrence: "weekly",
  },
  {
    slug: "order-diabetic-shoes",
    title: "Order diabetic-safe shoes",
    description:
      "Order the wide-toe-box shoes Dr. Patel recommended so Grace's feet don't blister while she's still testing her blood sugar daily.",
    dueDays: -2,
    status: "done",
    assignee: siblingSarah,
    recurrence: "none",
  },
  {
    slug: "confirm-aide-schedule",
    title: "Confirm home health aide schedule for next week",
    description: "Call Comfort Keepers to confirm the aide's hours for next week — Grace's regular aide is out Wednesday.",
    dueDays: 3,
    status: "todo",
    assignee: siblingKevin,
    recurrence: "none",
  },
  {
    slug: "drop-off-poa",
    title: "Drop off the POA paperwork at the bank",
    description: "Drop the signed power-of-attorney paperwork at Grace's bank so Daniel can act on her accounts if needed.",
    dueDays: -6,
    status: "todo",
    assignee: siblingKevin,
    recurrence: "none",
    note: "Keeps slipping my mind with work travel.",
  },
  {
    slug: "pickup-glucose-strips",
    title: "Pick up new glucose test strips",
    description: "Grace is down to her last box of glucose test strips — pick up more before the weekend.",
    dueDays: -1,
    status: "done",
    assignee: siblingDaniel,
    recurrence: "none",
  },
  {
    slug: "setup-shower-chair",
    title: "Set up the shower chair",
    description: "Set up the shower chair and non-slip mat delivered Tuesday, before Grace's first shower at home.",
    dueDays: -13,
    status: "done",
    assignee: siblingDaniel,
    recurrence: "none",
  },
  {
    slug: "rent-hospital-bed",
    title: "Rent a hospital bed for the first two weeks",
    description: "Coordinate the durable-medical-equipment rental (hospital bed) for Grace's first two weeks home from rehab.",
    dueDays: -16,
    status: "done",
    assignee: siblingSarah,
    recurrence: "none",
    note: "Paid the deposit, logged as an expense.",
  },
  {
    slug: "clear-throw-rugs",
    title: "Clear the throw rugs from the hallway",
    description: "Remove the loose throw rugs in the hallway and bedroom — a fall risk now that Grace is using a walker.",
    dueDays: -18,
    status: "done",
    assignee: siblingDaniel,
    recurrence: "none",
  },
  {
    slug: "schedule-xray",
    title: "Schedule the six-week hip follow-up X-ray",
    description: "Schedule the six-week post-op hip X-ray with Riverside Ortho.",
    dueDays: 12,
    status: "todo",
    assignee: siblingDaniel,
    recurrence: "none",
  },
  {
    slug: "pay-aide-invoice",
    title: "Pay the home health aide invoice",
    description: "Comfort Keepers invoice for last week's aide hours is due — pay from the shared account.",
    dueDays: -4,
    status: "todo",
    assignee: siblingKevin,
    recurrence: "none",
  },
  {
    slug: "check-in-daily",
    title: "Check in on Grace daily this week",
    description: "Call or visit daily while she's still getting used to the walker.",
    dueDays: 1,
    status: "in_progress",
    assignee: siblingDaniel,
    recurrence: "daily",
    note: "Called this morning, she's in good spirits.",
  },
  {
    slug: "update-calendar",
    title: "Update the family calendar with PT and doctor appointments",
    description: "Add this month's appointments to the shared calendar so everyone can see what's coming up.",
    dueDays: 5,
    status: "todo",
    assignee: siblingSarah,
    recurrence: "none",
  },
  {
    slug: "grocery-delivery",
    title: "Research in-home grocery delivery",
    description: "Set up a standing grocery delivery order so Grace doesn't have to climb into the car yet.",
    dueDays: 7,
    status: "todo",
    assignee: null,
    recurrence: "none",
  },
  {
    slug: "file-fmla",
    title: "File the FMLA paperwork with Kevin's employer",
    description: "Kevin needs to file his intermittent FMLA paperwork if he's going to cover more aide gaps.",
    dueDays: 14,
    status: "todo",
    assignee: siblingKevin,
    recurrence: "none",
  },
  {
    slug: "replace-bathmat",
    title: "Replace the bathmat with a non-slip one",
    description: "The old bathmat slides on the tile — replace it with a suction-grip one before Grace starts showering unassisted.",
    dueDays: -20,
    status: "done",
    assignee: siblingDaniel,
    recurrence: "none",
  },
];

/** All 20 of content.go's buildTasks entries, in its order. */
export function buildMarshTasks(now: Date): Task[] {
  const createdAt = marshFamilyCreatedAt(now);
  return TASK_ROWS.map((row) => ({
    id: `marsh-task-${row.slug}`,
    family_id: MARSH_FAMILY_ID,
    title: row.title,
    description: row.description,
    status: row.status,
    assignee_id: row.assignee?.id,
    // apply.go: the actor is the assignee when there is one, else Daniel
    // (the plan's owner) — mirrored here for `created_by`.
    created_by: (row.assignee ?? siblingDaniel).id,
    due_date: dueDateOffset(now, row.dueDays),
    recurrence_rule: row.recurrence,
    created_at: createdAt,
    updated_at: createdAt,
  }));
}

/** A TaskNote for every buildTasks entry with a non-empty `Note`, authored by that task's assignee (apply.go's `applyTasks`). Pass the same `tasks` this file's `buildMarshTasks` returned, so ids and due dates line up. */
export function buildMarshTaskNotes(tasks: Task[]): TaskNote[] {
  return TASK_ROWS.filter((row): row is TaskRow & { note: string } => row.note !== undefined).map((row) => {
    const task = tasks.find((t) => t.id === `marsh-task-${row.slug}`)!;
    const author = row.assignee ?? siblingDaniel;
    return {
      id: `marsh-note-${row.slug}`,
      task_id: task.id,
      author_id: author.id,
      author_name: author.fullName,
      body: row.note,
      // content.go has no separate note timestamp; the task's own due date
      // is the closest stand-in and isn't displayed anywhere that would
      // need to match a real value.
      created_at: task.due_date!,
    };
  });
}
