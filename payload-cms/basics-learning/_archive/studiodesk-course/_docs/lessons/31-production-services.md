## Prepare the dependencies before launch

An app build is only one part of deployment. StudioDesk also needs a durable database, file storage for uploads, working email, a secret store, and a process for jobs. Name an owner and a failure response for each dependency.

| Service | Production decision | Proof before launch |
| --- | --- | --- |
| Database | Backups, TLS, connection limits, migration owner | Restore a backup to a separate database |
| Object storage | Separate public and private access policies | Signed-out direct-URL test |
| Email | Verified sender and provider credentials | Reset/verification email arrives with correct link |
| Secrets | Host-managed server secrets | No credential in generated browser assets or logs |
| Jobs | Worker execution and retry policy | A failed task retries safely |
| Application origin | Stable HTTPS URL | Correct redirects and auth cookie behavior |

## File storage

Local disk is useful during development. Many application hosts use temporary filesystems or multiple instances. Use durable object storage for production uploads unless you deliberately manage a persistent shared filesystem.

Choose a supported Payload storage adapter and configure only the necessary collections. For private attachments, combine document authorization with private delivery. A public CDN URL can bypass your intended policy if the storage design does not protect the file itself.

Use short-lived, account-authorized download links where appropriate. Avoid caching an authorized private download as a public response. Re-test file access after changing a storage adapter or CDN configuration.

## Cookie, CORS, and CSRF policy

Keep the frontend and API on the same origin where practical. Use HTTPS and secure cookies in production. Decide `sameSite` and cookie domain based on the actual browser request flow. Do not weaken cookie settings simply to make a cross-origin request appear to work.

For a separate frontend origin, explicitly configure the trusted origin lists required for credentialed CORS and Payload's CSRF protection. A wildcard is not a suitable replacement for a precise credentialed-origin policy. CORS governs browser behavior; it does not authorize server-to-server calls.

Test login, logout, refresh, reset, and a state-changing request from the real deployed browser origin. Test an untrusted origin as well. An HTTP-only cookie reduces token theft through direct JavaScript reads, but injected JavaScript can still act as the user, so prevent unsafe rendering and protect write requests.

## Narrow trusted operations

Search all server code for `overrideAccess: true`. Each occurrence should have an independent authorization reason, server-constructed inputs, and an identified caller. The reference's policy lookups and bootstrap script have explicit reasons; a generic endpoint forwarding request data does not.

## Build it

Fill in the service table for your staging deployment. Send a real recovery email, download a private file while signed out, inspect cookie flags, and test storage durability across a redeploy.

## Check your work

Reset links point to the deployed app, files survive a release, private bytes stay private, and secrets remain server-only. The auth lab passes on the deployed origin.

## If you get stuck

If a cookie works locally but not in staging, inspect scheme, site, domain, origin, and forwarded-host setup. If private files become public, inspect the bucket/CDN independently from collection access.
