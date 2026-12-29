## In short

- Use this page to find a topic, a command or a word.
- It also says what was tested, and what you must test yourself.

## Which chapter covers what

| Official docs area | Chapters |
| --- | --- |
| Getting started, installation, concepts | 1–3 |
| Collections, globals, fields, types | 4–7 |
| Queries, Local API, REST, GraphQL | 8, 9 |
| Hooks and transactions | 10, 32 |
| Uploads and storage adapters | 11, 29, 30 |
| Versions, drafts, localization | 12, 13 |
| Admin Panel, custom components, metadata, CSS | 14, 33 |
| Authentication | 19–22, 26, 27 |
| Access control | 23–25, 28 |
| Ecommerce, Stripe | 31, 32, 35 |
| SEO | 34 |
| Jobs, email | 26, 36 |
| Database, migrations | 37 |
| Production, performance | 38, 40 |

Not covered in depth, with a link to the docs: Live Preview, Form Builder, Import/Export, the MCP plugin, trash (soft delete), folders, query presets and custom rich text features.

## What changed in this edition

This course was compared with the documentation in Payload's own repository at version 3.97.0. The most important corrections:

- **Local API access.** The earlier edition called the default unclear. The docs are clear: access control is **skipped** by default.
- **Supported versions.** Exact Node and Next.js ranges were added.
- **SQLite.** Transactions are off by default, and turning them on is not recommended.
- **Password changes.** With sessions, other sessions end. The earlier edition told you to test this; now it is documented and tested.
- **S3 uploads.** The CORS rule needs the `If-None-Match` header.
- **API keys.** They are shown once and are hidden afterwards.
- **Project.** The course now builds an online shop. The earlier StudioDesk course, including its chapters about several accounts and invitations, is in the `_archive` folder.

## What was tested

The example shop was type-checked, built for production, and started with a new Postgres database. 28 automatic tests cover auth, orders, webhooks and S3. A real browser was used for sign-up, login, cart, branding and SEO output.

Not tested: a real Stripe payment, a real AWS bucket (an S3-compatible local server was used), real email delivery, and a live deployment. You will do these yourself in chapters 26, 29, 31, 32 and 38.

## Commands

```powershell
npm run dev
npm run build
npm start
npx payload generate:types
npx payload generate:importmap
npx payload migrate:create name
npx payload migrate
npx payload migrate:status
npx payload run src/scripts/seed.ts
npx payload jobs:run
npx vitest run --config ./vitest.config.mts
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Words to know

| Word | Meaning |
| --- | --- |
| Access function | Decides if a request may do something |
| Atomic update | A check and a change in one database step |
| Canonical URL | The official address of a page |
| Hook | Your code, called at a moment in an operation |
| Idempotent | Doing it twice has the same result as once |
| Import map | List of custom admin components |
| Migration | A saved, ordered database change |
| Permission | One allowed action, such as `orders:read` |
| Presigned URL | A short-lived link that allows one S3 action |
| Role | A named set of permissions |
| Session | A login that the server can end |
| Transaction | Several changes that succeed or fail together |
| Webhook | A request another service sends to you |

## Working on this course

```powershell
node tools/build-course.cjs
node tools/validate-course.cjs
```

Edit the Markdown in `_docs/lessons`, then build. Code from `_docs/examples/shop` is copied into the pages during the build.

## Build it

1. Choose one topic that is not covered, and read its official page.
2. Add it to your shop on a separate branch, with one test.
3. When a new Payload version comes out, follow chapter 40 and update.

## Check your work

You can find the official page for each feature you use, and you know which version it describes.

## If you get stuck

| You see | What to do |
| --- | --- |
| The docs do not match what you see | Compare them with **your** installed version |
| You found no answer in the docs | Search the GitHub issues, then ask in Payload's Discord with a small example |
