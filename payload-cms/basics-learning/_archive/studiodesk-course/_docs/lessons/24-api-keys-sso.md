## People and integrations need different credentials

For a person using the browser, use the app's login/session flow. For a server integration, a dedicated service identity with an API key can be suitable. For organizational identity providers, use a reviewed custom authentication or SSO integration.

API key authentication is supported through `auth.useAPIKey`. The baseline leaves it disabled for human Users. If you enable it, audit access to the generated API-key fields and operations. A normal member must not be able to create or read a more privileged identity's key.

```text
Authorization: users API-Key YOUR_SERVER_SIDE_KEY
```

The auth collection slug is part of this header format. Keep keys in server-side secret storage. Do not embed one in a browser bundle or a public code example containing real credentials.

## Give a service only what it needs

Suppose a report exporter reads one account's projects. Create a dedicated identity and a viewer membership for that account. Do not reuse the platform admin's identity. Rotate the key, test revocation, record ownership, and limit where it may be used.

If you choose a separate `service-users` auth collection, explicitly extend the policy to recognize it. The current `actor` helper accepts only `users`, so a service identity in a different collection is denied until you implement the intended trust path. That is a deliberate boundary.

## Understand custom auth and SSO

SSO does not mean trusting an email string from a browser. A trusted integration must verify the identity provider's signed assertion/token, expected issuer, intended audience, expiry, and flow protections. Then it maps that identity to your app's user. Existing account permissions must still be checked locally.

Prefer a stable provider subject identifier for linking identities. Automatically linking an unverified email can allow account takeover. A provider login must not let the caller choose a platform-admin role in the callback payload.

A custom strategy is an extension point, not a complete SSO protocol implementation. Use an integration with a documented threat model and supported versions. Payload's official custom-strategy guide explains where strategy results connect to authenticated requests.

## MFA and sensitive actions

Do not promise built-in MFA behavior from the baseline config. If MFA is required, select and verify an identity provider or maintained implementation that supports it. Then test that admin sessions, recovery, API keys, and alternate login routes cannot bypass the requirement.

For particularly sensitive actions such as changing a platform role, consider re-authentication, an independent approval policy, and an audit record. Decide the requirement from your app's actual needs.

## Token data

`saveToJWT` can place selected fields into tokens. Use it only for information appropriate to be exposed to the token holder. Avoid storing account membership arrays as the sole permission authority: they can grow and become stale. Our reference performs fresh policy lookups instead.

## Build it

Write a service identity plan for a one-account report exporter. List its operations, credential owner, rotation method, and revocation test. Separately draw the trust boundaries of your preferred SSO flow before coding it.

## Check your work

The exporter cannot update projects or read another account. A successful provider login gives identity but no automatic platform privilege. Removing local membership removes account access.

## If you get stuck

Do not combine cookie, API key, and custom strategy behavior without testing which strategy is selected. Start with one method and add a second only when its identity and revocation behavior are clear.
