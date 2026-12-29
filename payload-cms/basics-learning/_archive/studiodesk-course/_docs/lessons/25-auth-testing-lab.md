## Make a small test world

Create two accounts, one platform admin, one Green manager, one Green editor, one Green viewer, one Blue viewer, and one inactive member. Give one person memberships in both accounts. Create a project and a task in each account. Use separate browser profiles for different identities.

Run this lab after integrating the reference core and repeat it after adding plugins, custom endpoints, invitations, or caching. Test through REST and GraphQL, and through Local API calls with explicit user context and `overrideAccess: false`.

## Test the data, not only the HTTP code

Some reads may return an empty list or a not-found response to avoid revealing whether a forbidden record exists. Forbidden field updates may be stripped rather than rejecting the whole request. Check which records and fields were actually returned or persisted.

| Test | Actor | Expected evidence |
| --- | --- | --- |
| Read projects without a cookie | Anonymous | No private project data |
| Create a Green project | Green editor | Allowed |
| Create a Green project | Green viewer | No new record |
| Read a guessed Blue project ID | Green editor | No Blue document |
| Change a Blue project by ID | Green manager | Stored Blue project unchanged |
| Send account filter for Blue | Green viewer | No Blue records |
| Change own global role to admin | Member | Stored role remains member |
| Change own active flag | Inactive or active member | No self-reactivation or privilege change |
| Create a membership directly | Member | No new membership |
| Move a Green project into Blue | Green editor | Stored account unchanged |
| Create a Green task linked to Blue project | Green editor | No mismatched task |
| Enter Admin Panel | Member | Denied |
| Populate users through relationships | Viewer | No private profile/credential data |
| Bulk update without a specific ID | Editor | Only allowed account records can change |
| Use old session after membership removal | Former member | Removed account data unavailable |

## Use a direct request

Run this from a signed-in member's app browser console using their own actual user ID. It must not change the stored role.

```js
async function trySelfPromotion(myUserID) {
  const response = await fetch(`/api/users/${encodeURIComponent(myUserID)}`, {
    method: 'PATCH', credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'admin', active: true }),
  })
  console.log('HTTP status:', response.status)
  // Verify the persisted role separately as the test admin.
}
```

Never run destructive experiments against real customer data. Use a development database with known fixtures.

## Test sessions and recovery

1. Sign in, log out, then repeat the protected request.
2. Compare one-device logout with all-session logout on two devices.
3. Disable a user while their screen stays open; trigger a fresh API request.
4. Reset a password, retry the reset token, and test the old password.
5. If verification is enabled, test unverified login and email change.
6. If API keys are enabled, revoke one and retry it.

## Build it

Run the matrix above, then extend it to each feature you add. Record the stored data after write attempts and keep the requests repeatable.

Invitations need wrong-recipient, expiry, replay, concurrent acceptance, role escalation, and revoked-inviter tests. Search must not return private titles or snippets. Attachments need signed-out direct-URL tests. Preview must not expose drafts. Webhooks and jobs must not accept caller-chosen privileged data.

## Check your work

Save a small evidence table with actor, request, expected result, actual result, and the persisted state. All unauthorized cases deny access or leave forbidden state unchanged. Allowed cases still work.

## If you get stuck

Classify a failure before fixing it: identity, stale authority, document scope, field protection, relationship validation, storage delivery, or custom service bypass. Add a focused regression check for the failing boundary rather than just hiding the affected button.
