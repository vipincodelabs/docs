## In short

- Authentication asks who you are. Authorization asks what you may do.
- The cookie carries a signed token, and the server keeps a session.
- 401 means "sign in". 403 means "the answer is no".

## Two questions, in this order

**Authentication** asks: who are you? **Authorization** asks: what may you do? Signing in answers only the first question. A customer with a perfect password still may not read your order list.

## What happens when someone logs in

```text
1. Browser sends email + password to POST /api/users/login
2. Payload compares the password with the stored hash
3. Payload saves a session on the user and creates a signed token (JWT)
4. The reply sets a cookie named payload-token (HTTP-only)
5. The browser sends this cookie with every later request
6. Payload checks the signature, finds the session, loads the user
7. req.user is ready → your access rules decide
```

Payload stores a slow, salted hash (PBKDF2, 600,000 rounds) and never the password itself. You do not write any of this code.

## Token, cookie and session

| Thing | What it is | Remember |
| --- | --- | --- |
| JWT | A signed note saying "this is user 7" | Signed, but **not secret**. Anyone who holds it can read it |
| Cookie | How the browser carries the note | HTTP-only means page scripts cannot read it |
| Session | A record on the server that the login is still valid | Deleting it ends the login at once |

Sessions are on by default (`useSessions: true`). If you turn them off, a stolen token works until it expires, even after a password change. Keep them on.

## Where does the user's role come from?

You could copy the role into the token with `saveToJWT: true`. Then no database lookup is needed, but the copy can be **old**. If you remove someone's rights at 10:00, their token may claim the old role until it expires.

Our shop loads the user and their roles from the database once per request. It costs a small query, and in return a change works on the very next click. The tests prove it: a role is removed, and the same token is refused immediately.

## CSRF: a request you did not mean to send

Browsers attach cookies automatically, even when another website starts the request. Payload defends you by checking where the request comes from. When `serverURL` is set, it is trusted automatically. Add other addresses to `csrf` only if you own them. `sameSite: 'Lax'` on the cookie adds a second layer.

## Two status codes

- **401**: I do not know who you are. Sign in.
- **403**: I know who you are, and the answer is no.

For a single document that you may not see because of a query rule, Payload answers **404**. That is good, because it does not reveal that the document exists.

## Build it

1. Sign in, then find `payload-token` in the browser tools under Application → Cookies.
2. Paste its value into a JWT decoder that runs on your own computer, and see that it is readable.
3. Type `document.cookie` in the console. The token is missing, because it is HTTP-only.
4. Draw the seven steps from memory.

## Check your work

You can explain why a role saved in `localStorage` gives no real protection.

## If you get stuck

| You see | What to do |
| --- | --- |
| A request is anonymous | In the Network tab, check that the `payload-token` cookie was sent |
| The user is known, but refused | Look at the access rule of that collection |
| Login works, but the next page forgets it | Use one address everywhere, not `localhost` and `127.0.0.1` |
