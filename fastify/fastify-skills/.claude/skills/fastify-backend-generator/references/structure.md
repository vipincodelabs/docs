# Stable structure contract, version 4

Use the same shared paths on every generation. The authoritative required-file lists, allowed source roots, feature roles, and stack additions are in [project-structure.json](../assets/project-structure.json). Read it before writing files. Do not silently improve, rename, pluralize differently, or reorganize these paths. Latest dependency APIs change implementations, not this layout.

## Shared source paths and responsibilities

```text
src/
  app.ts
  server.ts
  config/
    env.ts
    environments.ts
    index.ts
  plugins/
    database.plugin.ts
    security.plugin.ts
    zod.plugin.ts
  middleware/
    request-context.hook.ts
  lib/
    logger.ts
    errors/
      app-error.ts
      database-error.mapper.ts
      error-handler.ts
      error.schemas.ts
      not-found-handler.ts
  utils/
    pagination.ts
  types/
    fastify.d.ts
  modules/
    index.ts
    health/
      health.module.ts
      health.routes.ts
      health.schemas.ts
    users/
      users.module.ts
      users.routes.ts
      users.schemas.ts
      users.controller.ts
      users.service.ts
      users.repository.ts
      users.mapper.ts
```

`app.ts` exports `buildApp`, and `server.ts` owns listen/signals. `config/env.ts` owns the single `.env` loading and Zod validation; `config/environments.ts` holds non-secret environment profiles; `config/index.ts` composes the typed config, as specified in [environments.md](environments.md). `database.plugin.ts` owns the selected connection and lifecycle, `security.plugin.ts` registers Helmet/CORS/rate limiting, and `zod.plugin.ts` configures validation and serialization. `request-context.hook.ts` implements the used request-context/timing hook. `lib/logger.ts` builds shared Pino options and redaction rules; it is not a second logger framework. Keep the selected database-to-domain error mapper at the same `database-error.mapper.ts` path for all stacks.

`users.repository.ts` contains the feature's narrow persistence contract and selected adapter factory; do not split it into ad hoc `repositories/`, `dao/`, `interfaces/`, or provider-specific directories. `users.mapper.ts` converts stored entities to public DTOs. `types/fastify.d.ts` contains the declarations actually used by the plugins; do not add unrelated global declarations. Health is deliberately a small three-file feature, with probes wired through its module rather than unnecessary empty service/controller files.

## Only these baseline stack differences

| Stack selector | Additional owned paths |
| --- | --- |
| `mongoose` | `src/modules/users/users.model.ts`, `scripts/db-indexes.ts` |
| `drizzle` | `src/modules/users/users.table.ts`, `drizzle.config.ts`, generated migration files under `drizzle/` |
| `prisma` | `prisma.config.ts`, `prisma/schema.prisma`, generated migration files under `prisma/migrations/`, generated client under `src/generated/prisma/` |

Only create migration/client directories when they have real generated content. Migration filenames and generated Prisma filenames belong to their tools and are exempt from handwritten source naming rules. Do not include another stack's model/table/config or use `database/`, `db/`, or `models/` as a second persistence home. Future feature Mongoose models and Drizzle tables stay beside that feature using the same suffixes.

## Root, documentation, and test conventions

Every starter contains `package.json`, the selected manager's lockfile (`bun.lock`, `package-lock.json`, or `pnpm-lock.yaml`), `tsconfig.json`, `tsconfig.build.json`, `eslint.config.mjs`, `prettier.config.mjs`, `.prettierignore`, `.gitignore`, `.dockerignore`, one `.env.example`, `Dockerfile`, `README.md`, `AGENTS.md`, `project-structure.json`, `scripts/check-structure.mjs`, and `.github/workflows/ci.yml`. The one runtime `.env` is untracked and optional when variables are injected. Environment-suffixed files and templates are forbidden.

The manifest's `allowedRootDirectories`, `optionalRootFiles`, and selected stack's root directories define permitted root entries beyond required files. Permission is not an instruction to create them: add optional config only when used, and let installation/build/coverage/ORM commands create their normal outputs when run. Preserve existing `.agents/` skills and Git metadata without inspecting or changing their contents as backend output. Do not generate a second `.agents/` folder. `AGENTS.md` is the backend's contributor instruction file, distinct from the skills directory.

Do not deliver workspace-local runtimes, caches, scratch directories, database binaries/data, reports, or unused files. Only the backend directory should be newly created in its parent workspace. Follow the output and temporary-resource rules in `SKILL.md`. The checker reports unexpected project root entries; it never deletes them. If a user-requested integration or pre-existing user file requires another root entry, preserve it and explicitly record that concrete exception in the appropriate contract list and docs. Never add exceptions for generation leftovers merely to pass a check.

Create `docs/architecture.md`, `docs/conventions.md`, `docs/writing-features.md`, `docs/middleware.md`, `docs/errors.md`, `docs/database.md`, `docs/environments.md`, and `docs/testing.md`. The generated `docs/conventions.md` explains this contract, its stack, and checker; do not copy the skill's relative links into the backend.

Tests use these stable homes (the baseline files are listed in the manifest):

- `tests/unit/` mirrors the source path below `src/`, for example `tests/unit/config/env.test.ts`.
- `tests/integration/modules/<feature>/<feature>.routes.test.ts` tests HTTP wiring with `fastify.inject()` and injected persistence; this does not imply a real database test.
- `tests/database/<feature>/<feature>.repository.test.ts` holds optional real-database tests.
- `tests/helpers/build-test-app.ts` and `tests/helpers/users.repository.fake.ts` provide shared fixtures.

Use `.test.ts`, never alternate between `.spec.ts` and `.test.ts` or colocate tests in `src/`. Do not change generated filenames to include the project name. Optional local Compose is always `compose.yaml`. Extra integrations may add files only when required and must follow the established naming and ownership rules.

Keep the package script names listed in the contract, including `dev`, `build`, `start`, `start:staging`, `start:production`, `check:structure`, `typecheck`, `lint`, `format`, `format:check`, and `test`. `start` is exactly `node dist/server.js`. Mongoose index deployment is `db:indexes`; Drizzle uses `db:generate` and `db:migrate`; Prisma uses `db:generate`, `db:validate`, `db:migrate:dev`, and `db:migrate:deploy`. Environment-specific wrappers may add scripts without replacing these names.

## Names and exports

- Handwritten directories and filename stems use lowercase kebab-case. Feature directories use plural resource names: `users`, `orders`, `order-items`; keep the built-in `health` name as-is. Use the exact feature name as the filename prefix: `order-items/order-items.service.ts`.
- Feature roles are `module`, `routes`, `schemas`, `controller`, `service`, `repository`, `mapper`, and, when needed, `types`; persistence definitions use `model` only for Mongoose or `table` only for Drizzle. Every new feature has module/routes/schemas files; add other roles when they implement real behavior. No `index.ts` barrels inside a feature.
- Shared hooks use `<purpose>.hook.ts`; plugins use `<purpose>.plugin.ts`. Generic helpers stay under `utils/`; integration-specific helpers stay under `lib/<integration>/`. Do not introduce parallel `common/`, `shared/`, `helpers/`, `controllers/`, `services/`, or root `routes/` directories inside `src/`.
- Prefer named exports. Use camelCase functions/variables, PascalCase types/classes, and UPPER_SNAKE_CASE environment variables. Shared entrypoints are `buildApp`, `loadEnv`, `loadDatabaseEnv`, `environmentProfiles`, `createConfig`, `createLoggerOptions`, `AppError`, `mapDatabaseError`, `errorHandler`, `notFoundHandler`, `registerModules`, and `requestContextHook` in their respective files. Plugins export `databasePlugin`, `securityPlugin`, and `zodPlugin`.
- Feature factories are `createUsersController`, `createUsersService`, `createUsersRepository`; equivalent future names are `createOrderItemsService`, etc. Route and module exports are `usersRoutes` and `usersModule`; schema exports are `createUserBodySchema`, `updateUserBodySchema`, `userParamsSchema`, `listUsersQuerySchema`, and `userResponseSchema`. Infer schema input/output types rather than redefining them. Avoid switching between classes, default-export singletons, and factories across generated projects.
- Keep relative ESM imports with `.js` specifiers for compiled handwritten TS modules; use NodeNext module resolution. Generated client import rules follow the installed Prisma generator while retaining the fixed output directory. Build source to `dist/` with `start` running `dist/server.js`. Do not add path aliases or barrels that require an extra runtime resolver.

## Enforce and preserve the contract

Copy [project-structure.json](../assets/project-structure.json) to the project root and set its `stack` to `mongoose`, `drizzle`, or `prisma` and `packageManager` to the selected `bun`, `npm`, or `pnpm`. Preserve `contractVersion: 4`, lists, and rules, with only the explicit root-entry exceptions described above. Copy [check-structure.mjs](../assets/check-structure.mjs) to `scripts/check-structure.mjs`, preserving its validation logic; formatting to match the project's formatter is allowed. Add the exact package script `"check:structure": "node scripts/check-structure.mjs"` and run it before typecheck/tests/build, both locally and in CI. Ignore generated Prisma output and tool-generated migration filename conventions, but never ignore handwritten source files to make a check pass. Version 4 requires the selected manager's nonempty lockfile, rejects competing lockfiles, and checks matching exact-version `packageManager` metadata while retaining the root-entry, single-env, and Node/npm dependency rules; do not change the version automatically during generation.

The checker verifies project root entries, path presence, allowed handwritten source roots, file conventions, per-feature registration/schema files, test locations, stack separation, required package scripts, selected lockfile and package-manager metadata, the single-env-file rule, and absence of direct Node/npm dependencies. It does not inspect the parent workspace or determine whether every nested file is useful, and it does not verify function bodies, export names, real plural grammar, or architectural dependency direction; review those during delivery. Required files must have real implementation or documentation content, not empty stubs added solely to satisfy the checker.

Generate root `AGENTS.md` with these explicit maintenance instructions:

1. Read `docs/conventions.md` and `project-structure.json` before editing. Preserve current paths, names, export patterns, and ownership.
2. Extend files in place. Do not rename/move a file, change a suffix, introduce a parallel folder pattern, or replace a factory with a different convention as incidental cleanup.
3. Add a feature under `src/modules/<plural-kebab-case-name>/`; register it only in `src/modules/index.ts`. Keep persistence and HTTP changes local to that feature.
4. Run the selected manager's `run check:structure` command plus the documented type/lint/test/build checks. Do not weaken the checker, modify the contract, or add exclusions just to pass.
5. Change structure only when the user explicitly requests it. For an authorized change, update all imports, relevant tests, docs, and the project contract together; describe the change clearly.
6. Keep one `.env` and its `.env.example`; add validated variables in `src/config/env.ts`, non-secret defaults in `src/config/environments.ts`, and composition in `src/config/index.ts`. Do not introduce environment-suffixed files, another env loader, or hardcoded credentials.
7. Keep changes inside the backend and preserve existing `.agents/` skills. Preserve the chosen package manager and its single lockfile. Use existing Node, selected-manager, and database prerequisites; never create `.tooling` or equivalent workspace-local runtimes, caches, or database data directories. Put one-off verification artifacts in the OS temporary directory and clean up only resources created by the current run. Add only files required by the backend; review new entries in the backend and parent workspace before delivery.

Keep the contract a single source of truth in the generated project. Its local docs explain it and AGENTS links to it. New dependency versions and new AI sessions do not authorize restructuring.
