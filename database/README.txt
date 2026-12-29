DATABASE NOTEBOOK

Open index.html in your browser to start.
  sql/index.html       SQL foundations: 14 chapters
  drizzle/index.html   Drizzle + Next.js blog: 16 chapters

The documentation works offline, directly from disk.
Run SQL exercises in a separate PostgreSQL database named sql_practice.
The blog app uses another database named drizzle_blog.

Editable lesson sources:
  sql/course.mjs
  drizzle/course.mjs
Shared HTML helpers: tools/docs-kit.mjs
Rebuild HTML after editing lessons or blog source:
  node tools/build-docs.mjs

Check local links and required lesson sections:
  node tools/check-docs.mjs

Optional local preview (Ctrl+C to stop):
  node tools/serve-docs.mjs
  Open http://127.0.0.1:4173

Blog setup: drizzle/blog-app/README.txt
