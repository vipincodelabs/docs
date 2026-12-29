## Use the generated auth endpoints

These browser helpers run on your StudioDesk frontend. For the `users` auth collection, the base path is `/api/users`. Send credentials over HTTPS in production. Do not save the returned token in localStorage for this cookie-based flow.

```js
async function signIn(email, password) {
  const response = await fetch('/api/users/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!response.ok) throw new Error('Unable to sign in. Check your details.')
  const result = await response.json()
  return result.user
}

async function currentUser() {
  const response = await fetch('/api/users/me', {
    credentials: 'include', cache: 'no-store',
  })
  if (!response.ok) return null
  const result = await response.json()
  return result.user ?? null
}

async function signOut() {
  const response = await fetch('/api/users/logout', {
    method: 'POST', credentials: 'include',
  })
  if (!response.ok) throw new Error('Sign-out failed. Please retry.')
  // Clear displayed profile/project state after the server confirms logout.
}
```

`/me` tells the UI about the current identity. Its response is not a replacement for collection authorization. Our protected endpoints also check fresh user status and memberships.

## Protect the server operation

In a Payload endpoint, the request already has Payload's authentication context. Do not trust a browser-submitted `userID` or `role` as identity.

```ts
// Inside a Payload endpoint handler.
if (!req.user) {
  return Response.json({ error: 'Sign in required.' }, { status: 401 })
}
const result = await req.payload.find({
  collection: 'projects',
  user: req.user, req, overrideAccess: false,
  limit: 20, depth: 0,
})
return Response.json(result, {
  headers: { 'Cache-Control': 'private, no-store' },
})
```

The complete endpoint in chapter 26 adds the fresh active-user check. For server-rendered pages, authenticate the incoming request on the server, pass that identity into data operations, and return only the fields the page needs. A browser redirect to `/login` is a convenience; it does not secure a separate API route.

## Build it

Use an email input and a password input with suitable autocomplete values (`username` and `current-password`). Submit to `signIn`, disable duplicate submissions while waiting, show a plain error, and clear the password input after failure. After success, request the project list. Treat network errors separately from an empty list.

Keep login and API on the same origin at first. A separate frontend origin introduces credentialed CORS, cookie site rules, and CSRF configuration. Chapter 31 covers that decision.

## Check your work

Login succeeds with valid credentials, refresh keeps the session, incorrect credentials show a useful error, and logout prevents a later protected read. Test a private window as well.

## If you get stuck

Inspect `Set-Cookie` on login and the cookie on the next request. Secure cookies require HTTPS outside local development. Cross-origin fetches need correct server configuration as well as `credentials: 'include'`.
