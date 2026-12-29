## In short

- Measure first, then change one thing.
- A backup counts only after you have restored it.
- Update all Payload packages together, to the same version.

## Keep it fast

Measure first. Open the Network tab or your host's logs and find the slowest request. The usual causes, in order:

1. **Too much depth.** `depth: 2` on a list of 50 products loads hundreds of documents. Use 0 or 1.
2. **Too many fields.** Use `select` for lists.
3. **A missing index** on a field you filter by.
4. **Large images.** Show the `card` size, not the original.
5. **Work inside the request** that belongs in a job.

Set `maxDepth` in the config, so that nobody can ask for `?depth=10`. The default is 10; 3 is enough for this shop.

> Do not cache permissions for longer than one request to save a query. You would bring back the problem from chapter 19: people keep rights that you took away.

## Watch these numbers

| Signal | Why |
| --- | --- |
| Orders in `needs-attention` | A customer has paid and is waiting |
| Orders `pending` for more than a day | Webhooks may not arrive |
| Failed webhooks at Stripe | Lost payments information |
| Failed logins | Someone may be guessing passwords |
| Failed jobs | Emails are not sent |
| Database connections | Too many means errors for everyone |

## Backups

A backup that you never restored is only a hope. Practise:

1. Create a backup with `pg_dump`, or use your provider's snapshot.
2. Restore it into a **different** database.
3. Start the shop with that database, with email and Stripe switched to test mode.
4. Check users, orders and photos, and write down how long it took.

Files in S3 are not in the database backup. Turn on versioning for the bucket.

## Updating Payload

Payload releases often, and some releases fix security problems.

1. Read the release notes between your version and the new one.
2. Update `payload` and **all** `@payloadcms/*` packages to the same version together.
3. Check the supported Node and Next.js versions in the installation docs.
4. Generate types and the import map, and create a migration if the schema changed.
5. Run all tests, then deploy to a test address first.

Some updates sign everyone out. For example, current versions refuse login tokens that were created before a security fix in the token format. Tell your staff before you update.

## Build it

1. Find your slowest page and improve it by changing only one thing. Measure before and after.
2. Restore a backup into a new database.
3. Write a one-page note: how to deploy, how to restore, who to call.

## Check your work

Another person could restore the shop by following your note.

## If you get stuck

| You see | What to do |
| --- | --- |
| A page is slow, but the database is fast | Look for hooks and requests to other services |
| Strange errors after an update | Run `npm ls payload`. Only one version may be installed |
| Everyone was signed out after an update | Some security fixes do that. Read the release notes first |
