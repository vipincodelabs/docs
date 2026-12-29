---
name: fastify-backend-generator
description: Generate a new Fastify TypeScript backend starter with Zod, a database choice, and Bun (default), npm, or pnpm. Use for scaffolding a backend with dependency installation, environment configuration, feature modules, database error handling, and contributor docs; not for unrelated edits to an existing API.
---

# Fastify Backend Generator

Create a runnable backend project, not just a proposed directory tree. Generate only the selected database stack.

## Start with the choices

At the start, show this menu and ask for the project name, missing database choice, and package manager together:

1. **Mongoose + MongoDB** — Fastify, TypeScript, Zod, Mongoose.
2. **Drizzle + PostgreSQL** — Fastify, TypeScript, Zod, Drizzle ORM.
3. **Prisma + PostgreSQL** — Fastify, TypeScript, Zod, Prisma ORM.

Package manager options: **Bun (default)**, **npm**, **pnpm**. Ask "Which package manager do you want: Bun (default), npm, or pnpm?" alongside the other missing choices. If the user supplies the project name and database but omits the package manager in their response, use Bun and acknowledge the default. Honor an explicit npm or pnpm choice. If all choices were already supplied, proceed without asking again.

If a name or selection is already supplied, acknowledge it instead of asking again, but still display the three database options. Wait for missing required project/database answers before generating. Do not select a database for the user. Default to a child directory named after the project. Validate the npm-compatible package name and destination; do not overwrite an existing nonempty project. Ask about a destination only if it conflicts or is ambiguous. Generating a starter does not require real credentials. Once selections are complete, generate the project, install its dependencies, and run the delivery checks without asking whether to install.

## Keep generation inside the backend

Create only the requested backend directory in the parent workspace. If the user explicitly selects the workspace root as the destination, generate directly there. Before writing, inspect existing entries so user-owned files can be preserved. Keep the existing `.agents/` folder and its skills in place; do not duplicate it into the backend or use it for caches, downloads, or scratch files.

Every delivered file must serve the backend's implementation, selected database stack, tests, build/deployment configuration, or required contributor documentation. Follow the structure contract; do not add empty placeholders, alternate scaffolds, generation reports, copied skill resources (except the required contract/checker), or unrelated integrations. Run the selected package manager from the backend directory so `package.json`, its lockfile, and `node_modules/` are not created in its parent.

Use the OS temporary directory for one-off verification scripts, downloads, logs, and disposable database data; use the package manager's normal cache outside the workspace. Do not create workspace scratch/cache/runtime folders, including `.tooling`, `.npm-cache`, or `.mongo-test`, under any name. Use an available database service or Docker for integration checks; report unavailable prerequisites instead of installing a database server in the workspace. Track temporary resources created by this run and clean them up after verification, including failure paths. Never delete pre-existing files or stop user-owned services as cleanup.

## Load the relevant guidance

Always read [structure.md](references/structure.md), [architecture.md](references/architecture.md), [environments.md](references/environments.md), and [delivery.md](references/delivery.md). Then read only the selected database reference:

- Option 1: [mongoose.md](references/mongoose.md).
- Option 2: [drizzle.md](references/drizzle.md).
- Option 3: [prisma.md](references/prisma.md).

These references specify the generated project's implementation and documentation, not extra files to copy verbatim.

## Keep the structure consistent

The layout and naming contract in [structure.md](references/structure.md) is required on every generation. Its machine-readable source is [project-structure.json](assets/project-structure.json). Copy that file and the bundled structure checker as directed; do not invent alternative filenames or folder layouts. Project name, selected stack, and package manager change, while shared paths, feature naming patterns, file roles, and package script names stay the same. Dependency updates may change code inside the files, not their ownership or names. Depart from the contract only when the user explicitly requests a structural change; record that change in the project's contract and docs.

Generate `AGENTS.md` instructions that preserve these conventions during future AI edits. Include the selected manager's `run check:structure` command in local verification and CI. Do not call the layout consistent until the checker passes.

## Resolve current packages on every generation

Do not reuse version numbers from examples, memory, or an earlier generation. Consult the current official documentation linked in the references for breaking changes. Determine the packages actually needed for the selected stack, then query the npm registry for **every direct runtime and development dependency's current `latest` version**. The helper performs read-only metadata lookups:

```sh
node <skill-directory>/scripts/resolve-latest.mjs fastify zod typescript
```

Pass the full selected package list, not just these three examples. It returns exact versions, engine requirements, peer dependencies, deprecations, and the lookup timestamp; it neither installs packages nor checks compatibility for you. For a configured alternate npm registry, use `npm view <package>@latest version engines peerDependencies deprecated --json` through the project's npm configuration instead of the public-registry helper. Never print registry credentials.

Choose a currently supported Node LTS version satisfying every engine requirement; check the Node release schedule rather than equating newest Node with LTS. Verify the Zod adapter named in current Fastify docs exists in the registry, supports the installed Fastify/Zod majors, and supplies runtime validation and serialization. Use one adapter; do not install competing providers. If the recommended package is unavailable, check the maintained community adapter and explain the selection. Inspect Fastify plugin compatibility tables as well as peer dependencies.

Use an existing compatible Node installation and the selected package manager, including installations available through the user's existing version manager. Bun is the default package manager; the generated application still runs on Node with the existing tsx development and Node test scripts. Do not switch to Bun runtime APIs or `bun test` merely because Bun was selected. Do not create `.tooling` or a workspace-local runtime under another name, or add runtime/package-manager binaries as application dependencies. If Node or the selected manager is unavailable or incompatible, report the installed and required versions, finish independent scaffolding work, and mark installation/runtime checks as blocked. Do not silently switch managers, change the system runtime automatically, or bypass engine checks.

Write exact resolved dependency versions to `package.json` before installation. Create a private application package with the supplied name, ESM, scripts, Node engines, and `packageManager` metadata pinning the selected manager and its actual version (for example, `bun@<installed-version>`). Use only that manager to install dependencies and retain only its lockfile: `bun.lock`, `package-lock.json`, or `pnpm-lock.yaml`. Follow the command table in [delivery.md](references/delivery.md) for local, CI, and Docker commands. Package metadata still comes from the npm registry regardless of the selected manager. Do not publish the package. MongoDB and PostgreSQL are server software, not npm dependencies; separately choose supported server releases, document them, and pin container image versions if supplying Compose.

Never bypass conflicts with `--force` or `--legacy-peer-deps`, silently downgrade a requested technology, or substitute an unverified version. If latest releases conflict, first look for a maintained compatible integration at its latest release. If still impossible, explain the concrete conflict and request a version-policy decision. If registry access is unavailable, leave a clearly reported incomplete resolution step; do not call cached guesses latest or fabricate a lockfile.

## Generate and finish

Implement the shared architecture, selected persistence adapter, working example feature, and environment setup. Generate one `.env.example` for a single untracked `.env`, with Zod validation in `src/config/env.ts`, non-secret profiles in `src/config/environments.ts`, and typed composition in `src/config/index.ts`; do not generate separate environment files. Include the starter docs and AI editing instructions described in the references. Prefer small, explicit composition over custom frameworks or speculative abstractions.

Install dependencies with the selected manager, run the delivery checks, fix failures, and review newly created entries in both the backend and parent workspace against the output rules above. Report the project path, chosen stack, package manager, installed versions, and any checks requiring a real database that remain unrun. Once installation and independent checks pass, end with "Your project is ready. Run `<dev-command>` to start the server," using `bun run dev`, `npm run dev`, or `pnpm run dev` to match the choice. Show `cd <project-path>` first when needed, and state any remaining `.env` and database setup before the start command. If installation or required checks fail or are blocked, report the blocker and next command instead of claiming the project is ready. Distinguish a production-oriented starter from a deployment verified in production. Do not claim runtime or database checks passed without running them.
