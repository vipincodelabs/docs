## In short

- Without an email adapter, messages appear only in your terminal.
- A reset link works once, and it ends all old sessions.
- Turn on email verification before a real launch.

## Email comes first

Password reset and verification need email. Without an adapter, Payload prints messages to the terminal. That is handy while you develop.

```powershell
npm install @payloadcms/email-nodemailer
```

```ts src/payload.config.ts
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

email: nodemailerAdapter({
  defaultFromAddress: 'shop@example.com',
  defaultFromName: 'My Shop',
  transportOptions: {
    host: process.env.SMTP_HOST,
    port: 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  },
}),
```

For serverless hosting, the docs prefer the smaller `@payloadcms/email-resend`.

## Forgot password

```text
POST /api/users/forgot-password   { "email": "..." }
   → email with a link that contains a token
POST /api/users/reset-password    { "token": "...", "password": "..." }
   → new password saved, all old sessions ended, user signed in
```

The default link opens the Admin Panel's reset page. Customers should see your shop instead, so change the email:

```ts src/collections/Users.ts (password reset)
auth: {
  forgotPassword: {
    expiration: 60 * 60 * 1000, // one hour, in milliseconds
    generateEmailHTML: (args) =>
      `<p>Reset your password: <a href="${appUrl()}/reset-password?token=${args?.token}">open this link</a></p>`,
  },
},
```

Then build `/reset-password`: read the token from the URL, ask for a new password, and send both to the endpoint. Payload limits how often one user can request an email, 15 seconds apart by default.

> Always show the same message: "If this address has an account, we sent an email." Otherwise your form tells strangers who your customers are.

## Verify new accounts

```ts src/collections/Users.ts (verification)
auth: {
  verify: {
    generateEmailHTML: ({ token }) =>
      `<p>Welcome! <a href="${appUrl()}/verify?token=${token}">Confirm your email</a></p>`,
  },
},
```

With `verify` on, a new user cannot log in until they open the link. Your `/verify` page sends `POST /api/users/verify/<token>`.

Two things change in our shop when you turn this on:

- The register form signs people in right away. That will now fail, so show "Check your email" instead.
- Users you create in scripts need `_verified: true`, or they cannot log in. Update the seed and the test helper.

Verification is off in the example, so you can run it without an email service. **Turn it on before a real launch.**

## Too many wrong passwords

`maxLoginAttempts: 5` and `lockTime` lock an account for ten minutes. This slows down guessing against **one** account. It does not stop someone who tries one common password on thousands of accounts. For that, add a rate limit by IP address at your host or proxy. Payload 3 does not include one.

## Build it

1. Add the email adapter, or read the emails in your terminal.
2. Build the reset page and reset a password.
3. Use the same link a second time.
4. Turn on verification and fix the register form and the seed.

## Check your work

The second use of a link fails. The old password no longer works, and a second browser that was signed in is signed out.

## If you get stuck

| You see | What to do |
| --- | --- |
| The link points to `localhost` | `APP_URL` is wrong in production |
| No email arrives | Check the server log, then the spam folder, then your sender domain |
| A new user cannot log in | With `verify` on, they must open the link first. Scripts set `_verified: true` |
