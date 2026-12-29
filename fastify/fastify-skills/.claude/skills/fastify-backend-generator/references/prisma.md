# Option 3: Prisma and PostgreSQL

Resolve current latest `prisma`, `@prisma/client`, and any required PostgreSQL adapter/driver. Keep Prisma CLI and client releases aligned; also check adapter release compatibility. Install the CLI as a development dependency unless a separately documented deployment migration artifact needs it. Do not add a global Prisma CLI dependency.

Read the installed major's current setup guide. For Prisma 7-style setup this includes ESM, `prisma.config.ts`, the `prisma-client` generator with an explicit output directory, and a PostgreSQL driver adapter such as `@prisma/adapter-pg` with `pg`. In `prisma.config.ts`, call the shared `loadDatabaseEnv` from `src/config/env.ts` for the same optional single `.env`, process-variable precedence, and APP_ENV validation as the server. Do not copy `dotenv/config` imports from examples or introduce a second loader. Import the client/types from the actual generated path, not legacy `@prisma/client` paths copied from older templates. If the latest major changes these requirements, follow its current official docs and validate the result.

Create one Prisma client per app, configure bounded connection/pool/query settings using the installed adapter's supported API, verify connection before readiness, and call `$disconnect()` on close. Confirm adapter pool ownership: close an independently owned pool if the current API does not close it. Do not use a module-global singleton that contaminates independent test apps.

Define the example `User` with UUID ID, database unique normalized email, name, creation time, and an implemented updated-time strategy (such as `@updatedAt`). Keep DTOs and Zod HTTP contracts in the feature. Prisma's model types are persistence types, not public API schemas. Parameterize raw queries if used; use Prisma's normal typed queries for the example. Use `$transaction` only for operations that need atomicity.

Provide `db:generate`, `db:validate`, `db:migrate:dev`, and `db:migrate:deploy` scripts with explicit environment selection. Use local installed binaries. Commit schema and migration history, not generated client artifacts. Generate the client before typecheck/build/tests and before pruning required build dependencies. Build configuration must compile/copy generated output correctly so the selected manager's `run start` command resolves imports under Node. Verify this through a compiled runtime smoke check, not only tsx.

Development uses `migrate dev`; staging/production use reviewed committed migrations through `migrate deploy` as a separate deployment step. Do not run `db push`, resets, or `migrate dev` on deployed environments, and do not migrate on each server start. For a new offline starter, client generation/schema validation do not prove migrations were applied. Generate initial migration SQL using the installed CLI's supported schema-diff mechanism without applying it when possible; if an isolated database is required and unavailable, document the exact pending initial migration step. Do not fabricate migration history.

## Database error mapper

Use error types from the selected generated client/runtime and match codes rather than message text. Check current error-reference and adapter behavior; driver-backed failures may expose a driver cause rather than an older Prisma code. Handle at least:

| Failure | Public result |
| --- | --- |
| `P2002` unique constraint | 409, `RESOURCE_CONFLICT` |
| `P2003` foreign key constraint | 409, `REFERENCE_CONFLICT` |
| `P2025` missing record for an expected CRUD operation | 404, `NOT_FOUND` |
| `P2034` transaction conflict/deadlock | 409, `TRANSACTION_CONFLICT` |
| `P1001`, `P1002`, `P1017`, `P2024` or equivalent known driver connection/pool failure | 503, `DATABASE_UNAVAILABLE` |
| Client validation error from repository misuse | 500, internal error; HTTP input should already be validated |
| Unknown request, initialization, authentication/configuration, or panic error | 500 or startup failure with safe logging |

Do not reveal Prisma metadata, targets, schema names, query arguments, or connection strings. Authentication/configuration failures should stop startup rather than masquerade as healthy readiness. A bounded safe cause-chain inspection can cover adapter errors; map recognized PostgreSQL codes consistently with the public contract without importing the other stack's whole implementation. Any retries must wrap an explicitly safe transaction and be bounded.

Document generation, schema changes, migration environment selection, adapter/pool setup, deployment ordering, and error mappings. When an isolated test database exists, apply migrations and verify real CRUD/unique constraints and compiled generated-client imports.

Primary references: [Prisma setup](https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/introduction), [driver adapters](https://www.prisma.io/docs/orm/overview/databases/database-drivers), [config](https://www.prisma.io/docs/orm/reference/prisma-config-reference), [migration deployment](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production), and [error reference](https://www.prisma.io/docs/orm/reference/error-reference).
