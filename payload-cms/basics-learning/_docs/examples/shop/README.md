# Shop example

The complete source for the course project: a shop with drafts, stock, orders, role and permission based access, S3 presigned uploads, Stripe Checkout, dashboard branding and SEO.

Checked against Payload 3.97.0, Next.js 16.4.6, Stripe 23.4.0 and Postgres: type check, production build, 28 integration tests and a browser run-through.

This folder holds only our own files. The generated `(payload)` routes, `package.json` and lockfile come from the starter:

1. `npx create-payload-app@latest -n shop -t blank --use-npm`, and choose Postgres.
2. In `shop`, install `@payloadcms/plugin-seo` and `@payloadcms/storage-s3` (same version as `payload`), `stripe`, and for the tests `s3rver` and `vite-tsconfig-paths`.
3. Delete the starter's `src/app/(frontend)`, `src/app/my-route` and `tests`. Copy `src`, `tests` and `vitest.config.mts` from here.
4. Copy `.env.example` to `.env` and fill it in.
5. Run `npx payload generate:importmap`, `npx payload generate:types`, then `npx payload run src/scripts/seed.ts` on an empty database.
6. `npm run dev`

Not tested: real Stripe payments, a real AWS bucket, email delivery and a live deployment. Before a real launch, turn on email verification and add rate limiting.
