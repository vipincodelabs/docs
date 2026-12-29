# Working in this repository

- Read README.md and _docs/fastify/architecture.html before changing application code.
- Keep a feature's routes, schema, service, repository and model together in src/modules/<feature>.
- Routes handle HTTP; services enforce business rules; repositories handle persistence. Avoid generic base repositories and one-line controller wrappers.
- Define request contracts once with JSON Schema and infer TypeScript types with json-schema-to-ts. Keep persistence schemas separate because storage and API contracts have different responsibilities.
- Use relative .js import specifiers in TypeScript (NodeNext ESM).
- Never use request.query or request.body as a raw MongoDB filter/update. Add allowed fields to schemas and construct operators explicitly.
- Never read, print or commit .env secrets. Maintain .env.example with placeholders.
- Prefer dependency injection through buildApp for tests. Keep real database tests in tests/integration.
- After application changes run npm.cmd run typecheck, npm.cmd test and npm.cmd run build. Run integration tests when MongoDB is available and report if not run.
- Course sources are tools/course/*.mjs; tools/build-docs.mjs renders them and embeds application snippets. Run npm.cmd run docs:build and npm.cmd run docs:check after documentation or snippet changes.
- Do not install packages, change public contracts, or introduce abstractions without a concrete task need. Explain the effect of any such change.
