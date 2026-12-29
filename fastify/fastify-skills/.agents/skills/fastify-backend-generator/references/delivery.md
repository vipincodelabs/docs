# Generated project documentation and verification

## Documentation to deliver inside every starter

Create a concise README with selected stack, exact resolved versions and lookup date, Node/npm requirements, local database setup, environment setup, install/build/start/test commands, migration/index workflow, and curl examples for health and example CRUD. State database server requirements separately from npm packages. A production deployment section must explain secret injection, TLS, proxy trust, resource/time limits, readiness, graceful shutdown, and schema/index deployment order. Do not imply sample CRUD includes authentication.

Document Node/npm as prerequisites supplied by the user's environment. Start and verification commands must work from the generated project using that installation, without `.tooling` paths or workspace-local runtime PATH overrides. Include the output-boundary and temporary-resource rules from `SKILL.md` in the generated `AGENTS.md` so future edits preserve them, including protection of existing `.agents/` skills.

Include contributor docs that show **actual generated imports and APIs**, not pseudocode disconnected from the starter:

- `docs/architecture.md`: ownership and dependency direction; lib/util/plugin/hook distinctions; registration order; files to edit for a new feature.
- `docs/conventions.md`: required paths, file/export naming, selected stack additions, stable feature pattern, and `check:structure`; use [structure.md](structure.md) and the copied project contract.
- `docs/writing-features.md`: a walkthrough using the generated example's route, controller, service, repository, Zod schemas, response DTO, pagination, and selected database definition. Include a small copyable route/controller pattern; explain how inference reaches extracted controllers without `any`.
- `docs/middleware.md`: a working scoped hook from the starter, lifecycle ordering, validation-before-business-work, and early-reply rules. Explain Fastify hooks rather than Express `next()`.
- `docs/errors.md`: how to throw AppError, add a business code, map selected database errors, sanitize output, and test the HTTP contract. Explain request versus response validation failures.
- `docs/database.md`: selected stack's model/table/schema, indexes/migrations, transactions, timeouts/pooling, deployment commands, and isolated integration tests.
- `docs/environments.md`: the single `.env`/`.env.example`, Zod schemas, three config files, profile defaults, override precedence, shared CLI loader, secret handling, and development/staging/production commands.
- `docs/testing.md`: dependency injection, no-database route tests, isolated real-database tests, and commands actually available.

Generate a short root `AGENTS.md` for later AI work, including the maintenance rules in [structure.md](structure.md). Link to these docs instead of duplicating them. State module ownership, the one registration seam, schema-derived input types, the selected persistence pattern, shared error/config boundaries, commands to verify a change, and generated files that should not be edited. A developer adding an ordinary feature should not have to rewrite app bootstrap or global utilities. Do not create skills inside the generated backend unless separately requested.

## Tooling and reproducibility

Use npm only for the generated starter. Use TypeScript, tsx for development/TS tests, current ESLint flat config with a compatible TypeScript integration, and Prettier, all resolved fresh. Add only packages actually used. Use Node's built-in test runner with tsx for TypeScript tests and the fixed test paths in the structure contract. Native Fastify logging does not require installing another logger just to wrap it. Pretty logging, if included, is development-only.

Create `.gitignore`, lockfile, strict tsconfigs, working lint/format config, one `.env.example`, `.dockerignore`, and a multistage non-root Dockerfile. Real `.env` values must be ignored by Git and excluded from Docker build contexts. The Docker runtime must use compiled code and runtime dependencies only; Prisma generation happens in the build stage. Choose a supported Node LTS image compatible with engines, not an unqualified `latest` tag. Optional local Compose must pin a supported database server version and must be documented as local-only; it must not contain production credentials. Do not add cloud hosting, queues, Redis, auth, or unrelated services by default.

Provide `.github/workflows/ci.yml` for install, necessary generation, `check:structure`, typecheck, lint, format, test, and build. If an isolated integration-test job is included, configure only the selected database service and health wait. Treat test credentials as local fixtures, never use a real staging/production database. Make an explicit decision about whether migrations/index jobs require dev tools: a runtime image built with `npm ci --omit=dev` cannot magically run a dev-only CLI. Document a separate build/migration job or artifact.

## Meaningful checks before delivery

Run `npm install` and `npm ls --depth=0` with peer/engine conflicts treated as failures. Confirm every direct dependency matches the freshly resolved version and that no dependency is a fabricated package or unused placeholder. Run selected ORM generation/schema validation and offline migration generation as applicable, then `npm run check:structure`, typecheck, lint, formatting checks, tests, and build. Review exported names and ownership against [structure.md](structure.md) as well; path checks cannot prove architecture. Fix underlying failures without weakening strictness, the structure contract, or peer requirements.

Use `fastify.inject()` tests with injected fake repositories for CRUD wiring, invalid body/query/ID, unknown routes, missing records, empty patches, bounded pagination, error envelopes, output-field filtering, and response-serialization failure. Test environment precedence and invalid secret-safe startup diagnostics, selected database error mapping (including unknown fallback), and cleanup/readiness without requiring a live database. Test mapped errors using representative driver errors/cause wrappers; an in-memory repository cannot verify database constraints or real drivers.

For an available disposable database, apply migrations/indexes and run real CRUD, uniqueness, readiness-after-disconnection, and resource cleanup tests. Never apply schema changes to an existing shared database merely to verify a generated starter. If Docker or a test database is unavailable, finish all independent checks and state which integration checks remain unrun.

Smoke the compiled application under `node` using injectable dependencies where needed: confirm ESM paths, hook/plugin boot, routes, and close work. A passing TS runner is insufficient evidence for the production build. Check the Docker build if the daemon is available; otherwise review its file paths and report it unbuilt. Verify that docs, npm scripts, generated client imports, and environment filenames agree with the delivered files. Record actual outcomes and remaining infrastructure-dependent steps in the final response.

Before delivery, compare the backend and parent workspace with the entries observed before generation. Keep only backend deliverables and normal outputs of the configured tools (`node_modules/`, `dist/`, selected ORM output, and `coverage/` only if coverage ran). Remove this run's scratch scripts, logs, downloads, cache overrides, and disposable database data; keep reusable backend tests under `tests/`. Preserve existing `.agents/` and other user-owned entries. Do not create a cleanup report file. Run the structure checker after cleanup. It checks backend root entries, but the parent workspace and unnecessary files nested inside permitted directories still require this review. If cleanup cannot finish, identify the exact remaining artifacts in the response.
