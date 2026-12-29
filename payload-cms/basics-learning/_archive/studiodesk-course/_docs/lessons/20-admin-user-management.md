## Give access without sharing a login

Suppose Ravi owns Green Studio and asks Priya to manage projects. The platform admin should create Priya's own user identity, then grant a membership in Green Studio. Priya keeps a personal login. Her membership determines what she can do in that account.

## Baseline workflow in the Admin Panel

1. Sign in as the platform admin.
2. Create the Green Studio account with a unique slug.
3. Create Priya in Users. Keep global `role` as `member` and `active` enabled.
4. For local learning only, use a unique temporary password. Production onboarding should use a secure invite/password-setup flow, not a shared password.
5. Create a Membership linking Priya and Green Studio.
6. Choose `manager`, `editor`, or `viewer`, then leave membership `active` enabled.
7. Have Priya sign in through the frontend in a separate browser profile.

A manager membership permits project/task creation and updates in that account in our baseline. It does not grant Admin Panel entry, global user editing, or direct membership administration. The invitation extension adds a controlled way for managers to delegate access.

## Change and remove permission

To reduce Priya's access, change her membership to viewer. To remove only Green access, disable or delete that membership. To disable her across the whole application, set Users.active to false. Our policy checks current state, so each change affects the next protected request.

Use separate named accounts for human administrators. A shared admin login makes it difficult to know who changed a permission. For production, record permission changes in an audit service with actor, target, account, old role, new role, and timestamp. The baseline does not yet implement that audit collection.

## Protect sensitive administration

Before launching, add a reviewed policy for the last active platform admin. Prevent accidental removal of all administrators, and define a trusted recovery process. The reference file does not claim to solve last-admin concurrency; a complete solution needs transaction-safe checks or a protected service.

Admins creating a user do not need to know or retrieve that person's existing password. For a forgotten password, use the recovery flow. Avoid changing someone else's identity as a shortcut for granting account access.

## Build it

Create Priya as a viewer, confirm she cannot edit, then change her membership to editor and retry without a fresh login. Finally remove only her Green membership while leaving her Blue viewer membership active.

## Check your work

Priya can read and edit only according to the current membership. Removing Green membership leaves Blue access intact. Priya cannot create another user's membership through the generated API.

## If you get stuck

If setting `role: member` does not grant project access, that is expected: a membership is also required. If a manager can change global roles, your policy has mixed account permissions with platform administration.
