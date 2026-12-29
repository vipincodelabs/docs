## Two questions, in order

**Authentication** asks “Who is making this request?” **Authorization** asks “What may that person do?” Signing in successfully does not mean someone may read every project or manage other users.

Consider Priya, an editor at Green Studio. Her password proves her identity. Her membership gives her permission to edit Green projects. Neither fact gives her permission at Blue Studio.

## Follow a login

```text
1. Browser sends email + password over HTTPS.
2. Payload checks the credentials using its password system.
3. Successful authentication establishes a session/token.
4. The REST login response sets an HTTP-only cookie.
5. Browser includes that cookie on later requests.
6. Payload authenticates the request and sets req.user.
7. Our policy loads current user status and account membership.
8. The collection rule filters or rejects the requested operation.
```

Use Payload's password operations. Do not add your own plain-text password field, encryption scheme, or “remember password” storage. Passwords should never be included in logs or returned as profile data.

## Token, cookie, and session are different things

A JWT is a signed token. Its signature detects modification; it does not make its contents private. A cookie is one way for a browser to carry a token. HTTP-only means page JavaScript cannot read that cookie. It does not make unsafe JavaScript harmless or replace CSRF protection.

A server session allows the server to track and revoke a login. The current auth docs support sessions through `useSessions`. Our reference explicitly enables it. If you deliberately choose stateless JWTs, ending browser cookie storage is not the same as invalidating a copied token. Test revocation for your installed release.

For sensitive permissions, our app reads the current user and memberships from the database. A role copied into token data can become stale after demotion. Re-reading current authority makes the next protected operation follow the new policy.

## One request in detail

| Stage | Green editor asks for a Blue project | Decision |
| --- | --- | --- |
| Credentials | Cookie belongs to Priya | Identity accepted |
| User state | Priya is active | User can use the app |
| Membership | No Blue membership | No Blue account permission |
| Collection read | Query constrained to allowed accounts | Blue document unavailable |

This is a successful authentication followed by a denied authorization. Showing “You are logged in” is compatible with refusing the document.

## Build it

1. Draw the eight-step login flow without looking at the list.
2. Write down what happens when the cookie is missing, expired, or modified.
3. Explain what happens when a membership is removed while the browser stays open.
4. List information you would refuse to place in a JWT: passwords, reset tokens, and secrets are good starting points.

## Check your work

You can explain why storing a role in localStorage cannot grant real access. You can distinguish a session revocation problem from an account-permission problem.

## If you get stuck

Look at one HTTP request at a time in browser DevTools. Ask whether it sent a cookie, whether the server recognized the user, and which collection rule ran. Avoid debugging every layer at once.
