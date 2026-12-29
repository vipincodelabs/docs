## Finish in milestones

Build the baseline first. Then choose extensions. You have completed a milestone only when the allowed behavior works and the forbidden behavior fails. Keep a short evidence log for your own review.

## Milestone 1: working foundation

Complete chapters 01–06. Generate a blank app, connect a development database, understand the config, and create early project records. Save the lockfile and identify the installed versions.

**Proof:** the app starts from its README, the Admin Panel loads, and a valid project saves. Invalid input is rejected.

## Milestone 2: account-safe core

Integrate the five final collections and shared policy from chapters 16–21 into a fresh development app or a reviewed migration of your early app. Bootstrap the first platform admin before exposing the empty database publicly.

Create Green Studio and Blue Studio, then create a manager, editor, and viewer. Give one person a membership in both accounts.

**Proof:** direct ID reads, list filters, updates, bulk operations, and relationship population cannot cross account boundaries. Role changes do not persist for a member. A task cannot point to another account's project.

## Milestone 3: usable frontend

Build login, logout, current-user display, account selector, project list, project creation, and task completion. Include loading, empty, success, and error states. Members use the frontend; platform admins use the Admin Panel for user/membership administration.

**Proof:** a new editor can complete the journey without entering the Admin Panel. A viewer cannot persist a change through a crafted request. Account switching clears old displayed state.

## Milestone 4: complete auth handling

Configure real development/staging email and implement recovery screens. Test verification if enabled. Decide and test multi-device logout and stolen-session response. Complete the chapter 25 auth matrix.

**Proof:** reset links work, invalid/reused tokens fail, removed memberships affect the next request, and sensitive tokens do not appear in logs.

## Milestone 5: delegated invitation extension

Implement chapter 22's Invitations collection and send/accept/revoke services. Use restricted role choices, verified recipient matching, hashed random tokens, transaction-safe single-use handling, and audit events. Add safe email delivery retries.

**Proof:** a Green manager can invite an editor or viewer only into Green. Concurrent acceptance creates at most one membership. An old invitation cannot silently change an existing role.

## Milestone 6: content and integration extensions

Choose optional features from chapters 07–14 and 27–28: public settings, articles with drafts, public media, translated content, preview, SEO/search, or a background report. Add each separately and rerun the relevant access tests.

**Proof:** public readers see only published public content, private search results do not leak, and private file URLs stay protected. Do not require every optional provider integration for your first launch.

## Milestone 7: staging and release readiness

Create a migration-first workflow, isolated environments, durable storage, a controlled migration runner, and a clean production build. Run the deployed-origin auth lab. Restore a backup in isolation and practice a compatible rollback.

**Proof:** you can deploy from a known commit, explain the database migration state, and recover using documented steps.

## Build it

Complete the milestones in order, keeping evidence for each checkpoint. Then demonstrate the final app with this sequence:

1. Admin creates Green Studio and gives Priya an editor membership.
2. Priya signs in and creates a project with a task.
3. A viewer reads the project and fails to update it through a direct request.
4. Priya attempts to open a Blue project ID and receives no private data.
5. Admin changes Priya to viewer while she remains signed in.
6. Priya's next edit fails; her read still works.
7. Admin removes only Green membership; Priya's Blue membership remains usable.
8. If you completed invitations, show one valid invite and one replay rejection.

## Check your work

Your project README explains setup, environment names, admin bootstrap, permissions, migrations, tests, deployment, and recovery. The evidence log includes actual outcomes rather than just screenshots of buttons.

## If you get stuck

Return to the smallest incomplete milestone. A working baseline with proved boundaries is a better foundation for the next extension than an unfinished combination of every optional service. Keep the next task small enough to verify in one sitting.
