## Improve performance with evidence

Measure a slow request before changing architecture. Count database queries, inspect their filters, compare response size, and record time spent in external services. Common improvements include bounded pagination, low relationship depth, appropriate indexes, and moving email/report work to jobs.

The reference policy intentionally uses fresh authority queries. Optimize duplicate reads within one request if needed, but avoid global permission caches without invalidation. An account-agnostic cache key can expose one user's data to another even if the original query was authorized.

```text
Public content cache: key by page, locale, and publication state.
Private project cache: include identity/authorized scope and revocation policy.
Simplest first version: do not publicly cache private project responses.
```

Protecting a response at creation time does not protect a later shared cache hit. Review CDN, application, and browser cache behavior together.

## Keep a small operations dashboard

Track error rate, slow requests, login failures/lockouts, queue age and failures, database connections, disk/storage growth, email delivery failures, and backup success. Define who receives an alert and what action they should take.

Audit privilege changes separately from general debug logs. Record who changed which membership and when. Restrict audit record writes to server-controlled paths and limit read access to authorized operators. Design retention around your actual operational needs.

## Rehearse restoration

1. Choose a recovery point objective: how much recent data can you afford to lose?
2. Choose a recovery time objective: how long can restoration take?
3. Back up the database and account for object storage separately.
4. Restore to an isolated environment using a compatible application version.
5. Verify users, memberships, projects, attachments, and migrations.
6. Record the actual restore time and any missing dependency.

Keep restored environments from sending real emails, accepting production traffic, or running dangerous scheduled tasks. A database snapshot alone does not include every object-store file or external service setting.

## Upgrade deliberately

Record installed Payload and related package versions. Read release notes and security guidance for that exact upgrade. Upgrade compatible Payload packages together according to the release instructions, regenerate artifacts, review migrations, and run the auth lab on staging.

Check session/token compatibility after auth-related upgrades. A previously issued token may require replacement after a security-format change. Decide whether a planned forced sign-in is needed and verify it instead of promising uninterrupted sessions.

## Build it

Measure one slow list request, make one justified improvement, and compare results. Restore a backup into a separate database. Write an upgrade checklist with the exact permission and session tests you will rerun.

## Check your work

The measured request improves without weakening account isolation. A restored app can log in and read the expected records. The next operator can find your recovery and upgrade steps.

## If you get stuck

If query time is low but a response is slow, inspect hooks and network calls. If a restored database looks correct but files fail, inspect object storage and credentials. If a cache makes a demotion ineffective, disable it until its revocation design is sound.
