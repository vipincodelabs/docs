RHF Handbook
============

Open index.html in a browser. No install or server is needed to read the docs.

The handbook has 23 chapters, with source links, practical examples, and exercises.
Use the chapter sidebar, Copy/Download controls, and Mark as learned buttons.
Theme and progress are stored locally when browser storage is available.

Examples are React/TypeScript source files. Run them in your own React application.
Some examples have companion files. Their chapter explains where to put them.
shadcn examples require generated UI components and the @/ import alias.
Server Actions examples require React 19 and a Next.js App Router application.
Backend API contracts and local demo behavior are identified in their chapters.

To edit the handbook:
  1. Edit content/*.mjs, examples/*, assets/styles.css, or assets/app.js.
  2. Run: node build.mjs
  3. Run: node verify.mjs

Examples are canonical source files. The build reads them into ordinary HTML;
it never rewrites them. Companion links show each example's local dependencies.
The verifier checks that displayed source matches every corresponding download.
Context7 and official documentation were consulted on 9 December 2026.

Optional maintainer checks (not required for reading):
  npm ci
  npm run build
  npm run check
  npm run typecheck
  npm test

All form examples use Zod 4 through @hookform/resolvers/zod. Feature schemas live
beside the components. Reusable fields do not duplicate validation rules.
Typechecking includes every example, shadcn adapters, and transformed output types.
The checks/ui folder contains actual shadcn registry components and their license,
with source URLs and SHA-256 digests. They are verification fixtures; generate your
own application's UI components through the shadcn setup described in chapter 10.
Checks also cover server handlers, parsed HTTP responses, multipart validation,
schema behavior, and documented UI flows. No database/storage service is bundled.

To check the Next.js host (optional, from this folder):
  node node_modules/next/dist/bin/next build checks/next-app --webpack
  node node_modules/next/dist/bin/next start checks/next-app --port 4174 --hostname 127.0.0.1

To refresh the shadcn verification fixture intentionally:
  node --use-system-ca prepare-shadcn.mjs
Then review provenance changes and rerun typechecking/tests.

See VERIFICATION.txt for the validation performed for this edition.
