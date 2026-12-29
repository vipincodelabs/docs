# Learning library

Open [index.html](index.html) to choose a track. These pages open from disk; exercises require the tools and database listed in their lesson.

| Folder | Purpose | Source |
| --- | --- | --- |
| fastify/ | HTTP foundations, composition and testing | tools/course/basics.mjs, intermediate.mjs |
| fastify/architecture.html | Shared file-ownership reference, taught in the Products track; stable URL used by AGENTS.md | tools/course/guides.mjs and learning-path.mjs |
| products/ | Existing MongoDB application's persistence, CRUD and operations | tools/course/products-persistence.mjs, crud.mjs, advanced.mjs |
| drizzle/ | Independent PostgreSQL database classroom | tools/course/drizzle.mjs |
| project/ | Task Desk capstone you implement separately | tools/course/postgres-project.mjs |
| ecosystem/ | Optional plugin map, integration concepts and isolated labs | tools/course/guides.mjs, integrations.mjs, ecosystem-practice.mjs |
| mcp/ | Optional integration design study | tools/course/guides.mjs |
| assets/ | Shared presentation and browser interactions | course.css, course.js |

For beginners, study Fastify essentials and then Products. Drizzle can be studied independently. Task Desk requires the Fastify and SQL skills named in its prerequisites. A track checkpoint is the criterion for completion; other tracks are choices, not additional mandatory chapters.

## Maintaining the lessons

Edit `tools/course/*.mjs`, then run `npm.cmd run docs:build` and `npm.cmd run docs:check` from the repository root. HTML pages are generated outputs. The CSS and browser JavaScript in `assets/` are maintained directly.

`tools/course/tracks.mjs` owns track membership and lesson order. `learning-path.mjs` owns the hub and the lesson-specific prerequisites, practice tasks and checkpoints. `tools/build-docs.mjs` owns output paths, shared layout and link rewriting. Keep logical lesson identifiers stable when moving an output file, and update repository entry links when changing public paths.

Use this lesson structure:

1. State what the reader should know, the goal, working directory and implementation status.
2. Explain the concept with a concrete situation before presenting syntax.
3. Label complete files, fragments and conceptual patterns; name any required setup.
4. Predict the output, run the example, and explain the result and a failure case.
5. Give an independent practice task and observable checkpoint.
6. Link the official documentation and record the package family or review date where relevant.

Keep cross-project comparisons optional. Distinguish HTTP schemas from persistence schemas, injected tests from database checks, and runnable code from proposed extensions. Fetch current library documentation through Context7 before introducing API-specific changes. Preserve dated version notes unless those claims have actually been checked again.

## Organization review · 2026-11-13

The former sequence sent readers from Fastify to MongoDB, PostgreSQL and a capstone, then back to MongoDB operations. A composition lesson also combined plugin scope, database models, identity and uploads. Repeated project connections made optional topics look like prerequisites.

The library now uses six independent tracks. Database integration belongs to Products; cookies, identity and OpenAPI belong to optional integrations. Each track has local pagination, workspace guidance and checkpoints. Existing worked examples and database-specific cautions remain with their subject. Fastify plugin scope and injection testing were checked against the official Fastify 5.12.7 documentation through Context7; this pass does not certify every existing API example or dependency version.
