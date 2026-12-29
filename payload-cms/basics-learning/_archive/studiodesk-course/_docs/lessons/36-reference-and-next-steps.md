## What this course covers

This is an original project-based companion to Payload's documentation. It teaches the main documentation areas in a learning order; it is not a verbatim copy of every API option or every plugin guide. Use each chapter's Official reading links for the detailed options of your installed version.

| Official area | Course chapters | What you build or practice |
| --- | --- | --- |
| What is Payload, use cases, concepts, installation | 01–03 | Running app and architecture map |
| Config, collections, TypeScript | 03–06, 30 | Registered model and generated types |
| Fields, validation, relationships, joins | 05–07, 21 | Correct data shapes and relation boundaries |
| Globals, blocks, rich text | 07 | Public settings and page-content extension |
| Queries, pagination, depth, selection | 08–09, 34 | Bounded account-safe data reads |
| Local API, REST, GraphQL, custom endpoints | 09, 26 | A working project-list endpoint and frontend |
| Hooks and transactions | 10, 21–22, 29 | Data invariants and workflow consistency |
| Uploads and storage adapters | 11, 31 | Public media and private-file delivery design |
| Versions, drafts, publishing | 12 | Public-content permission workflow |
| Content localization and admin i18n | 13 | Translation exercise and fallback policy |
| Admin customization and import maps | 14 | Cleaner admin lists and extension workflow |
| Live preview | 14 | Authorized draft-preview design |
| Auth overview, operations, cookies, JWT, sessions | 15–18, 23 | Login, logout, recovery, multi-device checks |
| Collection/global/field access control | 07, 19–21, 25 | Role protection and account isolation |
| API keys, custom strategies, token data | 24 | Service identity and SSO/MFA integration plan |
| Plugins, search, SEO, redirects, nested docs | 27 | Plugin review and config-transform example |
| Multi-tenancy | 06, 21–22 | Membership-based isolation and delegated invite design |
| Jobs, tasks, workflows, schedules, email, webhooks | 28, 31 | Delivery and retry architecture |
| Database adapters, indexes, migrations | 29 | Schema evolution and migration procedure |
| Production, security, deployment | 30–34 | Release, tests, operations, backups, upgrades |
| Optional commerce, forms, import/export, other integrations | 27 + official plugin guides | Evaluate only when the project needs them |

Some broad areas are guided implementation exercises rather than complete bundled features: invitations, jobs, SSO/MFA, private storage, custom React admin components, and preview. The core reference code includes five collections, access helpers, one endpoint, and bootstrap. See [the reference README](../examples/studiodesk/README.md) for the exact boundary.

## Command reference

Run application commands from your generated `studiodesk` app. Inspect the generated package scripts and current CLI help when a starter differs.

```powershell
npx create-payload-app@latest
pnpm dev
pnpm payload generate:types
pnpm payload generate:importmap
pnpm payload migrate:create
pnpm payload migrate:status
pnpm payload migrate
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

Migration commands operate on the database selected by the current environment. Confirm it first. Build/start commands do not replace migration review or storage/email setup.

## Plain-English glossary

| Term | Meaning |
| --- | --- |
| Collection | Many documents with a shared schema |
| Document | One record, such as a project |
| Global | One settings document for a defined purpose |
| Field | One value or structured part of a document |
| Relationship | A reference to another document |
| Join | A way to expose related records from the other side of a relationship |
| Hook | Server code connected to an operation stage |
| Authentication | Establishing the request's identity |
| Authorization | Deciding what that identity may do |
| Session | A tracked login that can be ended according to the auth system |
| JWT | A signed token; its contents are not automatically secret |
| Membership | A user's permission in one account |
| Tenant | An isolated account/workspace in a shared application |
| Access constraint | A server-side filter that limits permitted documents |
| Migration | A tracked database change |
| Transaction | A group of database changes that commit or roll back together |
| Idempotency | Repeating an action does not repeat its unwanted effect |
| Outbox | A durable delivery intent saved with a business change |
| Import map | Generated mapping used to locate configured admin components |

## Sources and version policy

Research was checked on **9 December 2026** with Context7 library `/payloadcms/payload` and the official Payload documentation. Context7 served current indexed material rather than a pinned package version. The API style is the modern Next.js-based Payload application style; compatibility must follow the versions installed by the scaffold.

Primary entry points are [What is Payload?](https://payloadcms.com/docs/getting-started/what-is-payload), [Installation](https://payloadcms.com/docs/getting-started/installation), [Auth overview](https://payloadcms.com/docs/authentication/overview), [Access control](https://payloadcms.com/docs/access-control/overview), and [Deployment](https://payloadcms.com/docs/production/deployment). Each lesson also lists its topic-specific sources.

An observed source disagreement concerns the omitted Local API access default: some indexed repository guidance differs from the published Local API guide. This course avoids the ambiguity by explicitly setting `overrideAccess: false` for user operations. Independently authorized internal work uses an explicit, documented `true`.

The reference examples have not been compiled or run against an installed Payload application in this docs-only workspace. They need the scaffold, compatible packages, generated types, a database, and integration tests. The documentation's own generator and link checks are separate from application-runtime validation.

## Maintaining this HTML course

The readable deliverables are the root `index.html` and the separate files in `_docs/chapters`. Markdown files in `_docs/lessons` are authoring sources; you do not need a Markdown reader. Shared CSS and JavaScript are local, with no CDN dependency.

```powershell
# From basics-learning, not from the application folder.
node tools/build-course.cjs
node tools/validate-course.cjs
```

Change a lesson source, rebuild, and rerun the validator. Edit `_docs/course.json` when changing titles, order, summaries, or official reading links. Rebuild after changing a reference file because its code is embedded into the chapter HTML.

## Build it

Choose one topic in the coverage table, open its chapter and official reading link, and locate the matching application file. If you edit a lesson, rebuild the HTML and rerun the local-link validator.

## Check your work

You can find the relevant lesson for each major docs area, identify which features are complete examples versus extensions, and locate the source link for a version-specific question.

## If you get stuck

Use the symptom table in chapter 33, then return to the official source for the installed version. A docs generator failure is separate from a running application's database or dependency failure.

## Next project task

Start chapter 01 if you are new. If you completed the course, pick one unfinished capstone extension and implement it with its permission tests before adding another.
