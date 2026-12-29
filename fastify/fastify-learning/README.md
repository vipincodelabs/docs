# Backend learning workspace

Open [_docs/index.html](_docs/index.html) in a browser. The learning library works offline and is organized into six focused tracks. Each track has its own order, prerequisites, exercises and checkpoints. Previous and Next links stay inside the selected track.

| Track | Start here | Practice environment |
| --- | --- | --- |
| Fastify essentials | [Foundations](_docs/fastify/index.html), then [composition and testing](_docs/fastify/chapter-02.html) | Small TypeScript examples; no database required for core exercises. |
| Products API · MongoDB | [Architecture](_docs/fastify/architecture.html), [persistence](_docs/products/persistence.html), [CRUD](_docs/products/crud.html), [operations](_docs/products/operations.html) | Existing application in src/ and tests/; MongoDB for persistence checks. |
| Drizzle · PostgreSQL | [Drizzle classroom](_docs/drizzle/index.html) | Runnable command-line blog data layer in examples/drizzle-blog/. |
| Task Desk capstone | [Project plan](_docs/project/index.html) | Guide and first-slice examples; build your own app in a new directory and PostgreSQL database. |
| Fastify integrations | [Coverage map](_docs/ecosystem/index.html), [concepts](_docs/ecosystem/concepts.html), [labs](_docs/ecosystem/practice.html) | Optional reading and isolated form, upload and static-file servers. |
| MCP study | [MCP concepts](_docs/mcp/index.html) | Optional design study; no MCP server is implemented in src/. |

New to backend work? Start with Fastify essentials, then Products. For database-only learning, start with Drizzle directly. Task Desk combines Fastify boundaries and Drizzle skills after those checkpoints. Optional integrations can be studied when a feature needs them.

The [feature-change recipe](_docs/fastify/architecture.html#change-recipe) explains how a requirement affects HTTP schemas, storage, repository, service, routes and tests. The architecture reference retains its existing URL so repository instructions continue to work.

The [blog example](examples/drizzle-blog/README.md) pins Drizzle ORM 0.45.2 / Kit 0.31.5 and has no finished HTTP API. The [Drizzle version review](_docs/project/database.html#drizzle-current) records its dated stable-versus-release-candidate review; it is not an instruction to upgrade. Keep each exercise on its documented package family.

See [_docs/README.md](_docs/README.md) for the topic map, documentation source files and writing conventions. Navigation was reorganized on 2026-11-13; dependency examples retain their individual review dates.

## Run the learning API

Use a maintained Node.js 22+ release and a local MongoDB server or Atlas connection.

```powershell
npm.cmd ci
Copy-Item .env.example .env
# Edit .env with your development MongoDB URI.
npm.cmd run dev
```

The API listens at http://127.0.0.1:3000. Open http://127.0.0.1:3000/reference for interactive OpenAPI documentation. This is an unauthenticated learning API; the architecture guide explains the work required before a public deployment.

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:integration  # requires a running MongoDB; creates/drops its own test database
npm.cmd run docs:build       # regenerate HTML from tools/course/*.mjs and current source files
npm.cmd run docs:check       # verify local links, anchors, and script syntax
```

Use `npm` instead of `npm.cmd` outside Windows. The `.cmd` spelling avoids PowerShell execution-policy restrictions on `npm.ps1`.

Feature code lives in `src/modules/products`. Shared application code lives in `src/lib`, Fastify infrastructure plugins in `src/plugins`, and startup configuration in `src/config`. The full file map and AI editing workflow are in the course's architecture guide. No empty utility folders are needed: add `src/utils` only for small pure helpers used by multiple features.
