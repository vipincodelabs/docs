# Paper Trail: Drizzle blog classroom

Read [the HTML course](../../_docs/drizzle/index.html), then follow [the project workshop](../../_docs/drizzle/project.html).

This is an independent database track: basic TypeScript and async/await are enough to start. For an optional HTTP architecture reference, read [the Products request flow](../../_docs/fastify/architecture.html#request-walkthrough). After the blog checkpoint, [Task Desk](../../_docs/project/index.html) is a separate capstone that combines Fastify and Drizzle skills.

This independent TypeScript package teaches PostgreSQL with Drizzle ORM 0.45.2 and Drizzle Kit 0.31.5. It is a command-line data layer, with HTTP/authentication extensions assigned in the course. It does not modify the repository's MongoDB application.

Use Node.js 22+ and a running PostgreSQL server. Create a dedicated empty `drizzle_blog` database and its owning login in your database administration tool. Then, from this directory:

```powershell
npm.cmd install
Copy-Item .env.example .env
# Edit .env with your own database credentials. Keep it private.
npm.cmd run typecheck
npm.cmd run db:generate
# Review generated drizzle/*.sql and metadata before applying.
npm.cmd run db:migrate
npm.cmd run seed
npm.cmd run demo
```

Use `npm` and `cp` outside Windows. On subsequent runs, keep your existing .env. Commit your generated package-lock.json and migration files in your own project. The repository ignores .env files.

The first demo publishes the seeded draft, records a publication event and adds one view. Later runs add a view without publishing again. The output also shows a published feed, author names and comment counts. Generated ids vary.

The seed reuses the sample email/slug/tag on sequential reruns and updates sample names/titles. It is intended for classroom data, not production imports or concurrent execution.

Schema: users, posts, comments, tags, post_tags and post_events. `src/blog.ts` implements transactional publication, cursor pagination and atomic view increments. `src/demo.ts` demonstrates joins and aggregation. All short scripts close their database pool in `finally`.

The HTML course contains further questions, a worked tag-attachment function and behavior checks for a disposable database. Current v1/RC Drizzle relations examples use a different API: keep this package's version family while following its lessons.

Validated against a separate PostgreSQL 18.3 cluster: migration, seed, demo, ownership rejection, rollback, concurrent publication, atomic increments, cursor pages, constraints, nested reads and cascade behavior. The example also passes TypeScript checking.

Drizzle 0.45.2 includes the [SQL identifier escaping fix](https://github.com/advisories/GHSA-gpj5-g38j-94v9). The final runtime dependency audit reported no vulnerabilities; four moderate advisories remain in development-tool dependencies. Review current advisories before using this workshop toolchain for deployment.
