// The marketing page's Marsh-family fixtures
// (frontend/src/components/marketing/marsh*.ts — marshTasks.ts,
// marshExpenses.ts, marshDocuments.ts, marshActivity.ts, marshParent.ts,
// and the hero's own marshFixture.ts) mirror this file's names, titles
// and amounts — keep them in sync.

package demoseed

import "time"

// buildParentInfo returns Grace Marsh's key-info card: what a sibling
// needs to be useful in an emergency, not a structured medical record.
func buildParentInfo() ParentKeyInfo {
	return ParentKeyInfo{
		DoctorName:            "Dr. Amara Okonkwo-Reyes",
		DoctorPhone:           "(614) 555-0148",
		Allergies:             "Penicillin",
		Medications:           "Metformin 500mg twice daily, Lisinopril 10mg each morning",
		InsuranceProvider:     "Blue Shield Medicare Advantage PPO",
		InsuranceMemberID:     "BS-88214-M",
		EmergencyContactName:  "Daniel Marsh",
		EmergencyContactPhone: "(614) 555-0112",
	}
}

// buildTasks returns the ~20 tasks on the Marsh family's board, spanning
// now-21d to now+14d. Daniel (local) carries the most; Sarah handles the
// money-adjacent and scheduling tasks; Kevin's tasks include the overdue,
// undone ones that make the contribution leaderboard interesting.
func buildTasks(now time.Time) []TaskPlan {
	return []TaskPlan{
		{
			Title:                "Refill metformin",
			Description:          "Monthly refill — call it in before the 90-day supply from the hip-replacement hospital stay runs out.",
			DueDate:              days(now, -3),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "monthly",
		},
		{
			Title:                "Pick up prescription before pharmacy closes at 6",
			Description:          "Grace's refilled metformin is ready at the pharmacy on 5th — they close at 6.",
			DueDate:              days(now, -8),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
			Note:                 "Picked up, no issues.",
		},
		{
			Title:                "Grace's endocrinologist follow-up",
			Description:          "Follow-up with Dr. Okonkwo-Reyes, Tuesday Jan 6 at 10:15am, to review the new diabetes diagnosis.",
			DueDate:              days(now, 9),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Call insurance about the hip surgery claim",
			Description:          "Blue Shield is disputing the hip-replacement facility fee — need the itemized bill from Riverside Ortho before they'll reprocess it.",
			DueDate:              days(now, -5),
			Status:               "in_progress",
			AssigneeSiblingIndex: intPtr(siblingSarah),
			RecurrenceRule:       "none",
			Note:                 "On hold with them for 40 minutes yesterday, got disconnected.",
		},
		{
			Title:                "Install grab bars in the bathroom",
			Description:          "Install grab bars by the tub and toilet before Grace comes home from the rehab facility.",
			DueDate:              days(now, -14),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
			Note:                 "Done — used the contractor Sarah found, receipt logged.",
		},
		{
			Title:                "PT appointment — Tuesday 2pm",
			Description:          "Physical therapy at Bright Path Rehab, Tuesday 2pm, focus on hip mobility.",
			DueDate:              days(now, 2),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "weekly",
		},
		{
			Title:                "Order diabetic-safe shoes",
			Description:          "Order the wide-toe-box shoes Dr. Patel recommended so Grace's feet don't blister while she's still testing her blood sugar daily.",
			DueDate:              days(now, -2),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingSarah),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Confirm home health aide schedule for next week",
			Description:          "Call Comfort Keepers to confirm the aide's hours for next week — Grace's regular aide is out Wednesday.",
			DueDate:              days(now, 3),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingKevin),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Drop off the POA paperwork at the bank",
			Description:          "Drop the signed power-of-attorney paperwork at Grace's bank so Daniel can act on her accounts if needed.",
			DueDate:              days(now, -6),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingKevin),
			RecurrenceRule:       "none",
			Note:                 "Keeps slipping my mind with work travel.",
		},
		{
			Title:                "Pick up new glucose test strips",
			Description:          "Grace is down to her last box of glucose test strips — pick up more before the weekend.",
			DueDate:              days(now, -1),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Set up the shower chair",
			Description:          "Set up the shower chair and non-slip mat delivered Tuesday, before Grace's first shower at home.",
			DueDate:              days(now, -13),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Rent a hospital bed for the first two weeks",
			Description:          "Coordinate the durable-medical-equipment rental (hospital bed) for Grace's first two weeks home from rehab.",
			DueDate:              days(now, -16),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingSarah),
			RecurrenceRule:       "none",
			Note:                 "Paid the deposit, logged as an expense.",
		},
		{
			Title:                "Clear the throw rugs from the hallway",
			Description:          "Remove the loose throw rugs in the hallway and bedroom — a fall risk now that Grace is using a walker.",
			DueDate:              days(now, -18),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Schedule the six-week hip follow-up X-ray",
			Description:          "Schedule the six-week post-op hip X-ray with Riverside Ortho.",
			DueDate:              days(now, 12),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Pay the home health aide invoice",
			Description:          "Comfort Keepers invoice for last week's aide hours is due — pay from the shared account.",
			DueDate:              days(now, -4),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingKevin),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Check in on Grace daily this week",
			Description:          "Call or visit daily while she's still getting used to the walker.",
			DueDate:              days(now, 1),
			Status:               "in_progress",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "daily",
			Note:                 "Called this morning, she's in good spirits.",
		},
		{
			Title:                "Update the family calendar with PT and doctor appointments",
			Description:          "Add this month's appointments to the shared calendar so everyone can see what's coming up.",
			DueDate:              days(now, 5),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingSarah),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Research in-home grocery delivery",
			Description:          "Set up a standing grocery delivery order so Grace doesn't have to climb into the car yet.",
			DueDate:              days(now, 7),
			Status:               "todo",
			AssigneeSiblingIndex: nil,
			RecurrenceRule:       "none",
		},
		{
			Title:                "File the FMLA paperwork with Kevin's employer",
			Description:          "Kevin needs to file his intermittent FMLA paperwork if he's going to cover more aide gaps.",
			DueDate:              days(now, 14),
			Status:               "todo",
			AssigneeSiblingIndex: intPtr(siblingKevin),
			RecurrenceRule:       "none",
		},
		{
			Title:                "Replace the bathmat with a non-slip one",
			Description:          "The old bathmat slides on the tile — replace it with a suction-grip one before Grace starts showering unassisted.",
			DueDate:              days(now, -20),
			Status:               "done",
			AssigneeSiblingIndex: intPtr(siblingDaniel),
			RecurrenceRule:       "none",
		},
	}
}

// buildExpenses returns the ~12 expenses logged for Grace's care over the
// last three weeks. Sarah (remote, handles the money) has paid well above
// her even share; Daniel pays his own share back quickly; Kevin lags on
// reimbursing, leaving him with a sizable unsettled balance.
func buildExpenses(now time.Time) []ExpensePlan {
	return []ExpensePlan{
		{
			Description:        "Copay — Grace's endocrinologist visit",
			AmountCents:        4500,
			Category:           "Medical",
			IncurredAt:         days(now, -19),
			PaidBySiblingIndex: siblingSarah,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 1500, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 1500, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 1500, Settled: false},
			},
		},
		{
			Description:        "Pharmacy — metformin and lisinopril refill",
			AmountCents:        6200,
			Category:           "Pharmacy",
			IncurredAt:         days(now, -18),
			PaidBySiblingIndex: siblingDaniel,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 2066, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 2067, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 2067, Settled: false},
			},
		},
		{
			Description:        "Grab bar installation — bathroom",
			AmountCents:        24000,
			Category:           "Home",
			IncurredAt:         days(now, -17),
			PaidBySiblingIndex: siblingSarah,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 8000, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 8000, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 8000, Settled: false},
			},
		},
		{
			Description:        "Durable medical equipment rental — hospital bed, first two weeks",
			AmountCents:        18500,
			Category:           "Medical",
			IncurredAt:         days(now, -16),
			PaidBySiblingIndex: siblingSarah,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 6167, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 6166, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 6167, Settled: false},
			},
		},
		{
			Description:        "Groceries — Grace's diabetic-friendly staples",
			AmountCents:        8740,
			Category:           "Groceries",
			IncurredAt:         days(now, -15),
			PaidBySiblingIndex: siblingDaniel,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 2914, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 2913, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 2913, Settled: false},
			},
		},
		{
			Description:        "Pharmacy — glucose test strips and lancets",
			AmountCents:        3800,
			Category:           "Pharmacy",
			IncurredAt:         days(now, -12),
			PaidBySiblingIndex: siblingDaniel,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 1267, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 1267, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 1266, Settled: false},
			},
		},
		{
			Description:        "PT copay — Bright Path Rehab",
			AmountCents:        3500,
			Category:           "Medical",
			IncurredAt:         days(now, -10),
			PaidBySiblingIndex: siblingDaniel,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 1167, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 1167, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 1166, Settled: false},
			},
		},
		{
			Description:        "Groceries — weekly run",
			AmountCents:        6230,
			Category:           "Groceries",
			IncurredAt:         days(now, -9),
			PaidBySiblingIndex: siblingKevin,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 2077, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 2077, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 2076, Settled: true},
			},
		},
		{
			Description:        "Diabetic-safe shoes",
			AmountCents:        5800,
			Category:           "Medical",
			IncurredAt:         days(now, -8),
			PaidBySiblingIndex: siblingSarah,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 1934, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 1933, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 1933, Settled: false},
			},
		},
		{
			Description:        "Copay — orthopedic surgeon follow-up",
			AmountCents:        6000,
			Category:           "Medical",
			IncurredAt:         days(now, -6),
			PaidBySiblingIndex: siblingSarah,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 2000, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 2000, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 2000, Settled: false},
			},
		},
		{
			Description:        "Groceries — restock after Grace's aide shopping trip",
			AmountCents:        4320,
			Category:           "Groceries",
			IncurredAt:         days(now, -4),
			PaidBySiblingIndex: siblingDaniel,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 1440, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 1440, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 1440, Settled: false},
			},
		},
		{
			Description:        "Pharmacy — lisinopril refill and a blood-pressure cuff",
			AmountCents:        4100,
			Category:           "Pharmacy",
			IncurredAt:         days(now, -2),
			PaidBySiblingIndex: siblingDaniel,
			Splits: []SplitPlan{
				{SiblingIndex: siblingDaniel, ShareCents: 1367, Settled: true},
				{SiblingIndex: siblingSarah, ShareCents: 1367, Settled: true},
				{SiblingIndex: siblingKevin, ShareCents: 1366, Settled: false},
			},
		},
	}
}

// buildDocuments returns the 6 placeholder documents in the Marsh family's
// vault. Every title and body line names "SAMPLE" somewhere so nobody
// mistakes the rendered placeholder PDF for a real medical record.
func buildDocuments() []DocumentPlan {
	return []DocumentPlan{
		{
			FileName:    "insurance-card-sample.pdf",
			Category:    "Insurance",
			ContentType: "application/pdf",
			Title:       "Blue Shield Insurance Card — SAMPLE",
			BodyLines: []string{
				"SAMPLE DOCUMENT — not a real insurance card",
				"Member: Grace Marsh",
				"Member ID: BS-SAMPLE-88214",
				"Group: 4471-SAMPLE",
				"Plan: Medicare Advantage PPO (SAMPLE)",
			},
		},
		{
			FileName:    "medication-list-sample.pdf",
			Category:    "Medical",
			ContentType: "application/pdf",
			Title:       "Current Medication List — SAMPLE",
			BodyLines: []string{
				"SAMPLE DOCUMENT — for demonstration purposes only",
				"Grace Marsh",
				"Metformin 500mg — twice daily with food",
				"Lisinopril 10mg — each morning",
				"Acetaminophen as needed for hip pain (SAMPLE)",
			},
		},
		{
			FileName:    "discharge-summary-sample.pdf",
			Category:    "Medical",
			ContentType: "application/pdf",
			Title:       "Hip Replacement Discharge Summary — SAMPLE",
			BodyLines: []string{
				"SAMPLE DOCUMENT — Riverside Orthopedic Hospital",
				"Patient: Grace Marsh",
				"Procedure: Right total hip arthroplasty",
				"Discharged to home with outpatient physical therapy",
				"Six-week follow-up scheduled (SAMPLE)",
			},
		},
		{
			FileName:    "power-of-attorney-sample.pdf",
			Category:    "Legal",
			ContentType: "application/pdf",
			Title:       "Durable Power of Attorney — SAMPLE",
			BodyLines: []string{
				"SAMPLE DOCUMENT — not a legally binding record",
				"Principal: Grace Marsh",
				"Agent: Daniel Marsh",
				"Effective upon execution",
				"Notarized copy on file (SAMPLE)",
			},
		},
		{
			FileName:    "emergency-contacts-sample.pdf",
			Category:    "Medical",
			ContentType: "application/pdf",
			Title:       "Emergency Contact Sheet — SAMPLE",
			BodyLines: []string{
				"SAMPLE DOCUMENT",
				"Primary contact: Daniel Marsh (local)",
				"Secondary contact: Sarah Marsh",
				"Physician: Dr. Amara Okonkwo-Reyes",
				"Known allergy: Penicillin (SAMPLE)",
			},
		},
		{
			FileName:    "home-safety-assessment-sample.pdf",
			Category:    "Home",
			ContentType: "application/pdf",
			Title:       "Home Safety Assessment — SAMPLE",
			BodyLines: []string{
				"SAMPLE DOCUMENT — Comfort Keepers home visit",
				"Grab bars installed in the bathroom",
				"Throw rugs removed from the hallway",
				"Non-slip bathmat in place",
				"Walker-width clearance confirmed (SAMPLE)",
			},
		},
	}
}

// buildActivity returns the ~20 activity-feed entries for the last three
// weeks. Every entry here describes something that actually happened in
// buildTasks, buildExpenses, or buildDocuments above — no activity is
// invented out of thin air.
//
// The correspondence has to run both ways, not just one: ContributionService
// tallies "tasks completed" from `task.completed` entries, not from the
// tasks table, so every task buildTasks marks `done` needs a matching
// `task.completed` entry attributed to its assignee. Leave one out and the
// dashboard's "Who's contributing" panel credits that sibling with zero
// while the task board plainly shows their finished work — which reads as a
// bug rather than as the imbalance story the panel exists to tell. (Kevin
// legitimately has no completions: none of his tasks are `done`.)
func buildActivity(now time.Time) []ActivityPlan {
	return []ActivityPlan{
		{ActorSiblingIndex: siblingDaniel, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Replace the bathmat with a non-slip one", CreatedAt: days(now, -20)},
		{ActorSiblingIndex: siblingDaniel, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Clear the throw rugs from the hallway", CreatedAt: days(now, -18)},
		{ActorSiblingIndex: siblingSarah, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Rent a hospital bed for the first two weeks", CreatedAt: days(now, -16)},
		{ActorSiblingIndex: siblingDaniel, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Set up the shower chair", CreatedAt: days(now, -13)},
		{ActorSiblingIndex: siblingSarah, Verb: "expense.created", SubjectType: "expense", SubjectLabel: "Copay — Grace's endocrinologist visit ($45.00)", CreatedAt: days(now, -19)},
		{ActorSiblingIndex: siblingSarah, Verb: "document.uploaded", SubjectType: "document", SubjectLabel: "insurance-card-sample.pdf", CreatedAt: days(now, -19)},
		{ActorSiblingIndex: siblingSarah, Verb: "expense.created", SubjectType: "expense", SubjectLabel: "Grab bar installation — bathroom ($240.00)", CreatedAt: days(now, -17)},
		{ActorSiblingIndex: siblingDaniel, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Install grab bars in the bathroom", CreatedAt: days(now, -14)},
		{ActorSiblingIndex: siblingSarah, Verb: "expense.created", SubjectType: "expense", SubjectLabel: "Durable medical equipment rental — hospital bed, first two weeks ($185.00)", CreatedAt: days(now, -16)},
		{ActorSiblingIndex: siblingDaniel, Verb: "document.uploaded", SubjectType: "document", SubjectLabel: "discharge-summary-sample.pdf", CreatedAt: days(now, -16)},
		{ActorSiblingIndex: siblingDaniel, Verb: "document.uploaded", SubjectType: "document", SubjectLabel: "home-safety-assessment-sample.pdf", CreatedAt: days(now, -13)},
		{ActorSiblingIndex: siblingDaniel, Verb: "expense.created", SubjectType: "expense", SubjectLabel: "Groceries — Grace's diabetic-friendly staples ($87.40)", CreatedAt: days(now, -15)},
		{ActorSiblingIndex: siblingDaniel, Verb: "document.uploaded", SubjectType: "document", SubjectLabel: "medication-list-sample.pdf", CreatedAt: days(now, -11)},
		{ActorSiblingIndex: siblingDaniel, Verb: "expense.created", SubjectType: "expense", SubjectLabel: "Pharmacy — glucose test strips and lancets ($38.00)", CreatedAt: days(now, -12)},
		{ActorSiblingIndex: siblingDaniel, Verb: "document.uploaded", SubjectType: "document", SubjectLabel: "emergency-contacts-sample.pdf", CreatedAt: days(now, -10)},
		{ActorSiblingIndex: siblingDaniel, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Pick up prescription before pharmacy closes at 6", CreatedAt: days(now, -8)},
		{ActorSiblingIndex: siblingSarah, Verb: "expense.created", SubjectType: "expense", SubjectLabel: "Diabetic-safe shoes ($58.00)", CreatedAt: days(now, -8)},
		{ActorSiblingIndex: siblingKevin, Verb: "expense.created", SubjectType: "expense", SubjectLabel: "Groceries — weekly run ($62.30)", CreatedAt: days(now, -9)},
		{ActorSiblingIndex: siblingKevin, Verb: "task.created", SubjectType: "task", SubjectLabel: "Drop off the POA paperwork at the bank", CreatedAt: days(now, -6)},
		{ActorSiblingIndex: siblingSarah, Verb: "document.uploaded", SubjectType: "document", SubjectLabel: "power-of-attorney-sample.pdf", CreatedAt: days(now, -7)},
		{ActorSiblingIndex: siblingSarah, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Order diabetic-safe shoes", CreatedAt: days(now, -2)},
		{ActorSiblingIndex: siblingDaniel, Verb: "task.completed", SubjectType: "task", SubjectLabel: "Pick up new glucose test strips", CreatedAt: days(now, -1)},
	}
}
