## In short

- `src/payload.config.ts` is the centre of the app. What is not listed there does not exist.
- Never edit generated files, such as `payload-types.ts`.
- Missing secrets should stop the app at once, with a clear message.

## One file describes the whole app

Open `src/payload.config.ts`. Everything Payload knows comes from this file. A collection that exists on disk but is not listed here does not exist for Payload.

```ts src/payload.config.ts (shortened)
export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
  admin: { user: Users.slug },          // which collection may log in to /admin
  collections: [Users, Media],          // many documents
  globals: [],                          // single settings documents
  editor: lexicalEditor(),              // rich text editor
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL || '' } }),
  sharp,                                // image resizing
  plugins: [],
})
```

## The folders we will use

```text
shop/src/
  app/
    (payload)/        generated admin and API routes; edit only custom.scss
    (frontend)/       your public shop pages
  access/             permission rules
  collections/        one file per collection
  globals/            site settings
  endpoints/          custom API routes, such as checkout
  components/         React components; components/admin for the dashboard
  lib/                small helpers
  scripts/            commands you run by hand
  payload.config.ts
  payload-types.ts    generated; never edit
```

A folder name in parentheses is a Next.js **route group**. It organises files without adding anything to the URL. The files in `(payload)` only connect Next.js to Payload. The docs ask you not to edit them.

## Follow one feature through the app

When you add Products you do three things: create `collections/Products.ts`, import it in the config, and add it to the `collections` array. Payload then creates the database table, the admin screens and the `/api/products` routes. That single path explains most of the framework.

## Environment variables that fail early

If a secret is missing, it is better to stop at once than to fail later in a confusing way. Our shop uses this helper:

<!-- include: examples/shop/src/lib/env.ts -->

Calling `requireEnv('PAYLOAD_SECRET')` in the config gives a clear message on startup. The `|| ''` in the starter hides the problem until something breaks.

## Three commands to remember

```powershell
npx payload generate:types       # after changing collections or fields
npx payload generate:importmap   # after adding a custom admin component
npx payload migrate:create       # before deploying a schema change
```

The **import map** is a generated list that tells the Admin Panel where your custom components are. The dev server usually refreshes both files for you, but it helps to know the commands when something looks stale.

## Build it

1. Find the config, the Users collection, the admin routes and the frontend routes.
2. Create the empty folders from the list above.
3. Add `lib/env.ts` and use `requireEnv` for the secret and the database URL.
4. Remove `PAYLOAD_SECRET` from `.env`, start the app and read the error. Then put it back.

## Check your work

You can point to the exact line that registers each collection. The app stops with a clear message when a required variable is missing.

## If you get stuck

| You see | What to do |
| --- | --- |
| `@payload-config` cannot be found | Look at `paths` in `tsconfig.json`. The starter sets it for you |
| A circular import error | An access helper probably imports the config. Use `req.payload` instead |
| The app starts without a secret | The config still uses `process.env.PAYLOAD_SECRET` with an empty fallback. Use `requireEnv` |
