# Single environment file and typed configuration

Generate exactly one environment template, `.env.example`. Developers copy it to one untracked `.env`. Do not generate or load environment-suffixed files, local overrides, or separate staging/production env templates. Each deployed instance uses the same variable names with its own injected values; one-file configuration does not mean sharing credentials between environments. Never store all three environments' secrets or database URLs in one file or in TypeScript profiles.

Use the already-required **Zod** for environment validation on every stack. Use Node's built-in `util.parseEnv` with file reading to parse the single optional `.env`; confirm support in the chosen Node LTS. Do not add dotenv, T3 Env, or different validators arbitrarily between generations. T3 Env can be adopted later if explicitly requested; it is not required merely to validate a Fastify server's variables. Parsing the file and validating values are separate responsibilities.

## Fixed configuration files

| File | Responsibility and named exports |
| --- | --- |
| `src/config/env.ts` | Read the single optional `.env`, merge injected values, and validate with shared Zod schemas. Export `loadEnv`, `loadDatabaseEnv`, and inferred `Env`/`DatabaseEnv` types. No network connections or import-time validation. |
| `src/config/environments.ts` | Export `environmentProfiles`: a typed `development`, `staging`, `production` map of non-secret behavior defaults, and `AppEnv`. No env-file reads or `process.env` access. |
| `src/config/index.ts` | Export `createConfig(env)` and inferred/derived `AppConfig`; combine the selected profile with explicit validated overrides into the final typed configuration. No file reads or database connections. This is the sole intentional config barrel/composition entrypoint. |

Keep these names and responsibilities identical for all database stacks. Consumers use the injected `AppConfig`; bootstrap loads env once and calls `createConfig`. Database CLI config calls the same shared `loadDatabaseEnv` path, validating only selectors and database settings rather than requiring unrelated HTTP settings. Share schemas and private parsing helpers instead of duplicating loaders. The config entrypoint must be side-effect free so importing a CLI config does not boot the server.

## Selection and precedence

Require `APP_ENV=development|staging|production` in the merged input. `.env.example` starts with `APP_ENV=development` and explains that `start:staging`/`start:production` or deployment variables select other profiles. Do not default a missing or invalid deployment selector to development.

Use this exact precedence: **inherited process variables > values from the one `.env` > selected profile defaults**. Zod validates selectors before profile lookup, and validates explicit setting overrides before configuration composition. Keep profile-backed overrides optional in the env schema; an env-schema `.default()` must not mask an environment-specific profile value. Only defined overrides replace defaults. Make the final config deeply readonly by type or expose immutable snapshots rather than mutating the shared profile map between app instances.

The examples list profile-backed overrides as commented optional settings, not active development values that would accidentally override staging defaults when reusing `.env`. Use one `DATABASE_URL` for the selected stack, not `DEV_DATABASE_URL`/`STAGING_DATABASE_URL`/`PRODUCTION_DATABASE_URL`. `.env` is resolved from the documented project working directory; npm scripts, Docker WORKDIR, and database CLI invocation must agree on that root. A missing `.env` is allowed when injected values are complete. Ignore only file-not-found; permission errors, parser exceptions, and other read errors must not be silently swallowed. Follow Node's documented dotenv grammar and let Zod reject missing/invalid required values rather than building a custom dotenv parser. Do not expand `$VARIABLE` expressions implicitly.

Derive `NODE_ENV=development` for the development profile and `NODE_ENV=production` for both staging and production. Never use `NODE_ENV=staging`. If NODE_ENV is explicitly supplied, validate that it agrees with APP_ENV; fail on contradictory values. Do not put NODE_ENV in `.env.example`; explain its derived value instead. For libraries that inspect process.env.NODE_ENV, establish the derived value in the config/bootstrap boundary before dynamically importing the application and affected libraries. The explicit start scripts may establish both selectors before launching Node. Test helpers inject configuration and do not require a fourth deployment profile.

## Profiles and validation

Store non-secret defaults in `environmentProfiles`, for example structured log level, pretty-log enablement, body/request time limits, rate-limit thresholds/window, and pool bounds. Development may enable pretty output; staging and production use structured JSON and production behavior with configurable levels. If pretty logging is included, ensure deployed profiles cannot enable a dev-only transport accidentally. Validate environment overrides for ranges, enum values, URL protocols, bounded lists, CORS origins, and known proxy configuration. CORS remains disabled without an explicit allowlist; proxy trust remains off by default.

Parse booleans explicitly, such as using the installed Zod version's supported string-boolean parser restricted to `true`/`false`; `Boolean('false')` and `z.coerce.boolean()` do not implement that contract. Treat whitespace-only optional overrides as absent, but reject empty required secrets/selectors; do not silently coerce a blank number to zero. Startup errors list only variable names and safe descriptions, never raw values, connection strings, submitted input, or Zod errors containing secret values. Fail before listening or connecting when validation fails.

Keep database connection values in `.env` or injected secrets. Any local development connection example must be clearly local; deployed profiles must not silently fall back to that connection. Require a deliberate deployed DATABASE_URL override when a local example remains in `.env`. Keep TLS certificate verification enabled and document needed CA configuration. Migration/index commands share selection and precedence, show only the selected profile and a safe target label, and never print credentials. An environment selector does not prove the database's identity.

## Scripts, documentation, and tests

Preserve the canonical scripts in the structure contract. `dev` selects development; `start:staging` selects staging with NODE_ENV=production; `start:production` selects production with NODE_ENV=production. `start` stays `node dist/server.js` and uses the validated input selectors. Use portable environment assignments via current `cross-env` where needed; if deployed start scripts use it, install it as a runtime dependency. Production must use compiled JS without tsx.

README and `docs/environments.md` must show copying `.env.example` to `.env`, profile selection, one-file/injected-variable precedence, non-secret config defaults, override parsing, and the shared migration loader. `.gitignore` must exclude `.env` and other real env files while allowing only `.env.example`; `.dockerignore` excludes real env files so images never contain credentials. Keep one schema/variable catalog rather than duplicating values in docs.

Generate tests for file-versus-process precedence, file absence with complete injection, rejected legacy filenames via the structure checker, unknown/missing APP_ENV, NODE_ENV mismatch and derivation, each profile's effective defaults, explicit overrides, blank/false/invalid values, secret-safe errors, and independent configs that do not mutate profiles. Test the CLI subset without requiring HTTP settings or connecting to a database, and smoke the compiled configuration bootstrap.

Primary references: [Node dotenv parsing](https://nodejs.org/api/util.html#utilparseenvcontent), [Zod API](https://zod.dev/api), [npm package.json](https://docs.npmjs.com/cli/configuring-npm/package-json). [T3 Env core](https://env.t3.gg/docs/core) is an alternative only for a later explicit change.
