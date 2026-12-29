## In short

- Payload already has the login endpoints. You build only the forms.
- Never store the token yourself. The cookie does the work.
- Protect the data on the server, not only the page.

## The endpoints already exist

| Action | Request |
| --- | --- |
| Register | `POST /api/users` |
| Log in | `POST /api/users/login` |
| Who am I? | `GET /api/users/me` |
| Extend the login | `POST /api/users/refresh-token` |
| Log out | `POST /api/users/logout` |

Your work is only the form.

<!-- include: examples/shop/src/components/AuthForm.tsx -->

Notice what the form does **not** do. It does not save the token anywhere. The cookie arrives with the response, and the browser keeps it.

The error for a wrong login is the same for "unknown email" and "wrong password", so a stranger cannot find out who has an account. (Public registration can still reveal this when an email is taken. Email verification and rate limits reduce the damage.)

## A safe "send me back" link

After login we return people to the page they wanted. The address comes from the URL, so it cannot be trusted:

<!-- include: examples/shop/src/app/(frontend)/login/page.tsx -->

Without the check, a link such as `/login?next=//evil.com` would send your customer to a fake shop right after signing in. This is called an **open redirect**.

## Protecting a page on the server

<!-- include: examples/shop/src/app/(frontend)/account/page.tsx -->

`payload.auth({ headers })` reads the cookie and gives you the user or `null`. The page then queries **as that user**. The redirect makes the page friendly. The access rule makes it safe.

> Do not rely on Next.js middleware or a layout as your only check. A page, a server action and an API route can each be reached on their own. Check where the data is read.

## Logging out

<!-- include: examples/shop/src/components/SignOut.tsx -->

The server ends the session and clears the cookie. The full page load afterwards removes private data that React still holds in memory.

## Build it

1. Add the form, the login page, the account page and the sign-out button.
2. Register, sign out, sign in again.
3. Visit `/account` while signed out.
4. Try `/login?next=//example.com` and sign in.

## Check your work

You land on `/account`, not on the other website. After signing out, the Back button does not show working private data.

## If you get stuck

| You see | What to do |
| --- | --- |
| Login works, but the next request is anonymous | The site and `APP_URL` differ, for example `127.0.0.1` and `localhost` |
| The cookie is never saved | `secure: true` needs HTTPS. Current browsers make an exception for `localhost` |
| You land on the wrong page after login | Only paths on your own site are accepted in `next` |
