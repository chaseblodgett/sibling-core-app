// The Marsh family's full activity feed (content.go's buildActivity, ~20
// entries). Every actor, verb, subject label and day offset below
// matches buildActivity character for character — including labeling a
// document upload by its file name, not its title; marshFixture.ts's
// hero preview deviates from that on purpose (see its own comment).
import { offsetDays, MARSH_FAMILY_ID, siblingDaniel, siblingKevin, siblingSarah } from "./marshShared";
import type { MarshSibling } from "./marshShared";
import type { ActivityEntry, ActivityVerb } from "../../types";

interface ActivityRow {
  slug: string;
  actor: MarshSibling;
  verb: ActivityVerb;
  subjectType: string;
  subjectLabel: string;
  /** Days from "now" — content.go's `days(now, n)`. */
  days: number;
}

// content.go's buildActivity, top to bottom.
const ACTIVITY_ROWS: ActivityRow[] = [
  { slug: "replace-bathmat", actor: siblingDaniel, verb: "task.completed", subjectType: "task", subjectLabel: "Replace the bathmat with a non-slip one", days: -20 },
  { slug: "clear-throw-rugs", actor: siblingDaniel, verb: "task.completed", subjectType: "task", subjectLabel: "Clear the throw rugs from the hallway", days: -18 },
  { slug: "rent-hospital-bed", actor: siblingSarah, verb: "task.completed", subjectType: "task", subjectLabel: "Rent a hospital bed for the first two weeks", days: -16 },
  { slug: "setup-shower-chair", actor: siblingDaniel, verb: "task.completed", subjectType: "task", subjectLabel: "Set up the shower chair", days: -13 },
  { slug: "endocrinologist-copay", actor: siblingSarah, verb: "expense.created", subjectType: "expense", subjectLabel: "Copay — Grace's endocrinologist visit ($45.00)", days: -19 },
  { slug: "insurance-card-upload", actor: siblingSarah, verb: "document.uploaded", subjectType: "document", subjectLabel: "insurance-card-sample.pdf", days: -19 },
  { slug: "grab-bar-installation", actor: siblingSarah, verb: "expense.created", subjectType: "expense", subjectLabel: "Grab bar installation — bathroom ($240.00)", days: -17 },
  { slug: "install-grab-bars", actor: siblingDaniel, verb: "task.completed", subjectType: "task", subjectLabel: "Install grab bars in the bathroom", days: -14 },
  { slug: "dme-rental", actor: siblingSarah, verb: "expense.created", subjectType: "expense", subjectLabel: "Durable medical equipment rental — hospital bed, first two weeks ($185.00)", days: -16 },
  { slug: "discharge-summary-upload", actor: siblingDaniel, verb: "document.uploaded", subjectType: "document", subjectLabel: "discharge-summary-sample.pdf", days: -16 },
  { slug: "home-safety-upload", actor: siblingDaniel, verb: "document.uploaded", subjectType: "document", subjectLabel: "home-safety-assessment-sample.pdf", days: -13 },
  { slug: "groceries-staples", actor: siblingDaniel, verb: "expense.created", subjectType: "expense", subjectLabel: "Groceries — Grace's diabetic-friendly staples ($87.40)", days: -15 },
  { slug: "medication-list-upload", actor: siblingDaniel, verb: "document.uploaded", subjectType: "document", subjectLabel: "medication-list-sample.pdf", days: -11 },
  { slug: "pharmacy-teststrips", actor: siblingDaniel, verb: "expense.created", subjectType: "expense", subjectLabel: "Pharmacy — glucose test strips and lancets ($38.00)", days: -12 },
  { slug: "emergency-contacts-upload", actor: siblingDaniel, verb: "document.uploaded", subjectType: "document", subjectLabel: "emergency-contacts-sample.pdf", days: -10 },
  { slug: "pickup-prescription", actor: siblingDaniel, verb: "task.completed", subjectType: "task", subjectLabel: "Pick up prescription before pharmacy closes at 6", days: -8 },
  { slug: "diabetic-shoes-expense", actor: siblingSarah, verb: "expense.created", subjectType: "expense", subjectLabel: "Diabetic-safe shoes ($58.00)", days: -8 },
  { slug: "groceries-weekly-run", actor: siblingKevin, verb: "expense.created", subjectType: "expense", subjectLabel: "Groceries — weekly run ($62.30)", days: -9 },
  { slug: "drop-off-poa", actor: siblingKevin, verb: "task.created", subjectType: "task", subjectLabel: "Drop off the POA paperwork at the bank", days: -6 },
  { slug: "poa-upload", actor: siblingSarah, verb: "document.uploaded", subjectType: "document", subjectLabel: "power-of-attorney-sample.pdf", days: -7 },
  { slug: "diabetic-shoes", actor: siblingSarah, verb: "task.completed", subjectType: "task", subjectLabel: "Order diabetic-safe shoes", days: -2 },
  { slug: "glucose-strips", actor: siblingDaniel, verb: "task.completed", subjectType: "task", subjectLabel: "Pick up new glucose test strips", days: -1 },
];

/** All of content.go's buildActivity entries, newest first (ties broken by buildActivity's own order, oldest-written-first within a day). */
export function buildMarshActivity(now: Date): ActivityEntry[] {
  return ACTIVITY_ROWS.map((row) => ({
    id: `marsh-activity-${row.slug}`,
    family_id: MARSH_FAMILY_ID,
    actor_id: row.actor.id,
    actor_name: row.actor.fullName,
    verb: row.verb,
    subject_type: row.subjectType,
    subject_label: row.subjectLabel,
    created_at: offsetDays(now, row.days),
  }))
    // Array.prototype.sort is a stable sort (ES2019+), so entries on the
    // same day keep buildActivity's own relative order above.
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}
