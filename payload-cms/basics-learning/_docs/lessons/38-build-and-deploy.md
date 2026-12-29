## In short

- Migrate first, then build, then start.
- The database must be reachable while building.
- Test the release with five quick checks.

## What your shop needs in production

| Part | Requirement | How to prove it |
| --- | --- | --- |
| App | Supported Node version, HTTPS | The login cookie has the `Secure` flag |
| Database | Postgres with backups | Restore a backup into a test database |
| Files | S3 or compatible | Photos are still there after a second deployment |
| Email | A verified sender | A password reset arrives |
| Stripe | Live keys and a live webhook | A small real payment, then a refund |
| Secrets | Stored at the host, not in Git | Search the repository for `sk_live` |

## The order of a release

```text
1. npm ci
2. npx tsc --noEmit  and the tests
3. npx payload migrate      (NODE_ENV=production)
4. npm run build            (reads products, so the database must be ready)
5. npm start
6. smoke test
```

**Migrate before you build.** Our home page and sitemap are created during the build, and they read the database. If a new column is missing, the build fails.

> This means the old version of the app runs for a short time with the new database. That is why the step-by-step changes in chapter 37 matter.

If your build machine cannot reach the database, the docs describe two solutions: build with `next build --experimental-build-mode compile`, or add `export const dynamic = 'force-dynamic'` to the pages that read data.

## Option A: Vercel or a similar host

- Use hosted Postgres with a connection pool, because many small functions open many connections.
- S3 with `clientUploads: true` is required for files over 4.5 MB.
- Use the scheduled request for jobs, not `autoRun`.
- Set the build command to `npx payload migrate && npm run build`.
- Give preview deployments their **own** database and Stripe test keys. Otherwise a preview could migrate your live data.

## Option B: Docker on your own server

The blank template includes a Dockerfile. Set `output: 'standalone'` in the Next.js config as the docs describe. Use a Node image inside the supported range, run as a normal user, and keep secrets out of the image. Run the migration once, as a separate step, and not in every copy of the app.

## Before you open the shop

- `PAYLOAD_SECRET` is long, random and different from development.
- `APP_URL` is the real address, and was set during the build.
- The seed was run, and its password was removed from the environment.
- Email verification is on, and login and sign-up have a rate limit.
- `disablePayloadAccessControl` is not used on private files.
- The tests from chapter 28 pass.

## Smoke test after each release

1. Open the home page and one product.
2. Sign in as a customer and open the account page.
3. Sign in as staff and open the order list.
4. As a customer, open `/admin`. It must refuse.
5. Check that Stripe's dashboard shows no failed webhooks.

## Build it

1. Run the complete release order on your computer with a new database.
2. Deploy to a test address with Stripe test keys.
3. Do the smoke test, then deploy again and check that images still exist.

## Check your work

You can deploy twice in a row without losing images, orders or logins.

## If you get stuck

| You see | What to do |
| --- | --- |
| Many errors at once | Read the **first** one, not the last |
| "Missing environment variable" | The message names the value you forgot |
| "Column does not exist" | The migration did not run |
| Login fails only in production | Check `APP_URL`, HTTPS and the proxy |
