## In short

- Every login is its own session, so a phone and a laptop have two.
- Changing a password ends the other sessions.
- All tabs of one browser share one login.

## One person, many logins

Each login creates its own session. A customer with a laptop and a phone has two. Logging out on one does not touch the other.

```ts src/components/SignOut.tsx (both kinds of logout)
// This device only
await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })

// Every device
await fetch('/api/users/logout?allSessions=true', { method: 'POST', credentials: 'include' })
```

A "Sign out everywhere" button is one line of code, and customers appreciate it.

## What ends a session?

| Event | Result in Payload 3.97 |
| --- | --- |
| Time runs out | Login ends after `tokenExpiration`, two hours in our shop |
| Logout | This session ends |
| Logout with `allSessions=true` | All sessions of this user end |
| User changes their own password | The current session stays, all others end |
| Admin changes a user's password | All of that user's sessions end |
| Password reset by email | All old sessions end, one new session starts |
| `active` set to false | The session still exists, but **our** rules refuse it |

Our tests cover logout, logout everywhere, changing the password, and disabling a user.

## Tabs share a cookie

All tabs of one browser use the same cookie. If you sign in as the owner in one tab and as a customer in another, both tabs become the customer. To test two people at once, use a private window or a second browser profile.

## Staying signed in

`tokenExpiration` is in seconds, while `lockTime` is in milliseconds. Mixing them up is easy. A short time is safer, a long time is more comfortable. To extend a login while someone is active, call the refresh endpoint before it expires. For the Admin Panel, set `admin.autoRefresh: true`.

## Separate collections for staff and customers?

Payload allows several collections with `auth`. Each has its own endpoints, such as `/api/customers/login`. Two collections make sense when the groups have very different fields or rules.

If you do it, remember that user 7 in `customers` is not user 7 in `staff`. Check `req.user.collection` as well as the ID. Both also share the same cookie name, so one browser still holds one login. For most shops, one collection with a `type` is easier to keep correct.

## Build it

1. Add a "Sign out everywhere" button to the account page.
2. Sign in on two browsers and use it.
3. Change your password in one browser and refresh the other.
4. As the owner, disable a customer who is signed in, then refresh their account page.

## Check your work

The second browser is signed out in steps 2 and 3. In step 4 the customer can no longer read their orders.

## If you get stuck

| You see | What to do |
| --- | --- |
| A signed-out browser still shows data | It is an old page. Reload, then check that `/api/users/me` returns a `null` user |
| You became another user in every tab | Tabs share a cookie. Use a private window for the second person |
| Logins last far too long or too short | `tokenExpiration` is in seconds, `lockTime` in milliseconds |
