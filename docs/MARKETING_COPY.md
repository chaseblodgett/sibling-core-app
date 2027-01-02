# Marketing Copy — Phase 5a

Strategy and final copy for `MarketingPage.tsx`, written before any design work (per
`POLISH_PLAN.md` Phase 5a). This document is the single source of truth for 5b–5d;
don't improvise new copy in those phases without updating this doc first.

**Audience:** adult siblings (30–60) who just realized a parent needs ongoing help,
currently coordinating through a group chat that's turned into noise. Secondary
audience: recruiters giving the live site ~60 seconds.

**Verified-shipped features this copy is allowed to claim** (checked against the
codebase, not assumed): tasks with assignment, due dates, recurrence, and an
optional link to a specific parent; expense logging with splits (even or uneven),
categories, an optional parent link, and running balances; a private document
vault (Supabase Storage, proxied through the API, never a public URL), organized
by category, with a document attachable to an expense as its receipt; a
calendar laying every task with a due date out across a month, color-coded
by family, where clicking a task jumps straight to it on the Tasks page; an
activity feed; a daily/weekly/off email digest (`Settings` page, per-user,
one email covers every family a user belongs to); a contribution leaderboard
counting tasks *completed* (not just assigned) and expenses *fronted* (not
just logged), which lists every member including at zero; an
emergency/key-info card per parent
(allergies, meds, doctor, insurance, emergency contact, freeform, explicitly not a
structured medical record); three membership roles, owner, member, and a
fully-enforced viewer (read-only, blocked at the API from creating, editing, or
deleting anything in a family); joining a family via a 6–8 character invite code,
**which requires creating or already having a Caretree account, and which admits
anyone who has the code instantly as a full "member," with no owner approval
step** (a new joiner's role can be downgraded to viewer afterward, by an owner,
from the Family page); CSV export of tasks and expenses (not a full-account
export); a one-click, no-signup live demo (isolated, seeded, auto-expires in 24h,
no real emails sent, converts to a real account without losing data); custom JWT
auth (no third-party auth vendor holding the family's data); no ads, no
analytics/tracking scripts in the codebase at all, no pricing/billing code
anywhere (free, today, with no paid tier to compare it against).

**Explicitly NOT claimable yet** (don't let 5b–5d copy imply these): a native
mobile app or installable PWA (it's a responsive web app only); an invite *link*
(code only); debt-simplifying "who pays whom" optimization (balances are shown,
not minimized); HIPAA/SOC 2/encryption-at-rest specifics (unverified, so
unclaimed); a full "export everything" button (only tasks/expenses CSV); any kind
of approval or vetting step before someone with the code is in.

---

## 1. Positioning

**Positioning statement:**

> For adult siblings who've just realized a parent needs real, ongoing help, and
> who are currently coordinating it through a group chat that's turned into
> noise, Caretree is the shared space where tasks, money, and paperwork live
> together, and where it's visible who's actually carrying the load. Unlike a
> group chat, a shared spreadsheet, or a generic family-organizer app, Caretree
> is built specifically for sibling caregiving. It assumes there's more than
> one of you, that someone is quietly doing more than their share, and that the
> moment you need this most (an ER visit, a sudden diagnosis) is not the moment
> to be searching a text thread for an insurance card.

This is the thesis the whole page argues: not "a to-do app for families," but
the specific, lopsided, three-siblings-and-a-group-chat problem. The fairness
angle is the one claim no competitor, Cozi, a shared Google Doc, a generic task
app, can make, because none of them track who did the work.

### Hero headline

Keeping the H1 as instructed: **"The group chat isn't working."**

**Why this one stays:** it names an actual object (the group chat) instead of an
abstract outcome, which is harder to write and more valuable than it looks. It
also hands the very next section its premise for free, "Sound familiar?" only
works if the hero has already put a concrete, recognizable thing on screen for
the visitor to measure their own chat against. A more abstract or more
emotionally loaded headline would have to do that work itself, one line later,
with less room.

### Subhead options

All three name the audience (siblings), the situation (caring for a parent),
and the differentiator (visibility into who's carrying what) in one sentence.

**Option 1 (recommended):**
> For siblings sharing care for a parent, Caretree puts tasks, expenses, and
> documents in one shared place everyone can see, so it's never a mystery who's
> actually carrying what.

**Option 2:**
> Caretree is where siblings coordinate caring for a parent: tasks assigned,
> expenses split, and visible to the whole family, so it's clear who's actually
> doing what.

**Option 3:**
> Caretree gives siblings caring for a parent a shared view of who's handling
> what, who's paid for what, and what's still left.

**Recommendation: Option 1.** It's the only one of the three that states the
actual mechanism (tasks, expenses, documents) and the actual payoff (no mystery
about who's carrying what) in the same breath, without leaning on a second
sentence to connect them.

---

## 2. Section order

| # | Section | Job |
|---|---|---|
| 0 | Sticky header | Orientation, logo, anchor nav, Log in, primary CTA always reachable |
| 1 | Hero (live interactive preview) | **Hook.** Say what it is and who it's for in one glance; first CTA |
| 2 | "Sound familiar?" | **Pain, only.** Messy, unexplained group-chat chaos. No feature talk here, that's the tour's job next |
| 3 | Product tour (4 deep dives) | **Proof / depth.** The product is real and answers the chaos just shown |
| 3b | Demo CTA break | A second, warmer invitation to try it, right after the visitor has seen what it does |
| 4 | Fairness spotlight | **Differentiation.** The one claim no competitor can make, gets its own stage and answers its own objection |
| 5 | Emergency card spotlight | **Proof, concrete & emotional.** A single feature a visitor can picture using at 2am |
| 6 | How it works (3 steps) | **Remove friction.** Starting looks fast, right before the trust gauntlet begins |
| 7 | Privacy & trust | **Objection handling, the big one.** This app holds medical/financial data, address it head-on |
| 8 | FAQ | **Objection handling, the long tail.** Short answers; anything already covered in Trust just points back there |
| 9 | Final CTA | **Conversion.** Close, demo-first, signup still visible |
| 10 | Footer | **Orientation + credibility.** Nav, legal, and the recruiter-facing "built by" line |

No reordering from the original brief beyond adding 3b. One deliberate, flagged
repetition: the tagline ("So no one sibling carries it all") is reused verbatim
as the Fairness headline and again in the footer. That's intentional, not an
oversight, see the self-review in §7 for the honest tradeoff.

---

## 3. Full copy

### Header
- Logo (wordmark)
- Anchor links: `Features` · `How it works` · `Privacy` · `FAQ`
- `Log in` (hidden when signed in)
- Primary CTA: **Sign up free** / **Go to Dashboard** (unchanged, already
  auth-aware, keep this pattern)

### 1. Hero

> **The group chat isn't working.**
>
> For siblings sharing care for a parent, Caretree puts tasks, expenses, and
> documents in one shared place everyone can see, so it's never a mystery
> who's actually carrying what.

- Primary CTA: **Try the live demo**
- Secondary CTA: **Sign up free**
- Reassurance line: *No signup for the demo. It drops you straight into a
  sample family already mid-caregiving.*
- Feature chips (unchanged): Tasks · Expenses · Documents · Calendar ·
  Activity feed

**Signed-in visitor:** starting a demo replaces the real session (the bug
fixed for `/login` in commit 08e2a2a), so the demo button and its
reassurance line are never shown to someone already signed in. **Go to
Dashboard** is then the only button, and it's the filled one. Signed out,
nothing changes: **Try the live demo** filled, **Sign up free** outlined.

### 2. "Sound familiar?"

> ## Sound familiar?
> A real group chat, on a bad week.

Five messages, no names the visitor is meant to track, no explanation attached
to any of them, the point is the chaos itself:

- **Sarah, 9:14 PM:** "can someone call the pharmacy, the refill didn't go
  through again"
- **Daniel, 11:52 PM:** "sorry just saw this, long day"
- **Kevin, 7:03 AM:** "wait i thought you had the insurance card"
- **Sarah, 7:05 AM:** "no that was you in march lol"
- **Daniel, 6:40 PM:** "did we ever figure out who's paying the copay back"

*(Design note for 5c, not copy: this is the set that scroll-resolves into a
clean Caretree list of a task, a document and an expense, the "before" half
of the before/after beat. The other two messages turn into nothing. No
resolution sentence belongs in this section; the tour answers it.)*

### 3. Product tour

> ## The four things you'll use every week

**Assigned, not asked about.**
Every task has an owner and a due date. Recurring ones too, for things that
repeat: a weekly check-in call, a monthly refill. Overdue, today, and this
week sort themselves automatically, so nobody has to ask what's left.
- Tie a task to a specific parent, if your family is coordinating care for
  more than one.
- Add notes directly on the task, so the context doesn't live in a separate
  text thread.

**Split it, track it, settle it.**
Log an expense once and Caretree splits it, evenly or by exact amount, and
keeps a running balance of who owes what. Attach the receipt right then,
so it's never a separate step later.
- Categorize by type (copay, pharmacy, groceries), so a month's spending
  actually means something.
- Tie an expense to a specific parent too, same as tasks.

**Find it before you need it.**
Insurance cards, discharge paperwork, the power of attorney: upload it once
and any sibling can pull it up later, instead of digging through old texts
and email.
- Organize by category (insurance, medical, legal), so searching isn't
  necessary.
- Attach any document directly to an expense as its receipt.

**Catch up without six phone calls.**
A feed shows what's been done, and by whom, across tasks, expenses, and
documents. Turn on a daily or weekly digest email in Settings, and it
comes to you instead.
- If you're in more than one family, one digest covers all of them.
- Turn it off completely whenever you want, right from Settings.

### 3b. Demo CTA break

> ## See it with a family already using it
> The live demo drops you into a sample family mid-caregiving: tasks already
> assigned, an expense already split, a parent's emergency card already
> filled in. Look around, click things. Changes reset in 24 hours and never
> touch a real family's data.

- CTA: **Try the live demo**

### 4. Fairness spotlight

> ## So no one sibling carries it all.

The honest worry here is that tracking who's doing what turns caregiving
into a competition. Caretree's version works the other way. Every sibling
shows up on the list, including the one who hasn't done anything yet,
ranked by tasks actually finished and money actually fronted. Nobody's
singled out, and nobody's hidden either.

It won't count everything that matters. The phone calls, the driving, the
worrying that never becomes a task, those still live with whoever's
carrying them, invisible as ever. But the parts that can be counted, who
actually finished a task, who actually paid, stop being invisible too. That's
usually enough to turn "I feel like I'm doing everything" into something you
can bring up directly, instead of something you just carry quietly.

*(Visual: the contribution leaderboard, one row per sibling, ranked by tasks
completed then dollars fronted, zero-contribution siblings included rather
than hidden. Its labels are "Tasks finished" and "Money fronted". Each
measure ends in its value, "6" and "$306.60", and its detail line reads "6 of
20 tasks finished" and "6 expenses, $306.60 of $956.90". For screen readers
only, the first column is "Sibling" and the caption is "Tasks finished and
money fronted by each Marsh sibling". The numbers come from the demo family's
records.)*

### 5. Emergency card spotlight

> ## Hand it to the ER nurse.

Every parent in Caretree gets an emergency card: allergies, current
medications, doctor and insurance info, who to call. The handful of facts
that matter most if something goes wrong and your parent can't answer for
themselves. It isn't a medical record. It's the short list you'd want
someone else to have in that moment.

*(Visual: the real emergency card, tilted like a printed page, beside this
heading and paragraph rather than below them. Three callouts, "Allergies",
"Current meds", "Who to call", each a short leader from the field it names
out to its label.)*

### 6. How it works

> ## Getting started takes minutes

1. **Create your family.** Start a family in Caretree and get a short
   invite code to share.
2. **Invite your siblings.** Share the code. Each sibling signs up and
   joins with it in under a minute.
3. **Coordinate for real.** Tasks, expenses, and documents live together,
   instead of spread across three group chats.

### 7. Privacy & trust

> ## Your family's information, handled like it matters

- **Private by default.** Documents live in private storage. There are no
  public links, every download is checked and served through Caretree's own
  server first.
- **Access follows family membership.** Only people who've joined your
  family can see what's in it. Joining takes your invite code and
  nothing else, so share it the way you'd share a house key.
- **A read-only option.** Add someone as a viewer, a spouse, an
  out-of-the-loop sibling, and they can see everything without being able
  to change anything.
- **Your data is yours.** Export your tasks and expenses as a CSV whenever
  you want. No ads, and nothing about your family is ever sold.

### 8. FAQ

Heading: **Frequently asked questions**. See §5 below for full Q&A copy.

### 9. Final CTA

> ## Your siblings are one code away.
> Create your family's space, and invite whichever sibling is already
> keeping track in their head.

- Primary: **Try the live demo**
- Secondary: **Sign up free**
- Reassurance line: *Two minutes to set up. Your siblings can join as soon
  as you share the code.*
- Signed in: the §6 signed-in rule applies here too — **Go to Dashboard**
  alone, filled.

### 10. Footer

- Logo + tagline: *So no one sibling carries it all.*
- **Product:** Features · Try the demo · FAQ
- **Company:** About · Built by Chase Blodgett (links to GitHub, LinkedIn)
- **Legal:** Privacy · Terms
- © 2026 Caretree

---

## 4. Claim → feature mapping

| Claim in copy | Shipping feature | Verified at |
|---|---|---|
| "Every task has an owner and a due date... recurring ones too" | Task CRUD with `assignee_id`, due dates, recurrence | `models/task.go`, demo seed includes a weekly-recurring task |
| "Tie a task to a specific parent" | `Task.ParentID` (optional) | `models/task.go` |
| "Add notes directly on the task" | `Task.Description` | `models/task.go` |
| "splits it, evenly or by exact amount" | Expense splits (even + custom) | `service/expense_service.go`, audit-confirmed "mixed/uneven splits" in seed data |
| "keeps a running balance of who owes what" | `GetBalances` | `expense_service.go:209` |
| "Categorize by type" | `Expense.Category` | `models/expense.go` |
| "Tie an expense to a specific parent too" | `Expense.ParentID` (optional) | `models/expense.go` |
| "Organize by category" (documents) | `Document.Category` | `models/document.go` |
| "Attach any document directly to an expense as its receipt" | `Expense.DocumentID`, `AttachReceiptRequest` | `models/expense.go` |
| "any sibling can pull it up later... private storage, no public link" | Private Supabase bucket, no public URLs, download proxied through API | `storage/storage.go`, `storage/supabase.go`, `DocumentHandler.DownloadDocument` |
| "one digest covers all of them" / "daily, weekly, or off" | Per-user digest cadence, one email spanning every family the user is in | `models/notification_preferences.go`, `mailer/mailer.go` (`DigestEmail.Sections`), `SettingsPage.tsx` |
| "every sibling shows up... including at zero... ranked by tasks finished and money fronted" | `ContributionService` (completed tasks + fronted expenses, zero-entries included, ranked by tasks then cents) | `service/contribution_service.go`, `ContributionLeaderboard.tsx` |
| "emergency card... allergies, meds, doctor, insurance, who to call" | `Parent` key-info fields + `EmergencyCardPage` | `models/parent.go` |
| "it isn't a medical record" | `Parent` fields are explicitly freeform, not a structured EHR | `models/parent.go` doc comment |
| "add someone as a viewer... can see everything without changing anything" | Enforced `viewer` role, blocked from all writes | `family_service.go` (`validMemberRoles`), `activity_helpers.go` (`requireNotViewer`), `FamilyPage.tsx` role picker |
| "they join the same way anyone does, with your invite code, and then an owner switches their role to viewer" | Join always creates a `member`; `UpdateMemberRole` is the only path to `viewer`, owner-only | `family_service.go` (`JoinFamily` sets `Role: "member"`), `family_handler.go` (`UpdateMemberRole`, owner-gated) |
| "share the code... each sibling signs up and joins with it" | `JoinFamily` is behind `RequireAuth`; an account must exist first | `family_handler.go` (`fg := g.Group("/families", middleware.RequireAuth(...))`) |
| "no owner approval step" (anyone with the code is in instantly) | `JoinFamily` adds the requester immediately, no pending-acceptance state for code joins | `family_service.go` `JoinFamily` |
| "export your tasks and expenses as a CSV" | `/export/tasks.csv`, `/export/expenses.csv` | `handler/export_handler.go` |
| "no ads, and nothing about your family is ever sold" | No analytics/ad scripts anywhere in the codebase | repo-wide search, no hits |
| "free... no paid tier today" | No billing/pricing/Stripe code at all | repo-wide search, no hits |
| "Try the live demo" / no signup / "resets in 24 hours" | `POST /auth/demo`, isolated seeded family, 24h auto-expiry, no real emails | `service/demo_service.go`, `mailer` no-op guards |
| "Access follows family membership. Only people who've joined your family can see what's in it. Joining takes your invite code and nothing else, so share it the way you'd share a house key." | Every family-scoped handler checks membership before acting; joining needs only a valid code, with no owner-approval step | `service/family_service.go` (`RequireMembership` runs on every family-scoped route; `JoinFamily` admits anyone with the code), called from `handler/activity_handler.go`, `export_handler.go`, `family_handler.go`, `contribution_handler.go`, `document_handler.go`, `task_handler.go`, `parent_handler.go`, `expense_handler.go` |
| /privacy: "Your name, your email, and, if you set one, a scrambled (hashed) version of your password, never the password itself" | Passwords stored only as a bcrypt hash, and only when one is set: a Google-first signup creates a user with no password at all | `service/auth_service.go` (`SignUp`, `bcrypt.GenerateFromPassword`; `SignInWithGoogle`, which leaves `PasswordHash` unset for a brand-new account), `models/user.go` (`PasswordHash *string`, never serialized: `json:"-"`) |
| /privacy: "If you sign in with Google, the ID Google gives your account" | `GoogleSub` stored in place of, or linked alongside, a password hash | `models/user.go` (`GoogleSub`), `service/auth_service.go` (`SignInWithGoogle`, `userRepo.LinkGoogleAccount`) |
| /privacy: "Parents and their key info..., tasks and notes, expenses..., and documents" | `Parent`, `Task`, `TaskNote`, `Expense`, `Document` models all exist and are family-scoped | `models/parent.go`, `models/task.go`, `models/task_note.go`, `models/expense.go`, `models/document.go` |
| /privacy: "Who added or finished what, and who joined... An entry keeps the name of the thing even after the thing is deleted" | Every `logActivity` call site only ever logs a creation, completion, upload, or join, never an edit; entries snapshot actor/subject names at write time, and `subject_id` has no foreign key, so deleting the task/expense/document/parent never removes or blanks its activity entries | `service/task_service.go` (`task.created`, `task.completed`), `service/expense_service.go` (`expense.created`), `service/document_service.go` (`document.uploaded`), `service/parent_service.go` (`parent.created`), `service/family_service.go` (`member.joined`), `models/activity.go` (doc comment, `SubjectLabel`), `supabase/migrations/20261028000000_add_activity_log.sql` (`subject_id uuid` with no `references`, comment explains why) |
| /privacy: "Server logs... your IP address, your browser type, and the address it asked for" | `middleware.RequestLogger()` is Echo's default request logger, applied to every request; its default config logs remote IP, user agent, and URI | `backend/api/cmd/server/main.go` (`e.Use(middleware.RequestLogger())`), `github.com/labstack/echo/v5/middleware` (`RequestLogger`'s default `RequestLoggerConfig`) |
| /privacy: "Everyone in your family can see your name and email" | `GET /families/:id/members` only checks membership, not role, before returning every `Member`, which carries `Email` | `handler/family_handler.go` (`ListMembers`: `RequireMembership` only, no role check), `models/member.go` (`Member.Email`) |
| /privacy: "If you turn your demo into a real account, that account is kept" | `ConvertDemo` updates the user row in place (`is_demo` cleared) rather than creating or deleting anything; the cleanup job explicitly skips any account whose `is_demo` has been cleared this way | `service/demo_service.go` (`ConvertDemo`), `repository/user_repository.go` (`ConvertFromDemo`: sets `is_demo = false`), `service/demo_cleanup_service.go` (doc comment: "Converted-out accounts... are never touched") |
| /privacy: "Email addresses you invite... saved with your family" | `FamilyInvite.Email` persisted alongside `FamilyID` | `service/family_service.go` (`InviteMember`), `repository/family_repository.go` (`CreateInvite`) |
| /privacy: "Everything except files and server logs is in a Postgres database hosted by Supabase. Files are in Supabase's private storage" | Supabase Postgres + a private (`public = false`) storage bucket; server logs go to the process's own log output, never a database table | `supabase/config.toml` (`[storage.buckets.documents]`), `cmd/server/main.go` (`middleware.RequestLogger()` writes via `echo.Context.Logger()`, not a repository) |
| /privacy: "The demo... expires after 24 hours, and the sample family, its files, and its accounts are deleted soon after" | 24h demo expiry; cleanup job deletes storage objects, then the family row (cascades), then the demo user rows | `demoseed/apply.go` (`demoDuration = 24 * time.Hour`), `service/demo_cleanup_service.go` (`cleanupFamily`: `storage.Delete`, `familyRepo.Delete`, `userRepo.Delete`), `scheduler/democleanup.go` |
| /privacy: "Caretree sends family invites, a note when a task is assigned to you, and a digest if you ask for one" | `Mailer` interface has exactly these three sends | `mailer/mailer.go` (`SendFamilyInvite`, `SendTaskAssigned`, `SendDigest`) |
| /privacy: "The digest is off until you turn it on" | New users default to `DigestCadence: "none"` | `service/notification_preferences_service.go` (`defaultNotificationPreferences`) |
| /privacy: "It lists recent activity, which can include task titles, expense descriptions, and document names" | Digest lines are built from activity entries whose `SubjectLabel` is the task title / expense description / document file name | `service/digest_service.go` (`digestVerbPhrase`, `describeActivity`), `service/task_service.go`, `service/expense_service.go`, `service/document_service.go` (each `logActivity` call) |
| /privacy: "Change or turn off both the task emails and the digest in Settings" | A `TaskAssignedEmail` toggle and a digest-cadence picker, both wired to the preferences API; the task-assigned email is actually skipped when the toggle is off (missing row defaults to on) | `frontend/src/pages/SettingsPage.tsx` (`notificationPreferencesApi`), `handler/notification_preferences_handler.go`, `service/task_service.go` (`maybeSendTaskAssignedEmail`) |
| /privacy: "Email is delivered by a service called Resend" | `Mailer` is backed by the Resend HTTP API | `mailer/resend.go` (`resendMailer`, `resendEndpoint`) |
| /privacy: "The 'Sign in with Google' button on the log in and sign up pages comes from Google, so Google can see that your browser asked for it there" | Only the Google Identity Services script is loaded from Google's domain (`accounts.google.com/gsi/client`); the fonts are self-hosted from `/fonts/`, so no Google Fonts request is made | `frontend/src/components/GoogleSignInButton.tsx` (the only place that loads the script), `frontend/public/fonts/` |
| /privacy: "Your browser also remembers that you're signed in and a few display choices, like dark mode" | Auth token and theme/sidebar preference are kept in `localStorage`, nowhere else | `frontend/src/api/tokenStorage.ts`, `frontend/src/context/ThemeModeContext.tsx`, `frontend/src/hooks/useSidebarCollapsed.ts` |
| /privacy: "Export your family's tasks and expenses as CSV files from the Tasks and Expenses pages" | CSV export buttons on both pages, calling the export API | `frontend/src/pages/TasksPage.tsx`, `frontend/src/pages/ExpensesPage.tsx` (`exportApi`), `handler/export_handler.go` |
| /privacy: "Documents can be downloaded one at a time" | Only a single-document download route exists; no bulk/zip download | `handler/document_handler.go` (`RegisterRoutes`: `GET /documents/:id/download`, no bulk route) |
| /privacy: "You can delete tasks, expenses, and documents yourself, and a family's owner can delete a parent's profile" | Task/expense/document deletes require only non-viewer membership; parent delete requires the `owner` role | `handler/task_handler.go`, `handler/expense_handler.go`, `handler/document_handler.go` (`requireNotViewer`), `handler/parent_handler.go` (`DeleteParent`: `requester.Role != "owner"`) |
| /privacy: "You can delete your account in Settings. A family you're the only member of is deleted with it, along with its documents. In a family you share, what you added stays with the family, under another member, and you're removed from it. If you're a family's only owner, you'll be asked to make someone else an owner first. In a shared family, activity entries keep the name and wording they were written with" | Settings › Account › Delete account (email confirmation, plus current password if one is set) calls `DELETE /auth/me`. A family with no other members is deleted with its storage objects; in a shared family the user's tasks, expenses, documents, parents and invites are reassigned to another member (another owner first, else earliest-joined) and the membership is removed; references the user still holds in families they were removed from (families, parents, invites) pass to that family's earliest owner, else earliest member. All DB work is one transaction, with storage objects removed best-effort after commit, so a failed deletion changes nothing and is safe to retry. A sole owner of a family with other members is refused (409) before any write. Demo accounts can't delete (403). Caveat: the leaving member's expense split rows go with the membership (`expense_splits.member_id` ON DELETE CASCADE), so the copy says "what you added stays", never that shared expenses are untouched. Activity entries keep their snapshot text (`actor_name`, `subject_label`); in a sole-member family the log is deleted with the family; `actor_id` is set to null (`on delete set null`) | `frontend/src/components/settings/DeleteAccountDialog.tsx`, `handler/account_handler.go` (`DELETE /auth/me`), `service/account_service.go` (`DeleteAccount`, `SoleOwnerError`, `successorMember`), `repository/account_repository.go` (`DeleteAccount`: leaves, solo-family deletes, orphan reassignment, user delete), `supabase/migrations/20261028000000_add_activity_log.sql` (`actor_id ... on delete set null`) |
| /privacy: "There's no button yet for deleting a whole shared family" | No family-delete route is registered; only the sole-member case is removed, as a side effect of account deletion | `handler/family_handler.go` (`RegisterRoutes` has no family `DELETE`), `service/account_service.go` (`DeleteAccount`) |
| /privacy: "If you forget your password, Caretree emails a reset link that works once and expires after an hour" | Reset token is 32 random bytes, stored only as a SHA-256 hash, valid 1 hour, consumed by a single atomic update | `service/password_reset_service.go` (`resetTokenTTL = time.Hour`, `hashResetToken`, `Consume`), `frontend/src/pages/ForgotPasswordPage.tsx`, `frontend/src/pages/ResetPasswordPage.tsx` |
| /terms: "Money... Caretree doesn't move money, and settling up happens between you" | Balances are computed arithmetic over logged splits; no payment processor integration anywhere | `service/expense_service.go` (`GetBalances`), repo-wide search for `stripe`/`payment`, no hits |
| /terms: "Caretree stores it, shows it to your family, and puts some of it in the emails it sends" | A task's title goes out in its assignment email; a digest email's lines are built from activity entries carrying task titles, expense descriptions, and document names | `mailer/mailer.go` (`TaskAssignedEmail.TaskTitle`), `service/digest_service.go` (`describeActivity`, `sendDigest`) |
| /about: "React 19, TypeScript, and MUI, with a custom theme in light and dark" | Matches installed versions; a custom MUI theme with a light/dark mode toggle | `frontend/package.json` (`react ^19.2.8`, `@mui/material`, `typescript`), `frontend/src/theme/theme.ts`, `frontend/src/context/ThemeModeContext.tsx` |
| /about: "Go with Echo, in three layers... Services are unit-tested against mocked repositories" | `handler`/`service`/`repository` packages; service tests use generated repository mocks | `backend/api/go.mod` (`labstack/echo/v5`), `backend/api/internal/{handler,service,repository}`, e.g. `service/task_service_test.go` importing `test/mock/mock_repository` |
| /about: "Postgres and private file storage, both on Supabase. The browser never talks to either one directly" | API-proxied storage access, private bucket; `frontend/src/api/supabaseClient.ts` creates a Supabase client but nothing in the frontend imports it, so it's dead code, not a path the browser actually uses | `supabase/config.toml`, `backend/api/internal/storage/supabase.go` (only `Upload`/`Download`/`Delete`, no signed/public URL), `frontend/src/api/supabaseClient.ts` (unreferenced anywhere else in `frontend/src`) |
| /about: "The API issues its own signed tokens, so Supabase Auth isn't involved" | JWTs signed with the app's own secret via `golang-jwt`; no Supabase Auth call in the backend | `service/auth_service.go` (`IssueToken`, `jwt.NewWithClaims`) |
| /about: "A background job in the API clears it out after 24 hours" | `StartDemoCleanupScheduler` ticks every 30 minutes, calling `CleanupExpiredDemos` | `backend/api/internal/scheduler/democleanup.go`, wired in `cmd/server/main.go` |
| /about: "Another background job gathers each person's recent family activity into a daily or weekly email. If nothing happened, nothing is sent" | `StartDigestScheduler` ticks every 15 minutes; `sendDigest` returns early when there are no activity sections | `backend/api/internal/scheduler/digest.go`, `service/digest_service.go` (`sendDigest`), wired in `cmd/server/main.go` |

---

## 5. FAQ

**Is it free?**
Yes. Caretree is free to use, with no credit card required and no paid tier
today.

**Does my parent need an account?**
No. A parent is a profile your family keeps: their name, key info, tasks,
and documents. They never need an email or a password to be part of it.

**What about privacy for medical info?**
Covered above, under Privacy & trust: documents are private to your family,
and nothing is ever posted publicly.

**Can my spouse see it but not edit?**
Yes, with the viewer role. They join the same way anyone does, with your
invite code, and then an owner switches their role to viewer from the
Family page. After that, they can see every task, expense, and document,
but Caretree blocks them from changing any of it.

**Can I export my data?**
Yes. Export your family's tasks and expenses as a CSV any time, from the
Expenses and Tasks pages.

**What if a sibling won't use it?**
Caretree still works if it's just you keeping track, not the whole family
signed up on day one. When someone's ready, joining takes one invite code.

**Is this a medical record?**
No. The emergency card is a quick reference: allergies, medications, who to
call. Keep using your parent's actual doctors and medical records the way
you do today.

**Does it work on my phone?**
Yes. Caretree is a responsive web app, so it works right in your phone's
browser. A dedicated installable app isn't here yet.

---

## 6. CTA microcopy

**Primary, hero and final CTA (demo-first, per revision):**
- **Try the live demo.** No signup, drops a visitor straight into a seeded
  family. This is now the louder of the two buttons in both the hero and
  the final CTA band; render it as the contained/filled button, with
  signup as the outlined one beside it. Signed-in rule (applies wherever
  this CTA appears): starting a demo would replace the real session, so a
  signed-in visitor never sees this button or the reassurance line beside
  it, leaving **Go to Dashboard** as the only, filled button.

**Secondary, visible but quieter:**
- **Sign up free**, signed out. When signed in, this slot is where **Go
  to Dashboard** lives instead, promoted to the filled button once the
  demo CTA drops out.

**Loading state (unchanged, keep):**
- *Setting up your sample family…*

**Hero reassurance:**
- *No signup for the demo. It drops you straight into a sample family
  already mid-caregiving.*

**Final CTA:**
- Headline: **Your siblings are one code away.**
- Body: *Create your family's space, and invite whichever sibling is
  already keeping track in their head.*
- Reassurance: *Two minutes to set up. Your siblings can join as soon as
  you share the code.*

---

## 7. Self-review

**As a skeptical sibling who's never heard of Caretree:** the hero still reads
as about my actual situation, not workflow software, and now "Sound
familiar?" has nothing explaining itself either, it's just the chat, which
is a stronger beat than the earlier draft's half-explained quotes. Making
the demo the louder button matters more than it sounds: a sibling this
exhausted is not going to type in a credit card or even a password before
deciding whether this is worth their time, letting them touch the product
with zero commitment is the actual answer to their skepticism, not more
copy.

**As a recruiter skimming for 10 seconds:** the fairness section is still
the thing a generic "family organizer" clone wouldn't bother building, and
it's now the page's most honest section too, since it says up front what
the feature can't do (the invisible work) instead of overselling it. That
kind of self-aware restraint reads as engineering/product maturity, not just
copywriting.

**Three weakest lines remaining, and why (not invented, these made the final
cut and still have a flaw worth naming):**

1. "Each sibling signs up and joins with it in under a minute" (How it
   works, step 2). "Under a minute" is accurate for a fast typist with no
   typos, but it's still a small, breezy time-promise of exactly the kind
   cut everywhere else on this page. Left in because the alternative
   (dropping the time claim) makes the step read slower than it is.
2. The fairness section's last line ("that's usually enough to turn 'I feel
   like I'm doing everything' into something you can bring up directly")
   promises a social outcome Caretree's feature can't actually guarantee,
   only the visibility into it. It's honest about what the leaderboard
   shows, less honest about what fixes the actual family dynamic.
3. Reusing the tagline verbatim in both the Fairness headline and the
   footer is a deliberate choice (see §2), not a clean one. A visitor who
   reads the entire page start to finish, unlikely, but the kind of person
   who does this review, will notice the repetition before they notice it
   was intentional.

**Reread top to bottom, aloud:** nothing landed as a template line on this
pass. The closest calls were "Find it before you need it" (documents) and
"Catch up without six phone calls" (activity) — both kept because they name
a specific moment (needing a document in a hurry; being behind after a day
at work) rather than a generic benefit ("stay organized," "never miss an
update").

---

## 8. Page copy: /privacy, /terms, /about

Neither legal page below has been reviewed by a lawyer.

### /privacy

**Title:** Privacy, in plain language

**Intro:** Caretree holds things that matter: a parent's medications, who
paid for what, a scan of an insurance card. This page says what's kept,
where it lives, and who can see it.

*Last updated January 1, 2027*

**What Caretree stores**
- **Your account.** Your name, your email, and, if you set one, a
  scrambled (hashed) version of your password, never the password
  itself. If you sign in with Google, the ID Google gives your
  account.
- **What your family adds.** Parents and their key info (doctor,
  medications, allergies, insurance, emergency contact), tasks and
  notes, expenses and who owes what, and documents.
- **A record of activity.** Who added or finished what, and who
  joined, so your family can see it. An entry keeps the name of the
  thing even after the thing is deleted.
- **Email addresses you invite.** If you invite a sibling by email,
  their address is saved with your family.
- **Server logs.** When your browser contacts Caretree's server, the
  server's log records your IP address, your browser type, and the
  address it asked for.

**Where it lives**
Everything except files and server logs is in a Postgres database
hosted by Supabase. Files are in Supabase's private storage. There are
no public links to them: each download goes through Caretree's own
server, which first checks that you belong to that family.

**Who can see it**
Only people who've joined your family. Joining takes your invite code
and nothing else, so anyone you give it to can get in, and so can
anyone they pass it to. Viewers can see everything and change nothing.
Everyone in your family can see your name and email. I run the
servers and the database, so I'm technically able to see what's
stored too.

**The demo**
Each demo is its own sample family with made-up people, separate from
every real family. It expires after 24 hours, and the sample family,
its files, and its accounts are deleted soon after. If you turn your
demo into a real account, that account is kept. Please don't put real
medical details in it.

**Emails**
Caretree sends family invites, a note when a task is assigned to you,
and a digest if you ask for one. The digest is off until you turn it
on. It lists recent activity, which can include task titles, expense
descriptions, and document names. Change or turn off both the task
emails and the digest in Settings. Email is delivered by a service
called Resend.

**Ads and tracking**
None. No ads, no analytics, no tracking scripts, and nothing about your
family is ever sold. The "Sign in with Google" button on the log in and
sign up pages comes from Google, so Google can see that your browser
asked for it there. Your browser also remembers that you're signed in and a few
display choices, like dark mode.

**Taking a copy**
Export your family's tasks and expenses as CSV files from the Tasks and
Expenses pages. Documents can be downloaded one at a time.

**Resetting your password**
If you forget your password, Caretree emails a reset link that works once
and expires after an hour.

**Deleting things**
You can delete tasks, expenses, and documents yourself, and a family's
owner can delete a parent's profile. You can delete your account in
Settings. A family you're the only member of is deleted with it, along
with its documents. In a family you share, what you added stays with the
family, under another member, and you're removed from it. If you're a
family's only owner, you'll be asked to make someone else an owner first.
In a shared family, activity entries keep the name and wording they were
written with. There's no button yet for deleting a whole shared family.
To have one deleted,
[message me on LinkedIn](https://www.linkedin.com/in/chase-blodgett/)
and I'll do it by hand.

### /terms

**Title:** Terms, in plain language

**Intro:** Caretree is a free project built and run by one person,
Chase Blodgett. Using it means you're okay with what's on this page.

*Last updated January 1, 2027*

- **What Caretree is.** A shared place for a family to keep track of a
  parent's care: tasks, expenses, documents, and key info. It's free,
  and there's no paid tier today.
- **What it isn't.** It isn't a medical record, medical advice, or an
  emergency service. Keep using your parent's actual doctors and
  records. In an emergency, call your local emergency number.
- **Your account.** Use a real email address and keep your password to
  yourself. You're responsible for who you give your invite code to.
- **What you add is yours.** You keep ownership of everything your
  family puts in. Caretree stores it, shows it to your family, and
  puts some of it in the emails it sends, and that's all. Only add
  information you have the right to share, especially about your
  parent.
- **Fair use.** Don't use Caretree to break the law, to get into a
  family that isn't yours, or to disrupt it for other people. I can
  remove an account that does.
- **Money.** Balances are arithmetic on what your family typed in.
  Caretree doesn't move money, and settling up happens between you.
- **No warranty.** Caretree is an early, portfolio-stage project,
  offered as is. It may have bugs, go down, change, or shut down. As
  far as the law allows, there's no warranty and no liability for
  losses that come from using it. Keep your own copy of anything you
  can't afford to lose.
- **Changes.** If these terms change, this page changes, along with the
  date at the top.

### Links from the app

Not yet approved by Chase.

- **Signup, and the convert-demo dialog:** "By creating an account,
  you're okay with the terms. The privacy page says what's kept."
  ("terms" links to `/terms`, "privacy page" to `/privacy`, both
  opening in a new tab.)
- **Settings:** "The privacy page says what Caretree keeps and what
  deleting your account removes." ("privacy page" links to `/privacy`, in
  the same tab.)

### /about

**Title:** Why I built Caretree

**Story:** three visibly marked placeholders, dashed outline, held in
one `STORY_PLACEHOLDERS` constant:
1. `[Your story: the moment you saw a family, yours or another, trying
   to coordinate care and dropping something]`
2. `[Your story: what people were using instead, and where it broke]`
3. `[Your story: why you decided to build this]`

Below the placeholders, this paragraph is real copy, not a placeholder:
> Caretree isn't a hospital portal or a tool for professional
> caregivers. It's for the family doing this themselves, usually from
> different cities and around jobs, where the work tends to land on
> whichever sibling picks up the phone. It puts the tasks, the money,
> and the paperwork in one place everyone can see.

**How it's built**
> For the technically curious: Caretree is a React single-page app
> talking to a Go API, with Postgres and private file storage behind
> it.

- **Frontend.** React 19, TypeScript, and MUI, with a custom theme in
  light and dark.
- **API.** Go with Echo, in three layers: handlers for HTTP, services
  for the rules, repositories for SQL. Services are unit-tested against
  mocked repositories.
- **Data.** Postgres and private file storage, both on Supabase. The
  browser never talks to either one directly.
- **Sign-in.** Email and password, or Google. The API issues its own
  signed tokens, so Supabase Auth isn't involved.
- **The live demo.** Every visitor gets a freshly seeded family. A
  background job in the API clears it out after 24 hours.
- **The digest.** Another background job gathers each person's recent
  family activity into a daily or weekly email. If nothing happened,
  nothing is sent.

**Diagram**, between the lead line and the list. The caption, labels and
text equivalent are UI strings, not user-approved copy.
- **Caption:** "How the pieces of Caretree fit together."
- **Labels:** Browser (React single-page app); Go API, holding Handlers
  (HTTP), Services (Rules), Repositories (SQL) and Background jobs
  (Digest, demo cleanup); Supabase, holding Postgres and Private file
  storage; Resend (Email).
- **For screen readers, in place of the drawing:** "The React single-page
  app in the browser calls the Go API. Inside the API, handlers call
  services, and services call repositories. Two background jobs, the
  digest and the demo cleanup, call services too. Repositories query
  Postgres. Services use the private file storage and send email through
  Resend. Postgres and the file storage are both on Supabase."

**Links:** "See the code on GitHub" (https://github.com/chaseblodgett),
"Connect on LinkedIn" (https://www.linkedin.com/in/chase-blodgett/).

---

## 11. Metadata & social card

Strings for `<head>`: the description and canonical each public page sets,
and the Open Graph / Twitter card a link preview shows. Crawlers and link
unfurlers don't run JavaScript, so the `/` values live statically in
`frontend/index.html`; the other routes swap theirs in via
`hooks/useDocumentMeta.ts`, each page passing its own title and description.
Change a string here first, then in code.

**Site-wide (and `/`):**
- **Description** (the hero subhead, Option 1, verbatim): For siblings
  sharing care for a parent, Caretree puts tasks, expenses, and documents in
  one shared place everyone can see, so it's never a mystery who's actually
  carrying what.
- **`og:title` / `twitter:title`:** `Caretree · So no one sibling carries it all.`
- **`og:description` / `twitter:description`:** the description above.
- **`og:image:alt` / `twitter:image:alt`:** Caretree's wordmark above the
  line "So no one sibling carries it all." Beside it, the app shows
  three tasks with due dates, one for each of three siblings, and a $45
  copay split evenly between them.
- **Social card** (`og-image.png`, drawn by
  `frontend/scripts/render-og-image.mjs`): the tagline "So no one sibling
  carries it all.", then "Tasks, expenses, and documents in one shared
  place.", the description's own words.
- **`og:site_name`:** Caretree. **`og:locale`:** en_US. **`og:type`:** website.
- **Tab title:** plain "Caretree" (unchanged).

**Per route** (tab title is `"<Page> · Caretree"`; `og:title` and
`twitter:title` follow it, and `og:description` / `twitter:description` follow
the description):

| Route | Title | Description |
|---|---|---|
| `/about` | About | Why Caretree exists, who it's for, and how it's built: a React app talking to a Go API, with Postgres and private file storage on Supabase. |
| `/privacy` | Privacy | What Caretree keeps, where it lives, and who can see it. No ads, no analytics, no tracking scripts, and nothing about your family is ever sold. |
| `/terms` | Terms | Caretree's terms in plain language: a free project run by one person, not a medical record or an emergency service. What your family adds stays yours. |
| `/login` | Log in | Log in to Caretree to see your family's tasks, expenses, and documents in one shared place, or try the live demo without signing up. |
| `/signup` | Sign up | Create a free Caretree account and give your siblings one shared place for a parent's tasks, expenses, and documents. |

Each non-home description stays under 160 characters. The `/` one is the
subhead and runs 176, accepted so it matches the hero word for word. None
mentions an app store, an installable app, invite links, or HIPAA.
