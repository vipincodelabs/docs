## “Multiple users” can mean three things

| Requirement | How we handle it |
| --- | --- |
| Many different people use the app | Each gets a separate Users document and session |
| One person works in many accounts | One identity, several Memberships documents |
| One person uses a laptop and phone | Separate sessions for the same identity |

These do not require one auth collection per person or per account. Our single Users collection covers all of them.

## Same browser versus separate browsers

Cookies are shared across tabs for the same applicable cookie scope. If you sign in as Priya and then as Ravi in another tab using the same auth cookie, the browser's later cookie state affects both tabs. Do not expect each tab to have an independent login.

For manual testing, use separate browser profiles or a private window. For account switching, keep the same user identity and change the selected account. Every request must check membership in that account; the dropdown selection itself grants nothing.

After switching accounts or logging out, clear cached project lists and any pending selections. Otherwise the interface may display old records even when the server correctly denies the next request.

## Multiple auth collections

Separate Staff and Customers collections can make sense when they have different lifecycle or security policies. Configure which auth collection is allowed to authenticate into the Admin Panel through `admin.user`. Auth endpoints follow the collection's slug.

Check `req.user.collection` as well as `req.user.id` in shared policies. User ID 7 in one collection is not necessarily user ID 7 in another. Our reference helper accepts only the `users` identity collection.

Separate auth collections alone do not guarantee independent simultaneous logins in one browser. Cookie naming, scope, authentication strategy precedence, and origin design all matter. Test the exact configuration for your release before promising that behavior.

## Sessions on different devices

Keep `useSessions: true` for this project. Test a normal logout on the laptop while the phone remains signed in. The current operations guide also documents an all-sessions logout option:

```js
await fetch('/api/users/logout?allSessions=true', {
  method: 'POST', credentials: 'include',
})
```

Check that the installed version supports this behavior. Do not claim immediate revocation until a previously authenticated request from the other device actually fails.

## Build it

1. Sign in as different people in two browser profiles.
2. Give one person memberships in both accounts and switch between them.
3. Sign in as one person on two devices and compare single-session and all-session logout.
4. Remove one membership without signing the person out globally.

## Check your work

Membership removal blocks only that account on the next protected request. The person's other account remains usable. Account switching never makes another user's identity appear.

## If you get stuck

If both test tabs suddenly show the same user, inspect shared cookies. If a revoked user can still see old content without a network request, clear frontend cache and test the server separately.
