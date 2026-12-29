// Grace Marsh, the parent the Marsh siblings are coordinating care for
// (content.go's buildParentInfo, plus the name/relation plan.go and
// apply.go set — "Grace Marsh" / "Mother", apply.go:209). Every field
// below matches buildParentInfo character for character.
import { marshFamilyCreatedAt, MARSH_FAMILY_ID, siblingDaniel } from "./marshShared";
import type { Parent } from "../../types";

export function buildMarshParent(now: Date): Parent {
  const createdAt = marshFamilyCreatedAt(now);
  return {
    id: "marsh-parent-grace",
    family_id: MARSH_FAMILY_ID,
    name: "Grace Marsh",
    relation: "Mother",
    doctor_name: "Dr. Amara Okonkwo-Reyes",
    doctor_phone: "(614) 555-0148",
    allergies: "Penicillin",
    medications: "Metformin 500mg twice daily, Lisinopril 10mg each morning",
    insurance_provider: "Blue Shield Medicare Advantage PPO",
    insurance_member_id: "BS-88214-M",
    emergency_contact_name: "Daniel Marsh",
    emergency_contact_phone: "(614) 555-0112",
    created_by: siblingDaniel.id,
    created_at: createdAt,
    updated_at: createdAt,
  };
}
