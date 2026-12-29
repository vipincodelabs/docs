# Option 2: Drizzle and PostgreSQL

Install current latest `drizzle-orm` and `pg`; use latest `drizzle-kit` and `@types/pg` as development dependencies when needed. Use the node-postgres adapter with one bounded pool per app. Register an error listener for idle pool errors, await a startup probe, close with `pool.end()` on app close, and reuse the pool for readiness. Configure connection/query timeouts and TLS without disabling verification.

Keep the example's `pgTable` beside its feature in `users.table.ts`. Point Drizzle Kit's schema configuration at feature tables using a supported glob so a new feature does not require another manual schema registry. If the installed Drizzle relational query API needs an explicit schema composition, keep that seam single and documented rather than inventing auto-discovery.

Use UUID identifiers, database-enforced unique normalized email, required name, and timezone-aware timestamps. Define date serialization in the DTO. Ensure `updatedAt` actually changes on every update through an implemented strategy; a default timestamp alone does not update rows. Use typed, parameterized Drizzle APIs; never interpolate request data into raw SQL. Use `returning()`/row counts for missing update/delete detection and transaction scopes for dependent writes.

Generate `drizzle.config.ts` using `loadDatabaseEnv` from `src/config/env.ts` with the same optional single `.env`, process-variable precedence, and APP_ENV validation as the server. Do not introduce `dotenv/config`, environment-suffixed files, or a second loader. Configure migration output and PostgreSQL dialect. Provide `db:generate`, `db:migrate`, and an explicitly development-only inspection/studio command if useful. Commit generated SQL and metadata. Prefer reviewed generated SQL plus a separate migration step in staging/production. Do not run migrations from every server replica or use `drizzle-kit push` as the production deployment procedure. Generate migrations without needing a live database when supported.

## Database error mapper

Drizzle can wrap driver errors. Safely inspect the error and bounded `cause` chain with cycle protection to find a recognizable PostgreSQL SQLSTATE; do not depend only on `instanceof` or parse message text. Handle:

| SQLSTATE/failure | Public result |
| --- | --- |
| `23505` unique violation | 409, `RESOURCE_CONFLICT` |
| `23503` foreign key violation | 409, `REFERENCE_CONFLICT` |
| `23502`, `23514`, `22P02` caused by validated public inputs | 400, `INVALID_INPUT` |
| `40001` serialization failure, `40P01` deadlock | 409, `TRANSACTION_CONFLICT`; retry only an explicitly safe bounded transaction |
| Recognized connection failures / pool timeout / `53300` / `57P01` | 503, `DATABASE_UNAVAILABLE` |
| Unknown query/schema/programming failure | 500, generic safe message |

Internal constraint failures after valid input may indicate a bug; do not make every database error a 400. Never return SQL, driver detail, schema/table/constraint names, or parameter values. Explain that foreign-key failures may mean either a missing reference or a blocked delete, so the public message should be neutral. No implicit retry of non-idempotent writes.

Document table conventions, indexes, relations, transactions, migration review/application, pooling, TLS, and safe error mappings. When an isolated test database is available, apply committed migrations and test CRUD, uniqueness, and rollback behavior where implemented.

Primary references: [node-postgres setup](https://orm.drizzle.team/docs/get-started-postgresql), [migrations](https://orm.drizzle.team/docs/migrations), [Drizzle config](https://orm.drizzle.team/docs/drizzle-config-file), [node-postgres pooling](https://node-postgres.com/features/pooling), and [PostgreSQL error codes](https://www.postgresql.org/docs/current/errcodes-appendix.html).
