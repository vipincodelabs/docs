## Treat recovery as an auth feature

Password recovery and email verification establish important trust. Use Payload's built-in operations rather than inventing reset tokens. Configure a working email adapter and a trusted app origin before enabling verification in the Users auth settings.

The following browser calls target the Users collection. Build your own forms around them, handle non-success responses, and do not display raw tokens in the interface.

```js
async function requestPasswordReset(email) {
  const response = await fetch('/api/users/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  // Show the same outward message for known and unknown emails.
  // Still handle rate limits or a delivery outage through a safe retry flow.
  return response.ok
}

async function resetPassword(token, password) {
  const response = await fetch('/api/users/reset-password', {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  })
  if (!response.ok) throw new Error('This reset link is invalid or expired.')
}

async function verifyEmail(token) {
  const response = await fetch(`/api/users/verify/${encodeURIComponent(token)}`, {
    method: 'POST', credentials: 'include',
  })
  if (!response.ok) throw new Error('This verification link could not be accepted.')
}
```

The exact endpoint behavior is documented under [Authentication Operations](https://payloadcms.com/docs/authentication/operations). A verification token and a password-reset token serve different purposes. Never substitute one for the other.

## Turn verification on deliberately

Add `verify: true` inside `Users.auth` after testing delivery. Provide a production email adapter and `serverURL`. Test the generated email links through a real mailbox. For a custom frontend, configure the auth email templates to send users to your verification/reset screens, which call the operations above.

Do not allow members to set `_verified`, hidden token fields, or other auth-system state through a custom profile endpoint. Define an email-change policy: a verified old address does not prove ownership of a new address. Test your installed version's behavior and add re-verification or a controlled change service before using verified-email matching for invitations.

## Lockouts and abuse

The reference sets a failed-login limit and lock time. That helps with repeated password guesses. It does not replace rate limits across IPs, accounts, reset requests, and invitations. Avoid an error message that reveals whether an email exists. Give a legitimate user a clear recovery route.

## Revoke the right thing

| Event | Application response |
| --- | --- |
| Remove one account membership | Next protected account query is denied |
| Disable the user | Fresh active check denies app operations; new login is refused |
| Sign out one device | End that login session and clear its cookie |
| Suspected stolen login | Revoke relevant sessions and investigate; test copied-token rejection |
| Change password | Verify the installed release's other-session behavior; do not assume it |

With stateless JWTs, a copied token may remain valid until expiry. Our reference chooses sessions, but you still need to test the actual revocation behavior of your installed release. Clearing frontend state alone is not revocation.

## Build it

Request a reset, accept it, retry the token, and confirm the old password fails. Verify a new email, test an expired link, and test lockout recovery. Keep a second device signed in while testing password change and all-session logout.

## Check your work

Recovery does not expose tokens or email existence through your UI. The new password works. Expired/reused tokens fail according to the operation's rules. Removed account permission takes effect independently from session logout.

## If you get stuck

A successful reset request with no email may indicate a provider or template problem. A localhost link in a real email usually points to a wrong app-origin configuration. Do not return the Local API's reset token to the browser as a workaround.
