import type { ActivityEntry, ActivityVerb } from "../types";

const VERB_PHRASE: Record<ActivityVerb, (label: string) => string> = {
  "task.created": (label) => `added a task: ${label}`,
  "task.completed": (label) => `completed ${label}`,
  "expense.created": (label) => `logged an expense: ${label}`,
  "document.uploaded": (label) => `uploaded ${label}`,
  "parent.created": (label) => `added ${label} to the family`,
  "member.joined": () => "joined the family",
};

/** What the entry says after the actor's name. The digest email words it the same way. */
export function describeActivity(entry: ActivityEntry): string {
  const phrase = VERB_PHRASE[entry.verb];
  return phrase ? phrase(entry.subject_label) : "did something";
}
