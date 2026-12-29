## Let managers delegate a limited permission

The reference baseline allows platform admins to manage memberships directly. This chapter is an **implementation exercise** for delegated invitations; a complete invitation service is not included in the reference files. Keep direct membership writes admin-only while building it.

Suppose Priya manages Green Studio and invites Sam as a viewer. Priya must not be able to invite Sam into Blue, create a platform admin, or modify Sam's unrelated memberships. A custom service should accept only the information necessary for this action.

## Design the invitation record

| Field | Purpose | Rule |
| --- | --- | --- |
| account | Destination workspace | Server validates manager authority |
| email | Intended recipient | Normalize consistently |
| role | Permission offered | Only editor or viewer in this first design |
| tokenHash | Digest of a random token | Hidden; never return in ordinary reads |
| expiresAt | Expiration time | Short, explicit lifetime |
| acceptedAt | Single-use marker | Set only by acceptance service |
| revokedAt | Cancelled invitation | Manager/admin can cancel through service |
| invitedBy | Actor for audit | Set from authenticated request |

Restrict the Invitations collection's generated create/update/delete operations to trusted administrative paths. A browser should call a narrow invite endpoint, not send arbitrary invitation documents to a privileged create operation.

## Sending an invitation, step by step

1. Authenticate the caller and load their fresh active user record.
2. Look up their current active manager membership in the destination account, or confirm platform-admin authority.
3. Validate and normalize the recipient email. Accept only `editor` or `viewer` for this first delegated flow.
4. Rate-limit invitations per actor/account and refuse an invalid destination.
5. Generate a cryptographically random, high-entropy token. Store only its hash in the database.
6. Save account, role, expiry, and server-derived actor in an invitation record.
7. Queue email after the record commits. Build the acceptance URL from your configured app origin.

The raw token belongs in the recipient's message. Do not log it, put it in analytics, or store it as a readable invitation field. An invitation is not a Payload password-reset token and not a signed-in session.

## Accepting an invitation

Require the recipient to sign in with a verified email that matches the invitation. New users need a separate controlled signup/verification flow or platform-admin onboarding; the baseline deliberately does not allow public signup.

```text
acceptInvitation(request, rawToken):                  ← design pseudocode
  authenticate recipient; load current active user
  hash token; start database transaction
  lock/re-read matching invitation
  reject expired, accepted, or revoked invitation
  require recipient's verified normalized email to match
  recheck current invitation policy and inviter authority
  create account/user membership using invitation's stored role
  mark invitation accepted with an atomic single-use condition
  append server-constructed audit event
  commit; return only success and the allowed account identifier
```

Use database locking, a conditional update, or another adapter-supported concurrency mechanism. “Check acceptedAt, then write” without an atomic guarantee can allow two concurrent acceptances. Keep the account/user uniqueness constraint as another line of defense. Test two simultaneous requests.

Decide explicitly how to handle an existing membership. A conservative rule is to return “already a member” and leave the existing role unchanged. Do not let an old viewer invitation downgrade a manager or an old editor invitation silently upgrade an existing viewer.

## A privileged write must have a narrow input

After the service independently authorizes the action, it may use an intentional privileged Local API membership write. Construct that data from the validated invitation and authenticated identity. Never use `{ ...requestBody }` with `overrideAccess: true`.

If you later allow managers to remove members or change roles, add another service. Recheck account authority, prevent removing the last required manager, prohibit granting platform roles, record the change, and handle concurrent requests safely.

## Build it

Implement the send and accept services against a development database. Test wrong recipient, expired token, reused token, revoked invitation, removed inviter permission, existing membership, and two concurrent acceptances.

## Check your work

Sam receives only the stored account role. Priya cannot grant Blue access or create a platform admin. A token works at most once, and no token appears in logs.

## If you get stuck

Keep the baseline admin-managed flow available while building invitations. Do not loosen the general Memberships collection to avoid writing the service. Authorization, token validation, and transactional single-use handling are all required before this extension is production-ready.
