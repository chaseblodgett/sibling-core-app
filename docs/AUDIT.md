# Caretree UX Audit — Phase 0 Baseline

**Date:** 2026-12-26
**Method:** Local stack (`make supabase-start` + `make dev`, Vite dev server), a seeded test family ("The Okafor Family" — 2 members, 1 parent with filled-in emergency info, 8 tasks across To do/In progress/Done including 3 overdue and 1 weekly-recurring, 5 expenses with mixed/uneven splits, 3 categorized documents). Screenshots in `docs/screenshots/before/` at 1440px (`*-1440.jpg`) and, for every route, at the **narrowest width this environment would allow — 500px**, not the requested 390px (`*-390.jpg` is the filename, but the pixel content is 500px wide; Chrome enforced a 500px floor on window width here regardless of what was requested). Treat the mobile screenshots as "narrow phone/small tablet," not literally iPhone-width — the two bugs they surface would only be worse at true 390px, not better.

Accessibility: axe-core 4.9 injected at runtime (no package added) on Home, Dashboard, and Tasks. Performance: actual network waterfall captured via DevTools network log on `/app`. The app currently only runs in Vite dev mode (unbundled ES modules) — **no production bundle-size or Lighthouse numbers are in this report**; that needs a `npm run build && npm run preview` pass, which is out of scope for a "don't touch product code" phase.

---

## Home / Marketing (`/`)

**Good:** The copy is specific and lived-in from the first line — "The group chat isn't working" names a real failure mode instead of a generic value prop, and the hero's product-preview card (a believable family block with a real due date, a struck-through done task, a split-expense chip) is a faithful mini-recreation of the real UI rather than a generic mockup. The four scenario cards and numbered "how it works" steps follow the plan/`DESIGN.md`'s own anti-generic-tell rule correctly — nothing here reads as stock SaaS filler.

**Accessibility — serious, confirmed:**
- The final CTA band ("Start coordinating today") renders its "Go to Dashboard" button as **pine text on a white background** (`#4f9c73` on `#ffffff`, measured contrast 3.31:1, needs 4.5:1). See `home-final-cta-contrast-bug-closeup.jpg`. This is exactly the "literal contrast/brand bug on the final CTA" called out in `POLISH_PLAN.md` — confirmed with hard numbers, not vibes. Everywhere else on the page `button-primary` renders correctly (pine background, dark text); only this one instance is inverted onto a white chip.
- The hero preview's struck-through "Call about insurance" line fails contrast too: `#5c6350` (the `muted` token) on `#20251c` (`canvas`) measures 2.49:1, needs 4.5:1. This isn't a one-off mistake — `colors.muted` is DESIGN.md's own disabled/placeholder color, and it does not meet AA against `canvas` at body-text sizes. Any other place `muted` is used for text under ~18.5px bold will have the same problem; worth fixing at the token level, not per-instance.
- Moderate: heading levels skip (`h6` appears without a parent `h5`/`h4` in sequence) — easy fix, not user-visible but will keep tripping axe/Lighthouse audits.

**Interaction feedback:** The header's primary CTA correctly swaps copy based on auth state ("Sign up free" vs. "Go to Dashboard") — a nice, easy-to-miss detail that is genuinely good and should stay.

**Mobile:** Hero column stacks correctly above the product-preview card; scenario cards collapse to narrower columns without breaking. No new mobile-specific issues found here beyond the contrast bug above (which is present at every width).

---

## Login (`/login`)

**Good:** Minimal, calm, on-brand. The `Sign in with Google` button correctly uses the dark/filled Google variant per `DESIGN.md`'s own rule (never the white-box "outline" variant) — confirmed visually, no light-box-on-dark-canvas glitch.

**Interaction feedback — confirmed good:** Tabbing to the "Log in" button shows a crisp, clearly visible 2px pine focus ring with offset, exactly as `theme.ts`'s documented `focus-visible` override promises. This is a real, verifiable accessibility win worth protecting in any redesign.

**Copy:** "Welcome back — sign in to your family" is warm and on-voice; better than a bare "Log in" subheading.

**Note (not a product bug):** Chrome's own password manager auto-filled a real saved credential into this form during testing. Not a Caretree defect — just a reminder that this dev profile has a saved login for this origin, worth being aware of if anyone screen-records this page.

---

## Sign up (`/signup`)

**Good:** Field order (name → email → password) and copy ("Create an account to get your family organized") match Login's tone. Password hint ("At least 8 characters") sits directly under the field — good proximity, no guessing after a failed submit.

**Visual hierarchy:** Identical card treatment to Login (same width, same vertical rhythm) — consistent, no complaints.

**Mobile:** Stacks cleanly; no overflow or clipped labels at 500px.

---

## Dashboard (`/app`)

**Good:** The zero-state (brand-new account, no family yet) shows inline "Create a family" / "Join a family" forms directly on the dashboard rather than just linking to `/family` — removes a click from the single most important first action, exactly as `DESIGN.md` describes. Once a family exists but has no parent/tasks/documents yet, the "fresh family" 3-item checklist (Add a parent → Invite a sibling → Create a task) is a real, concrete onboarding aid — genuinely addresses the "dumped into an admin panel" complaint in `POLISH_PLAN.md`'s audit, at least for the dashboard's own surface.

**Performance — confirmed, serious:** Captured the actual network log on `/app`. After `auth/me` and `families/mine` resolve, the page fires **7 separate GET requests** to populate itself — `tasks`, `documents`, `members`, `balances`, `parents`, `activity?limit=5`, `contributions` — and **each one is preceded by its own `OPTIONS` CORS preflight**, for **14 total round trips** before the dashboard is fully populated. This is precisely the "7-call dashboard waterfall" flagged in `POLISH_PLAN.md`, and it's worse than "7 calls" sounds because none of the preflights appear to be cached (no `Access-Control-Max-Age` reuse across requests) — that's 7 extra round trips that buy nothing but CORS compliance. This is the single highest-leverage backend-adjacent fix available: batch these into one dashboard-summary endpoint, or at minimum get preflight caching working so it's 7 round trips instead of 14.

**Accessibility:** Only the same minor heading-order issue as Home. No contrast problems found here — stat numbers, balance figures, and activity rows all read clearly against `canvas`.

**Copy:** "Welcome, Femi" / recent-activity lines ("Femi Okafor uploaded medication-list.pdf — 8m ago") are specific and legible — good pattern, keep it.

**Mobile:** Stat tiles reflow to 2 columns correctly, "Who's contributing" rows don't truncate. Hamburger nav works as documented.

---

## Family (`/family`)

**Good:** Invite code is shown in a monospace-feeling, easy-to-select input with a copy-icon action next to it — low-friction for the actual "share this with my sibling" moment. Member list correctly shows Owner/Member role chips.

**Visual hierarchy:** "Create a family" and "Join a family" are given equal visual weight side-by-side *above* the existing-family card, even after a family already exists — mildly confusing for an existing single-family user (why would I create or join *another* family right now, before I've even seen the one I already have?), but defensible for users who belong to multiple families. Not a bug, just worth a product decision in a later phase about whether to collapse or de-emphasize these forms once at least one family exists.

**Mobile:** The two forms stack vertically and remain fully usable; invite-code copy button stays reachable.

---

## Parents (`/parents`)

**Good:** The empty state ("No parents yet" + person-plus icon + one-line description) matches the `EmptyState` component pattern described in `DESIGN.md` — consistent with Tasks/Documents/Expenses, not a bespoke one-off.

**Interaction feedback:** Toggling "Show key info" reveals a full, well-organized form (doctor, emergency contact, insurance, allergies, medications) with a clear "Save key info" action and a confirming toast ("Key info updated.") — this whole flow (new in the recent "Phase 20" commit) works smoothly end to end with no rough edges found.

**Copy:** "For a sibling who needs this fast — stepping in during an emergency, or on a call with a new doctor" is an excellent piece of copy — it explains *why* this form exists in one sentence, grounded in a real caregiving moment, not generic placeholder text.

**Mobile:** Name/Relation/Add-parent inputs stack correctly; the key-info grid (currently 2-column on desktop) would benefit from being checked at 390px specifically in a later phase, since this audit's narrowest achievable width (500px) still had room for it to look fine.

---

## Emergency Card / Print view (`/parents/:id/card`)

**Good:** This is the single best-looking screen in the product. Fraunces for "Emergency info" gives it real weight, the label/value pairs (DOCTOR / DOCTOR PHONE / EMERGENCY CONTACT / etc.) are legible and well-spaced, and the "Printed from Caretree on [date]" footer is a thoughtful touch for an actually-printed piece of paper. The empty state before any key info is filled in ("No key info saved yet for Margaret Okafor — add it from the Parents page first") correctly explains what to do next instead of just showing blank fields.

**No issues found** on this screen at either width — it's a genuinely polished, single-purpose page and should be used as the internal reference for "what Caretree should feel like everywhere."

---

## Tasks (`/tasks`)

**Accessibility — serious, confirmed:** axe found **11 "ARIA input fields must have an accessible name" violations** on this one page — every MUI `Select` (the parent filter, the assignee filter, the repeat-frequency selector, and **every single task row's status dropdown**) renders as a `role="combobox"` with no accessible name. A screen-reader user tabbing into any status dropdown hears nothing but "combobox" — not which task it belongs to, not what the current status is. This is the most serious accessibility finding in the whole audit by violation count (11 instances on one screen) and likely repeats on Expenses/Documents wherever the same `Select` pattern is reused without a visually-hidden label.

**Mobile — serious layout bug, confirmed:** At narrow width, each task row's status dropdown (`To do` / `In progress` / `Done`) **overlaps the task's own title and due-date chip** instead of wrapping to a new line. See `tasks-390.jpg` — "Call insurance about claim denial" and its red "Dec 18" overdue chip are partially hidden behind the dropdown control. This isn't a cosmetic nit; it makes the row's content actively unreadable on a phone, which is a bad look for an app whose whole pitch is "siblings coordinating on the go."

**Good:** Status changes trigger specific, warm toast copy ("Nice work — task marked done.") rather than a generic "Updated" — consistent with the toast pattern in `DESIGN.md` and genuinely pleasant. Overdue tasks get a clear red due-date chip; the weekly-recurring task correctly shows a "weekly" badge. The list auto-resorts by due date after any status change, which is the right behavior with no stale ordering observed.

**Visual hierarchy:** The create-task form (Title/Description/Parent/Assignee/Due date/Repeat/submit) is dense but not disorganized — all fields are visible without scrolling at 1440px, which is good; at 500px it takes real vertical space before any actual tasks appear, pushing the list below the fold on first load.

---

## Calendar (`/calendar`)

**Good:** Month grid at desktop width is clean — overdue/incomplete tasks show with a red accent bar, done tasks render with a strikethrough directly in the grid cell, and today's date ("26") is clearly highlighted in pine. This is a genuinely useful at-a-glance view at 1440px.

**Mobile — serious, confirmed:** The 7-column week grid does **not** adapt to narrow viewports at all. See `calendar-390.jpg`: only "Sun" and "Mon" columns are visible in the viewport, with no visible scrollbar, swipe hint, or "scroll for more days" affordance — Tuesday through Saturday are effectively invisible unless a user already knows to scroll the table sideways. Since five of the eight seeded tasks fall on dates that aren't Sunday or Monday, this view is close to unusable on a phone as currently built. This is the most visually obvious mobile bug in the product and should be high on the fix list — a calendar that only shows 2/7 days defeats the point of a calendar.

---

## Expenses (`/expenses`)

**Good:** The balance summary ("Dana Okafor owes $376.23" / "Femi Okafor is owed $376.23") updates correctly and instantly after every new expense, and category totals ("Care · $840.00", "Groceries · $96.30", "Medical · $96.25") give a useful at-a-glance breakdown without needing a chart. The uneven-split case (unchecking one person from "Split evenly between") worked exactly as expected and is reflected correctly in the balance math — this is the kind of correctness detail that's easy to get wrong and wasn't.

**Interaction feedback:** Each logged expense gets a specific toast ("Expense logged.") and each row shows "Paid by [name]" plus category/parent chips — good information density without feeling cluttered.

**Mobile:** Form fields (Description, Amount, Category, Parent, Paid-by, split checkboxes) stack correctly and remain usable at 500px; no clipping observed.

**Minor:** Category is a free-text field with autocomplete-style suggestions appearing below it rather than a fixed dropdown of existing categories — convenient for typing something new, but means "Medical" could just as easily be typed as "medical" or "Medicare" by a different sibling, silently fragmenting the category list over time. Worth a controlled vocabulary or case-normalization in a later phase.

---

## Documents (`/documents`)

**Good:** Category filter chips ("Medical · 1", "Legal · 1", "Uncategorized · 1") above the list are a nice, simple way to see what's been collected without a search. File size is shown next to each filename, useful context before downloading. The upload flow (set parent/category, then Upload) worked cleanly for PDFs with no errors or silent failures.

**Mobile:** Upload/Category/Parent controls wrap onto their own line above the search box at 500px rather than overlapping — better-behaved than the Tasks page row layout.

**Likely accessibility carryover:** Given the same `Select` component is reused for the Parent/Category filters here as on Tasks, this page likely shares the same "combobox with no accessible name" issue found there — not independently re-verified with axe on this page, but worth assuming until checked, since it's the same component.

---

## Settings (`/settings`)

**Good:** Short, focused, no wasted space. The toggle ("Email me when I'm assigned a task") and the digest-frequency dropdown are clearly labeled with helper text underneath explaining what each one does ("A summary of what happened across your families, sent on a schedule instead of as it happens.") — exactly the kind of plain-spoken copy the rest of the app should match.

**No issues found** at either width. This is a small, low-risk screen and it's done well.

---

## 404 (`/this-page-does-not-exist`)

**Good:** Renders inside the normal authenticated layout (nav bar stays usable) rather than a dead end, exactly as documented. "That page doesn't exist." plus a single "Back to Dashboard" button is the right amount of content for a 404 — doesn't need more.

**No issues found.**

---

## Cross-cutting observations

- **Known, already-flagged gaps** (not new findings — noting only for completeness per `DESIGN.md`'s own "Known Gaps" section): dark theme only, no light mode; animation is limited to one deliberate hero entrance; the 6-color garden palette cycles once a 7th family exists. These are intentional, documented trade-offs, not oversights — don't relitigate them here.
- **Console:** No runtime JS errors or warnings observed on any of the 13 routes during this walkthrough.
- **Visible focus ring:** Confirmed working correctly and consistently (see Login notes) — a real strength, worth explicitly protecting in any visual refresh.
- **Toast + confirm patterns:** Every create/update/delete action I triggered (tasks, expenses, documents, key info) produced a specific, on-voice toast. I did not trigger a delete in this pass, so the `useConfirm`/`ConfirmDialog` destructive-action flow wasn't re-verified here, but no visual evidence contradicts `DESIGN.md`'s description of it.
- **Copy quality, overall:** Genuinely good. Every empty-state line, toast, and form helper I encountered referenced a specific, recognizable caregiving task rather than generic app-speak. This is a real asset worth protecting through any redesign — don't let new copy regress toward "Success!" or "No items found."

---

## Top 10 highest-leverage fixes, ranked

1. **Fix the final-CTA contrast bug on the marketing page** ("Go to Dashboard" pine-on-white, 3.31:1). This is a one-line component fix, it's on the page a recruiter sees first, and it's explicitly already flagged in `POLISH_PLAN.md` — the highest ratio of impact to effort in this whole list.
2. **Fix the mobile calendar grid.** Showing 2 of 7 days with no scroll affordance makes the calendar close to unusable on a phone — the single most visually broken thing found in this audit.
3. **Collapse the dashboard's 7-call (14-round-trip) waterfall** into fewer requests, or at minimum get CORS preflight caching working. Directly addresses a named item in `POLISH_PLAN.md` and affects every authenticated page load, not just `/app`.
4. **Fix the mobile task-row overlap** where the status dropdown covers the title/due-date chip. Second-most visible mobile bug, on the single highest-traffic page in the app.
5. **Give every MUI `Select` an accessible name** (parent filter, assignee filter, repeat selector, status dropdown) — 11 violations found on Tasks alone, likely repeated on Expenses/Documents. A `aria-label` or visually-hidden `<label>` per select is a small, mechanical fix with outsized accessibility payoff.
6. **Re-check the `muted` color token's contrast** against `canvas` for any body-text use (found failing at 2.49:1 on the marketing hero preview) — a token-level fix prevents the same bug from recurring anywhere else `muted` is used for text.
7. **Fix the heading-order (`h6` skipping a level) issue**, likely a single shared layout component — cheap, removes a recurring axe/Lighthouse flag across every page.
8. **Decide what Family (`/family`) should show once a family already exists** — right now "Create a family" / "Join a family" stay visible at full weight even for a single-family user, which is mildly confusing. Low cost, modest clarity win.
9. **Normalize expense categories** (currently free-text, so "Medical"/"medical"/"Medicare" can all exist as separate tags) before the category-chip filter becomes noisy with more real usage.
10. **Re-verify the Documents page's `Select` components with axe directly** (assumed-but-not-independently-confirmed to share the Tasks page's accessible-name issue) and fix alongside item 5 if confirmed — low additional cost once item 5's fix pattern exists.
