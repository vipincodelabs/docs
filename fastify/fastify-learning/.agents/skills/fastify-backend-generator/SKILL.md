---
name: fastify-backend-generator
description: Generate a new Fastify TypeScript backend starter with Zod and a choice of Mongoose/MongoDB, Drizzle/PostgreSQL, or Prisma/PostgreSQL. Use for scaffolding an npm backend with environment configuration, feature modules, database error handling, and contributor docs; not for unrelated edits to an existing API.
---

# Fastify Backend Generator

Create a runnable backend project, not just a proposed directory tree. Generate only the selected database stack.

## Start with the choices

At the start, show this menu and ask for the project name and any missing stack choice together:

1. **Mongoose + MongoDB** — Fastify, TypeScript, Zod, Mongoose.
2. **Drizzle + PostgreSQL** — Fastify, TypeScript, Zod, Drizzle ORM.
3. **Prisma + PostgreSQL** — Fastify, TypeScript, Zod, Prisma ORM.

If a name or selection is already supplied, acknowledge it instead of asking again, but still display the three options. Wait for missing required answers before generating. Do not select a database for the user. Default to npm and a child directory named after the project. Validate the npm package name and destination; do not overwrite an existing nonempty project. Ask about a destination only if it conflicts or is ambiguous. Generating a starter does not require real credentials.

## Keep generation inside the backend

Create only the requested backend directory in the parent workspace. If the user explicitly selects the workspace root as the destination, generate directly there. Before writing, inspect existing entries so user-owned files can be preserved. Keep the existing `.agents/` folder and its skills in place; do not duplicate it into the backend or use it for caches, downloads, or scratch files.

Every delivered file must serve the backend's implementation, selected database stack, tests, build/deployment configuration, or required contributor documentation. Follow the structure contract; do not add empty placeholders, alternate scaffolds, generation reports, copied skill resources (except the required contract/checker), or unrelated integrations. Run npm commands from the backend directory so `package.json`, `package-lock.json`, and `node_modules/` are not created in its parent.

Use the OS temporary directory for one-off verification scripts, downloads, logs, and disposable database data; use the package manager's normal cache outside the workspace. Do not create workspace scratch/cache/runtime folders, including `.tooling`, `.npm-cache`, or `.mongo-test`, under any name. Use an available database service or Docker for integration checks; report unavailable prerequisites instead of installing a database server in the workspace. Track temporary resources created by this run and clean them up after verification, including failure paths. Never delete pre-existing files or stop user-owned services as cleanup.

## Load the relevant guidance

Always read [structure.md](references/structure.md), [architecture.md](references/architecture.md), [environments.md](references/environments.md), and [delivery.md](references/delivery.md). Then read only the selected database reference:

- Option 1: [mongoose.md](references/mongoose.md).
- Option 2: [drizzle.md](references/drizzle.md).
- Option 3: [prisma.md](references/prisma.md).

These references specify the generated project's implementation and documentation, not extra files to copy verbatim.

## Keep the structure consistent

The layout and naming contract in [structure.md](references/structure.md) is required on every generation. Its machine-readable source is [project-structure.json](assets/project-structure.json). Copy that file and the bundled structure checker as directed; do not invent alternative filenames or folder layouts. Project name and selected stack change, while shared paths, feature naming patterns, file roles, and npm script names stay the same. Dependency updates may change code inside the files, not their ownership or names. Depart from the contract only when the user explicitly requests a structural change; record that change in the project's contract and docs.

Generate `AGENTS.md` instructions that preserve these conventions during future AI edits. Include `npm run check:structure` in local verification and CI. Do not call the layout consistent until the checker passes.

## Resolve current packages on every generation

Do not reuse version numbers from examples, memory, or an earlier generation. Consult the current official documentation linked in the references for breaking changes. Determine the packages actually needed for the selected stack, then query the npm registry for **every direct runtime and development dependency's current `latest` version**. The helper performs read-only metadata lookups:

```sh
node <skill-directory>/scripts/resolve-latest.mjs fastify zod typescript
```

Pass the full selected package list, not just these three examples. It returns exact versions, engine requirements, peer dependencies, deprecations, and the lookup timestamp; it neither installs packages nor checks compatibility for you. For a configured alternate npm registry, use `npm view <package>@latest version engines peerDependencies deprecated --json` through the project's npm configuration instead of the public-registry helper. Never print registry credentials.

Choose a currently supported Node LTS version satisfying every engine requirement; check the Node release schedule rather than equating newest Node with LTS. Verify the Zod adapter named in current Fastify docs exists in the registry, supports the installed Fastify/Zod majors, and supplies runtime validation and serialization. Use one adapter; do not install competing providers. If the recommended package is unavailable, check the maintained community adapter and explain the selection. Inspect Fastify plugin compatibility tables as well as peer dependencies.

Use an existing compatible Node/npm installation, including one available through the user's existing version manager. Do not create `.tooling` in the generated project or its parent workspace, install a workspace-local Node/npm runtime under another name, or add `node`/`npm` as application dependencies to satisfy engine requirements. If no compatible runtime is available, report the installed and required versions, finish independent scaffolding work, and mark installation and runtime checks as blocked until the prerequisite is available. Do not change the system runtime automatically or bypass engine checks.

Write exact resolved versions to `package.json`, use `npm install --save-exact` as appropriate, and retain `package-lock.json`. Create a private npm application package with the supplied name, ESM, scripts, engines, and packageManager metadata for the npm version used. Do not publish it. MongoDB and PostgreSQL are server software, not npm dependencies; separately choose supported server releases, document them, and pin container image versions if supplying Compose.

Never bypass conflicts with `--force` or `--legacy-peer-deps`, silently downgrade a requested technology, or substitute an unverified version. If latest releases conflict, first look for a maintained compatible integration at its latest release. If still impossible, explain the concrete conflict and request a version-policy decision. If registry access is unavailable, leave a clearly reported incomplete resolution step; do not call cached guesses latest or fabricate a lockfile.

## Generate and finish

Implement the shared architecture, selected persistence adapter, working example feature, and environment setup. Generate one `.env.example` for a single untracked `.env`, with Zod validation in `src/config/env.ts`, non-secret profiles in `src/config/environments.ts`, and typed composition in `src/config/index.ts`; do not generate separate environment files. Include the starter docs and AI editing instructions described in the references. Prefer small, explicit composition over custom frameworks or speculative abstractions.

Run the delivery checks, fix failures, and review newly created entries in both the backend and parent workspace against the output rules above. Report the project path, chosen stack, installed versions, commands to start, and any checks requiring a real database that remain unrun. Distinguish a production-oriented starter from a deployment verified in production. Do not claim runtime or database checks passed without running them.
