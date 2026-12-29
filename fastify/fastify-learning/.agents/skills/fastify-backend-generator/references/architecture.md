# Shared implementation contract

## Feature ownership and edit locality

Use feature modules so ordinary feature changes stay in one folder. Keep a single explicit module registration seam; adding a feature may touch its folder and that one registry. Do not maintain parallel controller, route, service, and repository registries. Avoid filesystem magic that works in tsx but fails after compilation.

Use the required paths and file roles in [structure.md](structure.md); the layout is not a suggestion. Prisma's schema belongs in `prisma/schema.prisma` and its generated client in `src/generated/prisma/`. Do not create unused folders or placeholder implementations. `utils` contains pure helpers; `lib` contains cohesive shared integrations; `plugins` owns Fastify resources; `middleware` contains lifecycle hooks. Put each rule in its owner rather than duplicating it across these locations.

## Fastify lifecycle and types

- Use strict TypeScript and ESM with a Node-compatible module strategy. Ensure emitted JavaScript imports resolve under `node`, not just the development runner. Avoid unconfigured path aliases. Separate build input from tests/config files so `dist/server.js` matches `start`.
- `buildApp` accepts configuration and injectable persistence dependencies. Tests can use an in-memory repository without connecting to a database. The production composition root selects the real adapter; do not import a globally connected database from controllers.
- Register shared configuration, Zod compilers, security, errors, and persistence before dependent routes. Use `fastify-plugin` for resources intended to cross encapsulation scopes; keep feature route plugins encapsulated so prefixes and local hooks work. Apply Zod type providers in each relevant scope; runtime compilers and TypeScript inference are separate concerns.
- Use async handlers and Fastify hooks (`onRequest`, `preValidation`, `preHandler`, `onResponse`) for middleware. Do not introduce Express middleware or try/catch wrappers around every async controller. Never mix callback `done` and async hooks. Demonstrate one used request hook, such as request timing, without inventing placeholder authentication.
- Decorate dependencies with correct types and scope. Construct one database client/pool per app instance and close it in `onClose`. Clean up already-created resources if boot fails. Await database startup before listening; bounded failure must exit nonzero. Handle SIGINT/SIGTERM once in `server.ts`, await `app.close()`, and bound shutdown time.

## Example feature and DRY boundaries

Implement a small real `users` CRUD feature: create, get by ID, list with bounded pagination, update, delete. Use a unique normalized email, name, ID, and timestamps. No passwords or authentication are needed. Document that these sample endpoints need access controls before handling sensitive data or being exposed as a real user API.

- Routes own methods, paths, hooks, status-specific schemas, and controller binding. Controllers translate validated HTTP input/output; services own business decisions; repositories own database operations. Prefer a narrow feature repository contract over a generic base repository or cross-ORM abstraction.
- Keep Zod request/response schemas in the feature, infer request types, and explicitly map persistence objects into response DTOs. Do not duplicate request interfaces by hand. Persistence constraints still enforce stored integrity; the two layers have different jobs.
- Validate params, query, and bodies. Reject unknown write fields and empty patches. Allowlist update/filter/sort fields; never forward raw request objects to Mongo filters, SQL builders, ORM writes, or population options. Cap page size and document pagination ordering. Expose only fields declared in response schemas.
- Missing get/update/delete records return 404 consistently; deletion uses 204 without a body. Make dates and IDs serialize consistently (ISO timestamps and string IDs); do not return raw Mongoose documents, bigint, or native driver results.
- Use database uniqueness for race safety; a read-before-write check is not sufficient. Use transactions where multiple dependent writes require atomicity; do not add one around every simple operation.

## Errors, security, and operations

Use a central typed `AppError` with status, stable code, safe public message, and optional sanitized field issues/cause. Standardize errors as `{ error: { code, message, requestId, details? } }` and declare reusable response schemas for it. Do not wrap successful responses merely to match the error shape.

The root `setErrorHandler` distinguishes request validation (400), not found (404), conflict (409), rate limiting (429), selected database failures, and unexpected failures (500). Add `setNotFoundHandler` for unknown routes. Preserve recognized Fastify HTTP errors, including malformed JSON (400), body limits (413), and unsupported media types (415); do not indiscriminately turn any arbitrary numeric `statusCode` into a trusted public error. Response serialization failures are internal 500 errors, not client validation failures. Apply the selected database mapper before the unknown-error fallback.

Return safe messages in every environment. Never send raw error messages, stacks, SQL, constraint metadata, connection strings, rejected values, or duplicate-key values. Log the internal cause once with request correlation and appropriate severity; database errors may contain sensitive values, so sanitize driver metadata before logging. Provide field issues from known allowlisted public fields only.

Use Fastify's structured logger, configurable levels, and redaction for authorization/cookies/passwords/secrets. Generate server request IDs or validate trusted inbound IDs with bounded length/characters. Apply compatible latest `@fastify/helmet`, `@fastify/cors`, and `@fastify/rate-limit`. CORS is an explicit allowlist (empty means disabled), never reflected arbitrary origins with credentials. Proxy trust is off unless configured for known proxies. Bound request bodies and timeouts. Document that in-memory rate limiting is per process and needs an external store for global limits across replicas; do not add Redis without a requirement.

Liveness indicates the process can serve requests. Readiness uses a bounded database probe and reports 503 when unavailable or shutting down. Health output exposes no credentials or driver diagnostics. A readiness probe should recover after a transient outage rather than cache the startup result.

## Current primary references

Read the relevant versioned APIs when generating, rather than copying stale snippets:

- [Fastify plugins](https://fastify.dev/docs/latest/Reference/Plugins/), [encapsulation](https://fastify.dev/docs/latest/Reference/Encapsulation/), [hooks](https://fastify.dev/docs/latest/Reference/Hooks/), [testing](https://fastify.dev/docs/latest/Guides/Testing/).
- [Fastify validation and serialization](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/) and [type providers](https://fastify.dev/docs/latest/Reference/Type-Providers/).
- [Community Zod adapter](https://github.com/turkerdev/fastify-type-provider-zod) for its actual exported compilers, error guards, and compatibility requirements when selected.
- [Node release schedule](https://nodejs.org/en/about/previous-releases) and [TypeScript Node module reference](https://www.typescriptlang.org/docs/handbook/modules/reference.html).
