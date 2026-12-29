// The Marsh family's 6 placeholder documents (content.go's
// buildDocuments). File names, titles and body lines below match
// buildDocuments character for character; the uploader and upload-day
// offset for each come from buildActivity's matching `document.uploaded`
// entry (content.go's own cross-reference between the two).
import type { MarshSibling } from "./marshShared";
import { offsetDays, MARSH_FAMILY_ID, siblingDaniel, siblingSarah } from "./marshShared";
import type { Document } from "../../types";

/** A buildDocuments entry, plus the placeholder PDF's own title and body text (not on the real `Document` model — they drive the rendered PDF, not the vault list). */
export interface MarshDocument extends Document {
  title: string;
  bodyLines: string[];
}

interface DocumentRow {
  slug: string;
  fileName: string;
  category: string;
  title: string;
  bodyLines: string[];
  uploadedBy: MarshSibling;
  /** Days from "now" — buildActivity's matching document.uploaded entry. */
  uploadedDays: number;
}

// content.go's buildDocuments, top to bottom.
const DOCUMENT_ROWS: DocumentRow[] = [
  {
    slug: "insurance-card",
    fileName: "insurance-card-sample.pdf",
    category: "Insurance",
    title: "Blue Shield Insurance Card — SAMPLE",
    bodyLines: [
      "SAMPLE DOCUMENT — not a real insurance card",
      "Member: Grace Marsh",
      "Member ID: BS-SAMPLE-88214",
      "Group: 4471-SAMPLE",
      "Plan: Medicare Advantage PPO (SAMPLE)",
    ],
    uploadedBy: siblingSarah,
    uploadedDays: -19,
  },
  {
    slug: "medication-list",
    fileName: "medication-list-sample.pdf",
    category: "Medical",
    title: "Current Medication List — SAMPLE",
    bodyLines: [
      "SAMPLE DOCUMENT — for demonstration purposes only",
      "Grace Marsh",
      "Metformin 500mg — twice daily with food",
      "Lisinopril 10mg — each morning",
      "Acetaminophen as needed for hip pain (SAMPLE)",
    ],
    uploadedBy: siblingDaniel,
    uploadedDays: -11,
  },
  {
    slug: "discharge-summary",
    fileName: "discharge-summary-sample.pdf",
    category: "Medical",
    title: "Hip Replacement Discharge Summary — SAMPLE",
    bodyLines: [
      "SAMPLE DOCUMENT — Riverside Orthopedic Hospital",
      "Patient: Grace Marsh",
      "Procedure: Right total hip arthroplasty",
      "Discharged to home with outpatient physical therapy",
      "Six-week follow-up scheduled (SAMPLE)",
    ],
    uploadedBy: siblingDaniel,
    uploadedDays: -16,
  },
  {
    slug: "power-of-attorney",
    fileName: "power-of-attorney-sample.pdf",
    category: "Legal",
    title: "Durable Power of Attorney — SAMPLE",
    bodyLines: [
      "SAMPLE DOCUMENT — not a legally binding record",
      "Principal: Grace Marsh",
      "Agent: Daniel Marsh",
      "Effective upon execution",
      "Notarized copy on file (SAMPLE)",
    ],
    uploadedBy: siblingSarah,
    uploadedDays: -7,
  },
  {
    slug: "emergency-contacts",
    fileName: "emergency-contacts-sample.pdf",
    category: "Medical",
    title: "Emergency Contact Sheet — SAMPLE",
    bodyLines: [
      "SAMPLE DOCUMENT",
      "Primary contact: Daniel Marsh (local)",
      "Secondary contact: Sarah Marsh",
      "Physician: Dr. Amara Okonkwo-Reyes",
      "Known allergy: Penicillin (SAMPLE)",
    ],
    uploadedBy: siblingDaniel,
    uploadedDays: -10,
  },
  {
    slug: "home-safety-assessment",
    fileName: "home-safety-assessment-sample.pdf",
    category: "Home",
    title: "Home Safety Assessment — SAMPLE",
    bodyLines: [
      "SAMPLE DOCUMENT — Comfort Keepers home visit",
      "Grab bars installed in the bathroom",
      "Throw rugs removed from the hallway",
      "Non-slip bathmat in place",
      "Walker-width clearance confirmed (SAMPLE)",
    ],
    uploadedBy: siblingDaniel,
    uploadedDays: -13,
  },
];

/** All 6 of content.go's buildDocuments entries, in its order. */
export function buildMarshDocuments(now: Date): MarshDocument[] {
  return DOCUMENT_ROWS.map((row) => {
    const uploadedAt = offsetDays(now, row.uploadedDays);
    return {
      id: `marsh-document-${row.slug}`,
      family_id: MARSH_FAMILY_ID,
      uploaded_by: row.uploadedBy.id,
      file_name: row.fileName,
      content_type: "application/pdf",
      // Never shown: the vault lists category/name/date, not a byte count.
      // The real value is the rendered placeholder PDF's actual length
      // (apply.go), which doesn't exist here, so this stays 0 rather than
      // inventing a number that would be wrong if anyone did display it.
      size_bytes: 0,
      category: row.category,
      created_at: uploadedAt,
      title: row.title,
      bodyLines: row.bodyLines,
    };
  });
}
