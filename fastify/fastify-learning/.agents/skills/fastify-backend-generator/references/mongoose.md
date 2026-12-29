# Option 1: Mongoose and MongoDB

Install current latest `mongoose` plus shared dependencies. Use Mongoose's own TypeScript types; do not add obsolete `@types/mongoose`. Do not independently add the MongoDB driver unless directly importing it is necessary and compatible with Mongoose's driver. Prefer Mongoose-exported driver error classes where available.

Own a Mongoose connection in the database Fastify plugin, await it before declaring readiness, and close it in `onClose`. Use connection-scoped model registration so building multiple apps in tests does not trigger model overwrite errors. Set bounded server-selection/connect timeouts and pool sizes, handle connection events for readiness, and avoid buffering requests indefinitely when disconnected. Do not copy removed connection options from old tutorials.

The example model has normalized unique email, name, timestamps, and an explicit DTO mapping from `_id` to `id`. Do not leak `__v` or `_id` to public responses. Lean reads are appropriate for plain DTO results. Validate ObjectId params strictly with current Mongoose facilities before querying. Only pass allowlisted filters/updates; enable update validation and select the intended post-update result. Keep the service's not-found behavior consistent for update/delete.

`unique: true` declares an index, not a validation rule. Disable automatic index creation in staging/production; generate an explicit index-deployment command and documentation. In development/test, ensure the unique index exists before a duplicate test. Do not automatically use `syncIndexes()` against deployed data, because it can remove indexes. Document replica-set requirements for transactions; keep the example runnable on an ordinary local connection if no transaction is required.

## Database error mapper

Narrow `unknown` structurally or with reliable error classes. Inspect known codes/types, not driver message text. Handle at least:

| Failure | Public result |
| --- | --- |
| `ValidationError` | 400, `VALIDATION_ERROR`, sanitized allowlisted field issues |
| `CastError` for user-controlled ID/value | 400, `INVALID_INPUT` |
| Mongo duplicate key code `11000` | 409, `RESOURCE_CONFLICT`, no key values |
| `DocumentNotFoundError` when explicitly used | 404, `NOT_FOUND` |
| `VersionError` / optimistic-concurrency conflict | 409, `RESOURCE_CONFLICT` |
| Known network, server selection, pool, or database timeout failure | 503, `DATABASE_UNAVAILABLE` |
| Unrecognized persistence/programming failure | 500, safe generic error |

Do not classify every cast error from an internal programmer mistake as client input; the mapper needs request/domain context or validated repository boundaries. Do not expose Mongoose validator messages containing submitted values. Do not retry arbitrary writes after a timeout: completion may be uncertain. Any retry added for transactions must be bounded and follow MongoDB's documented transient-error semantics.

The `scripts/db-indexes.ts` command calls the shared `loadDatabaseEnv` from `src/config/env.ts` with the same optional single `.env`, process-variable precedence, and APP_ENV validation as the server; do not add its own dotenv loader or environment files. Document index creation, MongoDB server/replica-set setup, connection pool and timeout configuration, model conventions, DTO conversion, and error mappings. Include real integration tests for uniqueness, bad IDs, and connection/readiness behavior when an isolated test database is available.

Primary references: [Mongoose TypeScript](https://mongoosejs.com/docs/typescript.html), [connections](https://mongoosejs.com/docs/connections.html), [validation](https://mongoosejs.com/docs/validation.html), [error API](https://mongoosejs.com/docs/api/error.html), and [transactions](https://mongoosejs.com/docs/transactions.html).
