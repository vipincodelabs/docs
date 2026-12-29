import { p, code, s, table, note, exercise, sources, F, ul } from './helpers.mjs';

const edition = 'Fastify 5 · Drizzle · PostgreSQL · Researched 13 November 2026';
const page = (slug, short, title, description, sections) => ({ slug: `project/${slug}`, short, title, description, sections, edition, label: 'TASK DESK / PROJECT-BASED LEARNING' });
const c = (path, text) => code(text, `Task Desk example · ${path}`);
const links = sources;

export const postgresPlan = page('postgres-project', 'Task Desk · Plan', 'One small app. A complete backend learning path.',
  'Build Task Desk: a personal project-and-task API using Fastify 5, TypeScript, Drizzle ORM and PostgreSQL. Start with requirements, then build one vertical slice at a time.', [
  s('start', 'The project I recommend',
    p('Task Desk lets one person create projects, add tasks, move tasks through a workflow, and inspect their status history. It is small enough to finish, but richer than a plain todo list: the history gives transactions a purpose, projects give foreign keys a purpose, and filtered lists give indexes a purpose.') +
    note('How to use these four pages', 'Read this plan → <a href="postgres-database.html">design the database</a> → <a href="postgres-build.html">build the first working slice</a> → <a href="postgres-practice.html">finish and test the project</a>. These are learning instructions and original example snippets, not a second installed application. Build in a fresh directory; the existing repository remains a MongoDB course.') +
    ul(['Core scope: three tables, two feature modules, one API process, one local PostgreSQL database.', 'Use an HTTP client or PowerShell; a frontend is unnecessary for this course.', 'Keep billing, uploads, notifications, teams, queues, WebSockets and microservices outside the core project.', 'The core is a local single-user app bound to 127.0.0.1. A later identity exercise adds authentication and ownership together.']) +
    p('The four-page path is a curated route through the important backend topics, not a reproduction of every Fastify reference page. The final reading map identifies specialist topics to study later. Research used Context7 and official documentation on 13 November 2026. Fastify examples target v5; /latest/ and Drizzle docs move over time, so keep the new project’s lockfile and validate upgrades.')),
  s('requirements', 'Decide behavior before creating tables',
    table(['User story', 'Acceptance rule'], [
      ['Create a project', 'Name is trimmed, 1–80 characters; duplicate names are allowed. The returned UUID identifies the project.'],
      ['Create a task', 'Project must exist; trimmed title is 1–160 characters; description is optional up to 2,000 characters. Initial status is todo.'],
      ['Find tasks', 'Filter by project and optionally status. Order by createdAt DESC, id DESC. Return a bounded page.'],
      ['Change status', 'todo → doing → done; doing → todo; done → doing. Same-status requests return the current task and create no event.'],
      ['Edit task text', 'PATCH can change title and description; null clears description. Reject empty PATCH and unknown fields. Status has its own endpoint.'],
      ['Inspect history', 'Every actual status change creates one event atomically with the update; task creation does not create an event.'],
      ['Delete a task', 'Hard delete and cascade its history; missing task is 404. Keep project deletion outside the core API.'],
      ['Handle failures', '400 invalid input; 404 missing resource; 409 forbidden transition or stale expected status; 500 safe unexpected error.'],
    ]) +
    p('For status updates the client sends both <code>fromStatus</code> and <code>status</code>. Check the locked current row against fromStatus first; a mismatch is 409. This makes a stale client visible and lets you test concurrent writes. A matching same-status request is a no-op. History is a learning audit trail, not a permanent compliance record, because task deletion removes it.') +
    exercise('Why should a status event not be inserted after committing the task update?', 'An event failure would leave the task changed with no matching history. Both writes belong in one database transaction.')),
  s('contracts', 'Write the endpoint contract',
    table(['Method and path', 'Input', 'Success'], [
      ['POST /api/projects', '{ name }', '201 project; Location: /api/projects/:id'],
      ['GET /api/projects', 'limit 1–50 (20), offset 0–10000 (0)', '200 { items, limit, offset }'],
      ['GET /api/projects/:id', 'UUID params', '200 project or 404'],
      ['POST /api/projects/:projectId/tasks', '{ title, description? }', '201 task; Location: /api/tasks/:id'],
      ['GET /api/projects/:projectId/tasks', 'status?, limit 1–50 (20), offset 0–10000 (0)', '200 { items, limit, offset }; missing project 404'],
      ['GET /api/tasks/:id', 'UUID params', '200 task or 404'],
      ['PATCH /api/tasks/:id', '{ title?, description?: string | null }', '200 updated task'],
      ['PATCH /api/tasks/:id/status', '{ fromStatus, status }', '200 task with atomic history; or 409'],
      ['GET /api/tasks/:id/events', 'limit / offset as above', '200 envelope, ordered createdAt DESC, id DESC; missing task 404'],
      ['DELETE /api/tasks/:id', 'UUID params', '204, no response body'],
      ['GET /health/live', 'none', '200 { status: "ok" }'],
      ['GET /health/ready', 'none', '200 after bounded DB check; 503 if unavailable'],
    ]) +
    p('Project response: id, name, createdAt. Task response: id, projectId, title, description (string or null), status, createdAt, updatedAt. Event response: id, taskId, fromStatus, toStatus, createdAt. All public timestamps are ISO strings; all IDs are UUID strings. The error envelope is <code>{ error: { code, message } }</code>. Do not expose SQL, connection strings or stack traces.') +
    p('Offset pagination is easy to inspect at this scale, but inserts can shift pages. The extension exercise replaces it with a cursor containing both ordered fields. A list of tasks for an existing project with no matches is 200 with an empty items array.')),
  s('layers', 'Model, route/controller, service, repository',
    code(`HTTP request
  → Fastify route: contract, params/body/query, status and headers
  → task service: normalization and workflow decisions
  → task repository: SQL, transactions and mapping
  → Drizzle table definitions → PostgreSQL constraints

Return: database row → explicit public DTO → response schema → JSON`, 'Responsibility map') +
    table(['File', 'What you write there', 'What stays elsewhere'], [
      ['task.model.ts', 'Drizzle tables, columns, references, indexes; infer row types.', 'HTTP body schemas and business workflows.'],
      ['task.schemas.ts', 'JSON Schema for body, params, query and response; infer TypeScript with FromSchema.', 'SQL column definitions.'],
      ['task.routes.ts', 'Register paths and adapt HTTP to the service. This is the controller role.', 'Queries and transition decisions.'],
      ['task.service.ts', 'Trim titles, reject blank values, choose permitted transitions; orchestrate atomic repository operations.', 'Fastify request/reply and SQL syntax.'],
      ['task.repository.ts', 'Specific persistence operations and DTO mapping; lock rows, run transaction, insert events.', 'Raw request objects and workflow policy.'],
      ['app.ts / server.ts', 'Compose dependencies / load config, listen and handle signals.', 'Feature-specific business decisions.'],
    ]) +
    p('You asked about controllers: in Fastify a route handler already performs that job. Keep it beside the route while it is short. If HTTP mapping becomes substantial or reused, extract a task.controller.ts handler factory. Do not create a controller that only calls a service with the same arguments. Drizzle models are table definitions, not Mongoose classes; there is no document.save() lifecycle.') +
    code(`task-desk/
  src/
    app.ts
    server.ts
    config/env.ts
    db/client.ts                 # create pool and typed Drizzle client
    db/schema.ts                 # re-export feature tables for Drizzle Kit
    lib/app-error.ts
    modules/
      projects/
        project.model.ts
        project.schemas.ts
        project.repository.ts
        project.service.ts
        project.routes.ts
      tasks/
        task.model.ts            # tasks + task_events live together
        task.schemas.ts
        task.repository.ts
        task.service.ts
        task.routes.ts
  tests/tasks.test.ts
  tests/integration/tasks.test.ts
  drizzle/                       # generated SQL + metadata; commit both
  drizzle.config.ts
  compose.yaml
  .env.example
  package.json
  tsconfig.json`, 'Target structure · add files as their milestone needs them') +
    p('Dependency injection is a concrete need here: buildApp accepts a task repository so HTTP tests do not need PostgreSQL. Keep the interface feature-specific. Use relative .js import specifiers in TypeScript because NodeNext emits ESM.')),
  s('milestones', 'Build in eight small milestones',
    table(['Step', 'Deliverable', 'Stop and demonstrate'], [
      ['1 · Foundation', 'Fresh package, TypeScript ESM, buildApp, health/live, one inject test.', 'Test runs without a TCP port or database.'],
      ['2 · Database', 'Three tables, migration, pool lifecycle, seed project.', 'Fresh database can be recreated from committed migrations.'],
      ['3 · First slice', 'Create task + get task, schemas, service, repository, errors.', 'Valid request is 201; malformed input 400; missing project 404.'],
      ['4 · CRUD', 'Project routes; task lists, PATCH text and DELETE.', 'Bounds, missing rows and response fields have tests.'],
      ['5 · Workflow', 'Status endpoint and atomic history transaction.', 'Two stale concurrent updates cannot both succeed.'],
      ['6 · Fastify composition', 'Scoped hooks, decoration exercise, OpenAPI and security plugins.', 'Public health does not inherit feature authentication hooks.'],
      ['7 · Reliability', 'Real DB tests, graceful shutdown, readiness and logs.', 'Rollback and teardown demonstrated against PostgreSQL.'],
      ['8 · Review', 'Read queries/indexes; write README; optional identity extension.', 'Explain every layer and run a complete acceptance script.'],
    ]) +
    p('Spend one or more sessions per milestone. Read the relevant official section just before using it; write the code, prove the behavior, then continue. Do not scaffold every folder and package on day one.') +
    links([['Fastify documentation entry point', 'https://fastify.dev/docs/latest/'], ['Fastify routes', F('Routes')], ['Fastify encapsulation', F('Encapsulation')]])),
]);

export const postgresDatabase = page('postgres-database', 'Task Desk · Database', 'Design the data before the queries.',
  'Turn requirements into relations, constraints and query-driven indexes. Then express that design in Drizzle and practise reviewed SQL migrations.', [
  s('drizzle-current', 'Drizzle review: stable releases and v1 release candidates',
    p('Checked on 13 November 2026 using Context7, official Drizzle docs and the npm registry. The registry latest tags are drizzle-orm 0.45.4 and drizzle-kit 0.31.11; the rc tags are 1.0.0-rc.5 for both. A release candidate (RC) is a preview before a final release. The current PostgreSQL quickstart explicitly installs @rc, so its newest examples can differ from the stable packages.') +
    p('This course stays on the stable 0.x pair and now pins it in the setup commands. The existing table definitions, array-style index/check callbacks, $inferSelect/$inferInsert, SQL-like queries and transaction examples do not need a rewrite just because the website shows v1. The connection example now uses the documented drizzle({ client: pool }) spelling; drizzle(pool) is also supported by the stable release.') +
    table(['What you see', 'What to do'], [
      ['drizzle-orm and drizzle-kit', 'ORM builds/runs typed queries in the app. Kit is the development CLI that generates and applies schema changes. Install the documented pair together.'],
      ['generate / migrate / push', 'generate writes SQL files. migrate applies them. push changes the database directly; keep the reviewed generate + migrate workflow here.'],
      ['relations / defineRelations / db.query', 'Relational query APIs differ between 0.x and v1. This course uses select().from() and explicit joins instead; a SQL foreign key still works without a Drizzle relations declaration.'],
      ['An existing 0.x project upgrading to v1', 'Read the PostgreSQL v1 upgrade guide first. Migration files/metadata and the migration tracking table change; the guide includes drizzle-kit up. Try the full upgrade on a disposable copy before changing a database you need.'],
    ]) +
    code(`# Read-only version checks; do not print your environment file.
npm.cmd view drizzle-orm dist-tags.latest
npm.cmd view drizzle-kit dist-tags.latest
npm.cmd view drizzle-orm dist-tags.rc
npm.cmd view drizzle-kit dist-tags.rc
# In your Task Desk project, see the installed pair:
npm.cmd ls drizzle-orm drizzle-kit`, 'PowerShell · check before a future upgrade') +
    exercise('You installed the stable pair. A tutorial uses defineRelations from v1. Should you paste it into this project?', 'First check the tutorial version. Use the matching 0.x documentation or plan a deliberate upgrade of ORM and Kit. Mixing snippets from different versions can fail even when both examples are correct.') +
    links([['Current PostgreSQL connection guide (uses RC installs)', 'https://orm.drizzle.team/docs/get-started-postgresql'], ['Drizzle release notes', 'https://orm.drizzle.team/docs/latest-releases'], ['PostgreSQL v1 upgrade guide source', 'https://github.com/drizzle-team/drizzle-orm-docs/blob/main/src/content/docs/pg/upgrade-v1.mdx'], ['Kit command overview', 'https://orm.drizzle.team/docs/kit-overview']])),
  s('design', 'Plan relationships and invariants',
    code(`projects (1) ───────────< tasks (many)
  id PK                    id PK
  name                     project_id FK → projects.id RESTRICT
  created_at               title, description, status
                           created_at, updated_at
                                │ (1)
                                └────< task_events (many)
                                         id PK
                                         task_id FK → tasks.id CASCADE
                                         from_status, to_status, created_at`, 'Entity relationship sketch') +
    p('Start with nouns, then ownership and deletion. A task belongs to exactly one project; an event belongs to exactly one task. Keep project names out of task rows and task titles out of events. Fetch them with a join if needed. Store only actual status transitions, not a second complete copy of every task.') +
    table(['Choice', 'Reason and consequence'], [
      ['UUID primary keys', 'Public IDs can be generated by PostgreSQL. A UUID does not provide authorization.'],
      ['timestamptz', 'Represents an instant. Return ISO strings; display timezone is a client choice.'],
      ['Nullable description', 'null means absent. An empty string is allowed; title must contain non-whitespace characters.'],
      ['PostgreSQL enum for status', 'Three known values enforced in every writer. Future changes require a migration.'],
      ['No unique task title', 'Two tasks can have the same title; the requirement does not justify a unique constraint.'],
      ['Project deletion RESTRICT', 'Accidental project deletion cannot erase all work. No delete-project endpoint in this scope.'],
      ['Task deletion CASCADE', 'Deleting a task intentionally deletes its history. Change this policy if retention becomes a requirement.'],
    ]) +
    p('A foreign key protects existence even if the service checked earlier. A CHECK protects row-local rules; a service decides workflow rules involving the old and new state. Do not try to enforce cross-row history consistency with a CHECK.')),
  s('models', 'Write the persistence models',
    c('src/modules/projects/project.model.ts', `import { sql } from 'drizzle-orm';
import { pgTable, uuid, varchar, timestamp, check } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 80 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [check('projects_name_nonblank', sql\`length(btrim(\${t.name})) > 0\`)]);

export type ProjectRow = typeof projects.$inferSelect;`) +
    c('src/modules/tasks/task.model.ts', `import { sql } from 'drizzle-orm';
import { pgTable, pgEnum, uuid, varchar, text, timestamp, index, check } from 'drizzle-orm/pg-core';
import { projects } from '../projects/project.model.js';

export const taskStatus = pgEnum('task_status', ['todo', 'doing', 'done']);
export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull()
    .references(() => projects.id, { onDelete: 'restrict' }),
  title: varchar('title', { length: 160 }).notNull(),
  description: text('description'),
  status: taskStatus('status').default('todo').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  check('tasks_title_nonblank', sql\`length(btrim(\${t.title})) > 0\`),
  check('tasks_description_length', sql\`\${t.description} IS NULL OR length(\${t.description}) <= 2000\`),
  index('tasks_project_created_idx').on(t.projectId, t.createdAt, t.id),
  index('tasks_project_status_created_idx').on(t.projectId, t.status, t.createdAt, t.id),
]);

export const taskEvents = pgTable('task_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  taskId: uuid('task_id').notNull()
    .references(() => tasks.id, { onDelete: 'cascade' }),
  fromStatus: taskStatus('from_status').notNull(),
  toStatus: taskStatus('to_status').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  check('task_events_changed', sql\`\${t.fromStatus} <> \${t.toStatus}\`),
  index('task_events_task_created_idx').on(t.taskId, t.createdAt, t.id),
]);

export type TaskRow = typeof tasks.$inferSelect;
export type NewTaskRow = typeof tasks.$inferInsert;`) +
    c('src/db/schema.ts', `export { projects } from '../modules/projects/project.model.js';
export { tasks, taskEvents, taskStatus } from '../modules/tasks/task.model.js';`) +
    p('Export every table and enum through the schema entry. $inferSelect describes stored rows; $inferInsert describes database insert requirements. Neither replaces API validation. Database defaults make some insert fields optional even though the API must prohibit a client from choosing them. updatedAt is not automatically changed by defaultNow(): explicitly set it on every update.') +
    links([['Drizzle schema declarations', 'https://orm.drizzle.team/docs/sql-schema-declaration'], ['Drizzle constraints and indexes', 'https://orm.drizzle.team/docs/indexes-constraints'], ['PostgreSQL constraints', 'https://www.postgresql.org/docs/current/ddl-constraints.html']])),
  s('indexes', 'Choose indexes from your actual reads',
    table(['Query', 'Index / reasoning'], [
      ['Task by id', 'Primary key index already exists.'],
      ['Tasks in project, newest first', '(project_id, created_at, id); reverse scan supports DESC/DESC after equality on project_id.'],
      ['Tasks in project and status, newest first', '(project_id, status, created_at, id). Without a status predicate, this does not replace the first list index.'],
      ['History for task', '(task_id, created_at, id) supports task lookup, ordering and cascading-delete lookup.'],
      ['Project list', 'Tiny core dataset: start without another index; measure before adding one.'],
    ]) +
    p('PostgreSQL does not automatically create an index on the referencing side of every foreign key. The task and event indexes above cover those lookup prefixes. More indexes make writes and migrations cost more. Use representative data and EXPLAIN (ANALYZE, BUFFERS) on SELECT queries; a tiny table may correctly use a sequential scan.') +
    exercise('Why include id after createdAt?', 'Timestamps can tie. A unique tie-breaker gives deterministic order, and later forms the second part of a cursor.') +
    links([['PostgreSQL indexes', 'https://www.postgresql.org/docs/current/indexes.html']])),
  s('setup', 'Create a fresh project and local database',
    p('Use a maintained Node.js 22+ release, npm, and PostgreSQL 18 for this learning target. Docker Compose is optional: an existing local PostgreSQL instance works too. Commands below are instructions for your new Task Desk directory; no Drizzle/PostgreSQL packages have been installed into this MongoDB workspace.') +
    code(`mkdir task-desk
cd task-desk
npm.cmd init -y
npm.cmd pkg set type=module
npm.cmd install fastify@5 drizzle-orm@0.45.4 pg json-schema-to-ts
npm.cmd install -D typescript tsx drizzle-kit@0.31.11 @types/node @types/pg
# Create the files below, then create the src and tests folders as needed.
# Keep package-lock.json; record the installed versions in your README.`, 'PowerShell · new directory') +
    p('Fastify provides HTTP; Drizzle provides typed SQL; pg provides PostgreSQL connections; json-schema-to-ts infers API types. drizzle-kit generates/applies migrations; tsx runs TypeScript during development. Install the default stable Drizzle release, not a beta/tagged experimental version, and keep ORM and Kit compatible. These examples use SQL-like select/insert/update APIs rather than the evolving relational-query API.') +
    c('compose.yaml', `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_USER: taskdesk
      POSTGRES_PASSWORD: local_practice_only
      POSTGRES_DB: taskdesk_dev
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - taskdesk_pg:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskdesk -d taskdesk_dev"]
      interval: 5s
      timeout: 3s
      retries: 10
volumes:
  taskdesk_pg:`) +
    p('The password above is a disposable local example, never a deployed credential. PostgreSQL 18 container storage uses the /var/lib/postgresql volume target. Keep the image major and volume layout together; changing a major tag is not a database upgrade procedure.') +
    c('.env.example', `DATABASE_URL=postgresql://taskdesk:local_practice_only@127.0.0.1:5432/taskdesk_dev
PORT=3000
LOG_LEVEL=info`) +
    c('.gitignore', `node_modules/
dist/
.env
.env.*
!.env.example`) +
    c('tsconfig.json', `{
  "compilerOptions": {
    "target": "ES2022", "module": "NodeNext", "moduleResolution": "NodeNext",
    "strict": true, "esModuleInterop": true, "skipLibCheck": true,
    "outDir": "dist", "rootDir": ".", "noEmitOnError": true
  },
  "include": ["src/**/*.ts", "tests/**/*.ts", "drizzle.config.ts"]
}`) +
    c('package.json · merge scripts into generated package', `"scripts": {
  "dev": "node --env-file=.env --import tsx --watch src/server.ts",
  "typecheck": "tsc --noEmit",
  "build": "tsc",
  "start": "node --env-file=.env dist/src/server.js",
  "test": "node --import tsx --test tests/*.test.ts",
  "test:integration": "node --env-file=.env.test --import tsx --test tests/integration/*.test.ts",
  "db:generate": "node --env-file=.env ./node_modules/drizzle-kit/bin.cjs generate",
  "db:migrate": "node --env-file=.env ./node_modules/drizzle-kit/bin.cjs migrate",
  "db:studio": "node --env-file=.env ./node_modules/drizzle-kit/bin.cjs studio"
}`) +
    p('The scripts fragment belongs inside package.json, alongside dependencies; it is not the whole file. The explicit Node --env-file wrapper loads variables for Kit without another dotenv dependency. Outside PowerShell use npm instead of npm.cmd.') +
    links([['Official PostgreSQL container instructions', 'https://hub.docker.com/_/postgres'], ['Drizzle PostgreSQL drivers', 'https://orm.drizzle.team/docs/get-started-postgresql']])),
  s('migrations', 'Treat migrations as reviewed changes',
    c('drizzle.config.ts', `import { defineConfig } from 'drizzle-kit';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required');
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: { url },
});`) +
    code(`Copy-Item .env.example .env
docker compose up -d --wait
# After writing/exporting the table models:
npm.cmd run db:generate
# Inspect drizzle/*.sql: enums, tables, FKs, checks and indexes.
npm.cmd run db:migrate
# Re-run migrate: no already-applied migration should execute again.
npm.cmd run db:studio`, 'PowerShell · migration loop') +
    p('Workflow: change the model → generate SQL → read the SQL → apply to local development → test on an empty test database → commit models, SQL and migration metadata. Generate creates files; migrate changes the database. Do not edit an already-applied migration; create a new forward migration. For a non-null column on existing rows, plan an add/backfill/enforce sequence rather than assuming old rows satisfy it.') +
    p('Use generate + migrate to learn a reviewable history. push is useful for disposable experiments but is not this project’s delivery workflow. Never drop a development volume to “fix” a schema that contains data you need. Test rebuilding on a separate empty database. Seed one project after migration; the first slice shows the SQL and later replaces that step with the project-create route.') +
    links([['Drizzle Kit overview', 'https://orm.drizzle.team/docs/kit-overview'], ['Drizzle configuration', 'https://orm.drizzle.team/docs/drizzle-config-file']])),
]);

export const postgresBuild = page('postgres-build', 'Task Desk · Build', 'Follow one request through every layer.',
  'A complete first slice: create a task, retrieve it, and change its status with atomic history. Add the remaining CRUD endpoints as deliberate exercises.', [
  s('order', 'Build these files in dependency order',
    p('First create the models, config and scripts from the database page. Then create every file below, in order. This slice exposes health/live, POST /api/projects/:projectId/tasks, GET /api/tasks/:id and PATCH /api/tasks/:id/status. The other endpoints in the plan are milestone exercises, not hidden implementations.') +
    note('Before running', 'Create a project using the seed SQL at the end of this page. Finish the project-create endpoint in milestone 4. Code labels name files in your new Task Desk project, not working files in this existing repository.')),
  s('config', 'Validate startup configuration and own the pool',
    c('src/config/env.ts', `export function readConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is required');
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535');
  }
  const logLevel = process.env.LOG_LEVEL ?? 'info';
  if (!['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'].includes(logLevel)) {
    throw new Error('LOG_LEVEL is invalid');
  }
  return { databaseUrl, port, logLevel };
}`) +
    c('src/db/client.ts', `import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

export function createDatabase(url: string) {
  const pool = new pg.Pool({
    connectionString: url, max: 5,
    connectionTimeoutMillis: 2000, idleTimeoutMillis: 30000,
    statement_timeout: 3000,
  });
  const db = drizzle({ client: pool });
  return { db, pool };
}
export type Database = ReturnType<typeof createDatabase>['db'];`) +
    p('Create one pool per application instance, not one per request. The application owns pool.end() through onClose. Register a pool error listener for idle-client errors and verify connectivity at startup. Time limits keep a blocked status update from waiting indefinitely. A typed database client does not require global Fastify decoration; explicit dependency injection keeps this first slice straightforward.') +
    links([['Drizzle node-postgres connection', 'https://orm.drizzle.team/docs/get-started-postgresql'], ['node-postgres pool API', 'https://node-postgres.com/apis/pool']])),
  s('schemas', 'Define HTTP contracts once',
    c('src/modules/tasks/task.schemas.ts', `import type { FromSchema } from 'json-schema-to-ts';

export const statusSchema = { type: 'string', enum: ['todo', 'doing', 'done'] } as const;
const uuidSchema = { type: 'string', format: 'uuid' } as const;
export const projectParams = {
  type: 'object', additionalProperties: false, required: ['projectId'],
  properties: { projectId: uuidSchema },
} as const;
export const taskParams = {
  type: 'object', additionalProperties: false, required: ['id'],
  properties: { id: uuidSchema },
} as const;
export const createTaskBody = {
  type: 'object', additionalProperties: false, required: ['title'],
  properties: {
    title: { type: 'string', minLength: 1, maxLength: 160 },
    description: { type: 'string', maxLength: 2000 },
  },
} as const;
export const changeStatusBody = {
  type: 'object', additionalProperties: false, required: ['fromStatus', 'status'],
  properties: { fromStatus: statusSchema, status: statusSchema },
} as const;
export const taskResponse = {
  type: 'object', additionalProperties: false,
  required: ['id', 'projectId', 'title', 'description', 'status', 'createdAt', 'updatedAt'],
  properties: {
    id: uuidSchema, projectId: uuidSchema,
    title: { type: 'string' }, description: { type: ['string', 'null'] },
    status: statusSchema,
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
} as const;
export const errorResponse = {
  type: 'object', additionalProperties: false, required: ['error'],
  properties: { error: {
    type: 'object', additionalProperties: false, required: ['code', 'message'],
    properties: { code: { type: 'string' }, message: { type: 'string' } },
  } },
} as const;
export const errors = {
  400: errorResponse, 404: errorResponse, 409: errorResponse,
  415: errorResponse, 500: errorResponse,
} as const;
export type CreateTaskInput = FromSchema<typeof createTaskBody>;
export type ChangeStatusInput = FromSchema<typeof changeStatusBody>;
export type TaskDto = FromSchema<typeof taskResponse>;
export type TaskStatus = FromSchema<typeof statusSchema>;
export type ProjectParams = FromSchema<typeof projectParams>;
export type TaskParams = FromSchema<typeof taskParams>;`) +
    p('Full object schemas are used for Fastify v5. JSON Schema validates at runtime; FromSchema supplies compile-time types. A title of spaces passes the length check, so the service trims and rejects it. Configure removeAdditional: false to reject extra fields rather than silently removing them. Response schemas control serialization; map DTOs explicitly as well.') +
    links([['Fastify validation and serialization', F('Validation-and-Serialization')], ['Fastify type providers and scope', F('Type-Providers')]])),
  s('errors', 'Use one public error policy',
    c('src/lib/app-error.ts', `export class AppError extends Error {
  constructor(
    public readonly statusCode: 400 | 404 | 409,
    public readonly code: string,
    message: string,
  ) { super(message); }
}`) +
    p('Expected failures have a public code and message. The app’s error handler below maps validation failures and other HTTP errors, logs unexpected errors, and keeps internal error details out of responses. Database-specific interpretation belongs near the query. Catch only constraints you deliberately recognize; do not turn every database failure into 400.')),
  s('repository', 'Repository: SQL and an atomic status operation',
    c('src/modules/tasks/task.repository.ts', `import { eq } from 'drizzle-orm';
import type { Database } from '../../db/client.js';
import { AppError } from '../../lib/app-error.js';
import { projects } from '../projects/project.model.js';
import { tasks, taskEvents, type TaskRow } from './task.model.js';
import type { CreateTaskInput, TaskDto, TaskStatus } from './task.schemas.js';

type NewTask = CreateTaskInput & { projectId: string };
// Service supplies policy; repository owns the SQL transaction and lock.
export interface TaskRepository {
  projectExists(id: string): Promise<boolean>;
  create(input: NewTask): Promise<TaskDto>;
  findById(id: string): Promise<TaskDto | null>;
  changeStatus(id: string, decide: (current: TaskStatus) => TaskStatus): Promise<TaskDto | null>;
}

function dto(row: TaskRow): TaskDto {
  return {
    id: row.id, projectId: row.projectId, title: row.title,
    description: row.description, status: row.status,
    createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString(),
  };
}
function isProjectForeignKey(error: unknown): boolean {
  // Drizzle may wrap the pg error in cause. Inspect only known fields.
  for (let depth = 0; depth < 3 && error && typeof error === 'object'; depth++) {
    const e = error as { code?: string; constraint?: string; cause?: unknown };
    if (e.code === '23503' && e.constraint === 'tasks_project_id_projects_id_fk') return true;
    error = e.cause;
  }
  return false;
}

export function createTaskRepository(db: Database): TaskRepository {
  return {
    async projectExists(id) {
      const [row] = await db.select({ id: projects.id }).from(projects)
        .where(eq(projects.id, id)).limit(1);
      return Boolean(row);
    },
    async create(input) {
      try {
        const [row] = await db.insert(tasks).values({
          projectId: input.projectId, title: input.title,
          description: input.description ?? null,
        }).returning();
        return dto(row!);
      } catch (error) {
        if (isProjectForeignKey(error)) {
          throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found');
        }
        throw error;
      }
    },
    async findById(id) {
      const [row] = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
      return row ? dto(row) : null;
    },
    async changeStatus(id, decide) {
      return db.transaction(async (tx) => {
        const [current] = await tx.select().from(tasks)
          .where(eq(tasks.id, id)).for('update');
        if (!current) return null;
        const next = decide(current.status);
        if (next === current.status) return dto(current);
        const [changed] = await tx.update(tasks)
          .set({ status: next, updatedAt: new Date() })
          .where(eq(tasks.id, id)).returning();
        await tx.insert(taskEvents).values({
          taskId: id, fromStatus: current.status, toStatus: next,
        });
        return dto(changed!);
      });
    },
  };
}`) +
    p('Verify the generated foreign-key constraint name in your migration; adjust the named-error mapping if your pinned Kit release generates a different name. A pre-check improves the ordinary missing-project message; the foreign key still handles a deletion racing that check. Parameterized Drizzle operators receive specific values, never an arbitrary HTTP filter.') +
    p('The service’s synchronous decide callback runs after SELECT FOR UPDATE, while the row is locked. A second writer waits and then sees the latest committed status under Read Committed. Throwing inside the transaction rolls back both writes. This small callback boundary keeps the business rule in the service without inventing a generic transaction framework. Never make network requests while holding this lock.') +
    links([['Drizzle transactions', 'https://orm.drizzle.team/docs/transactions'], ['Drizzle select and locking', 'https://orm.drizzle.team/docs/select'], ['PostgreSQL row locks', 'https://www.postgresql.org/docs/current/explicit-locking.html'], ['PostgreSQL Read Committed', 'https://www.postgresql.org/docs/current/transaction-iso.html']])),
  s('service', 'Service: normalization and workflow policy',
    c('src/modules/tasks/task.service.ts', `import { AppError } from '../../lib/app-error.js';
import type { TaskRepository } from './task.repository.js';
import type { CreateTaskInput, ChangeStatusInput, TaskStatus } from './task.schemas.js';

const allowed: Record<TaskStatus, readonly TaskStatus[]> = {
  todo: ['doing'], doing: ['todo', 'done'], done: ['doing'],
};
export function createTaskService(repo: TaskRepository) {
  return {
    async create(projectId: string, input: CreateTaskInput) {
      const title = input.title.trim();
      if (!title) throw new AppError(400, 'INVALID_TITLE', 'Title cannot be blank');
      if (!await repo.projectExists(projectId)) {
        throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found');
      }
      return repo.create({ projectId, title, description: input.description });
    },
    async get(id: string) {
      const task = await repo.findById(id);
      if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
      return task;
    },
    async changeStatus(id: string, input: ChangeStatusInput) {
      const task = await repo.changeStatus(id, (current) => {
        if (current !== input.fromStatus) {
          throw new AppError(409, 'STALE_STATUS', 'Task status has changed; reload the task');
        }
        if (current === input.status) return current;
        if (!allowed[current].includes(input.status)) {
          throw new AppError(409, 'INVALID_TRANSITION', 'Status transition is not allowed');
        }
        return input.status;
      });
      if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
      return task;
    },
  };
}`) +
    p('Services accept typed data, not FastifyRequest. HTTP validation is still required: TypeScript cannot validate bytes from a client. Keep direct non-HTTP callers behind their own validation boundary if you add them.')),
  s('routes', 'Route handlers perform the controller role',
    c('src/modules/tasks/task.routes.ts', `import type { FastifyPluginAsync } from 'fastify';
import type { TaskRepository } from './task.repository.js';
import { createTaskService } from './task.service.js';
import {
  createTaskBody, changeStatusBody, taskResponse, projectParams, taskParams, errors,
  type CreateTaskInput, type ChangeStatusInput, type ProjectParams, type TaskParams,
} from './task.schemas.js';

export const taskRoutes: FastifyPluginAsync<{ repository: TaskRepository }> = async (app, opts) => {
  const service = createTaskService(opts.repository);
  app.post<{ Params: ProjectParams; Body: CreateTaskInput }>('/projects/:projectId/tasks', {
    schema: { params: projectParams, body: createTaskBody, response: { 201: taskResponse, ...errors } },
  }, async (request, reply) => {
    const task = await service.create(request.params.projectId, request.body);
    return reply.code(201).header('Location', '/api/tasks/' + task.id).send(task);
  });
  app.get<{ Params: TaskParams }>('/tasks/:id', {
    schema: { params: taskParams, response: { 200: taskResponse, ...errors } },
  }, async (request) => service.get(request.params.id));
  app.patch<{ Params: TaskParams; Body: ChangeStatusInput }>('/tasks/:id/status', {
    schema: { params: taskParams, body: changeStatusBody, response: { 200: taskResponse, ...errors } },
  }, async (request) => service.changeStatus(request.params.id, request.body));
};`) +
    p('These route generics reference types inferred from schemas; they do not duplicate the contracts. An alternative is the official json-schema-to-ts type provider. If you use it, apply withTypeProvider inside each plugin scope because type-provider inference does not automatically propagate to child scopes. Avoid mixing async return handlers with done callbacks.')),
  s('app', 'Compose, close and start the application',
    c('src/app.ts', `import Fastify from 'fastify';
import { createDatabase } from './db/client.js';
import { AppError } from './lib/app-error.js';
import { createTaskRepository, type TaskRepository } from './modules/tasks/task.repository.js';
import { taskRoutes } from './modules/tasks/task.routes.js';

type Options = { databaseUrl?: string; repository?: TaskRepository; logLevel?: string };
export async function buildApp(options: Options = {}) {
  const app = Fastify({
    logger: options.logLevel ? {
      level: options.logLevel,
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    } : false,
    bodyLimit: 64 * 1024,
    ajv: { customOptions: { removeAdditional: false } },
  });
  app.setErrorHandler((error, request, reply) => {
    const err = error as { validation?: unknown; statusCode?: number };
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send({ error: { code: error.code, message: error.message } });
    }
    if (err.validation) {
      return reply.code(400).send({ error: { code: 'VALIDATION_ERROR', message: 'Request does not match the schema' } });
    }
    const status = err.statusCode && err.statusCode >= 400 && err.statusCode < 500
      ? err.statusCode : 500;
    if (status === 500) request.log.error({ err: error }, 'request failed');
    return reply.code(status).send({ error: {
      code: status === 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR',
      message: status === 500 ? 'Unexpected server error' : 'Request rejected',
    } });
  });
  app.setNotFoundHandler((_request, reply) => reply.code(404)
    .send({ error: { code: 'ROUTE_NOT_FOUND', message: 'Route not found' } }));
  try {
    let repository = options.repository;
    if (!repository) {
      if (!options.databaseUrl) throw new Error('databaseUrl or repository is required');
      const { db, pool } = createDatabase(options.databaseUrl);
      app.addHook('onClose', async () => { await pool.end(); });
      pool.on('error', (err) => app.log.error({ err }, 'idle database client error'));
      await pool.query('select 1');
      repository = createTaskRepository(db);
      app.get('/health/ready', async (_request, reply) => {
        try { await pool.query('select 1'); return { status: 'ok' }; }
        catch { return reply.code(503).send({ status: 'unavailable' }); }
      });
    }
    app.get('/health/live', async () => ({ status: 'ok' }));
    await app.register(taskRoutes, { prefix: '/api', repository });
    await app.ready();
    return app;
  } catch (error) { await app.close(); throw error; }
}`) +
    c('src/server.ts', `import { buildApp } from './app.js';
import { readConfig } from './config/env.js';

try {
  const config = readConfig();
  const app = await buildApp({ databaseUrl: config.databaseUrl, logLevel: config.logLevel });
  let stopping = false;
  async function stop() {
    if (stopping) return;
    stopping = true;
    const deadline = setTimeout(() => process.exit(1), 10000);
    deadline.unref();
    try { await app.close(); }
    catch (err) { app.log.error({ err }, 'shutdown failed'); process.exitCode = 1; }
    finally { clearTimeout(deadline); }
  }
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  try { await app.listen({ port: config.port, host: '127.0.0.1' }); }
  catch (err) {
    app.log.error({ err }, 'listen failed');
    await app.close();
    process.exitCode = 1;
  }
} catch {
  // Avoid printing configuration or connection errors containing credentials.
  console.error('Startup failed. Check configuration and database availability.');
  process.exitCode = 1;
}`) +
    p('Tests inject a repository and never create a pool. Readiness is registered only in the real-database mode; it is not a fake green check in unit tests. The pool’s connection and statement timeouts bound that probe. app.ready catches plugin boot errors before listen. The shutdown deadline covers stuck requests; onClose releases the pool after Fastify drains requests.') +
    links([['Fastify hooks', F('Hooks')], ['Fastify errors', F('Errors')], ['Fastify logging', F('Logging')]])),
  s('run', 'Run the first slice and inspect the result',
    code(`-- Run in a local SQL client connected to taskdesk_dev after migration:
INSERT INTO projects (name) VALUES ('Learn Fastify') RETURNING id;
-- Copy the returned UUID for the requests below.`, 'SQL · temporary seed until project-create exists') +
    code(`npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
# In another PowerShell terminal:
$projectId = 'REPLACE_WITH_RETURNED_UUID'
$task = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:3000/api/projects/$projectId/tasks" -ContentType 'application/json' -Body '{"title":"Learn validation"}'
Invoke-RestMethod -Uri "http://127.0.0.1:3000/api/tasks/$($task.id)"
Invoke-RestMethod -Method Patch -Uri "http://127.0.0.1:3000/api/tasks/$($task.id)/status" -ContentType 'application/json' -Body '{"fromStatus":"todo","status":"doing"}'
# Inspect tasks and task_events in your SQL client / Drizzle Studio.
# Repeat the old fromStatus=todo request: expect 409.`, 'PowerShell · smoke test') +
    p('Check that the response excludes unexpected database fields, description is null when omitted, dates are strings and one event exists after the transition. Change todo directly to done on a fresh task and expect 409 with no row change or event. Now continue to the practice page rather than adding unrelated features.')),
]);

export const postgresPractice = page('postgres-practice', 'Task Desk · Practice', 'Finish, test, and explain what you built.',
  'Turn the first slice into a complete small API. Each exercise has a bounded implementation target, tests, and official reading for the Fastify concept it teaches.', [
  s('remaining', 'Finish CRUD without growing the domain',
    table(['Exercise', 'Implementation guide', 'Evidence'], [
      ['Project create, get and list', 'Use the task-layer pattern. Trim name; reject blank; insert returning. List with bounded limit/offset and createdAt + id ordering.', '201 + Location; 400 blank; 404 unknown UUID; bounded page.'],
      ['Task lists', 'Validate projectId, status enum, integer limit/offset. Check project existence. Construct only allowed eq/and predicates. Select explicit public fields.', 'Existing empty project → []; missing project → 404; invalid limit/status → 400.'],
      ['PATCH text', 'Schema: additionalProperties false, minProperties 1, title? and description? (string or null). Trim title if present. Build set only from provided properties; updatedAt always explicit.', 'Missing description is unchanged; null clears it; empty body/status field rejected.'],
      ['DELETE task', 'Use delete().where(eq(id)).returning({ id }). No returned row → 404. Respond 204 with no JSON.', 'Task and events disappear together through FK cascade.'],
      ['History list', 'Check task exists; select explicit event DTOs; bound page and order createdAt DESC, id DESC.', 'No events → []; deleted/missing task → 404.'],
    ]) +
    c('task.schemas.ts · list schema exercise', `export const taskListQuery = {
  type: 'object', additionalProperties: false,
  properties: {
    status: statusSchema,
    limit: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
    offset: { type: 'integer', minimum: 0, maximum: 10000, default: 0 },
  },
} as const;
// Infer FromSchema<typeof taskListQuery>. Apply ?? defaults in service too.
// Ajv coerces ordinary query strings to declared number types.`) +
    code(`// Inside your repository list method, with validated scalar arguments:
const rows = await db.select().from(tasks).where(and(
  eq(tasks.projectId, projectId),
  status === undefined ? undefined : eq(tasks.status, status),
)).orderBy(desc(tasks.createdAt), desc(tasks.id)).limit(limit).offset(offset);
// Import and, eq, desc from drizzle-orm. Map rows to DTOs.
// Return { items, limit, offset }; do not accept client-selected SQL columns.`, 'Focused query sketch · extend your repository interface') +
    p('When adding a new operation, extend the real repository, injected fake, service, route schema and tests together. Do not copy one broad Partial&lt;TaskRow&gt; type into every layer. A text PATCH must not gain projectId or status merely because those fields exist in storage.') +
    links([['Drizzle selects and pagination', 'https://orm.drizzle.team/docs/select'], ['Drizzle update', 'https://orm.drizzle.team/docs/update'], ['Drizzle delete', 'https://orm.drizzle.team/docs/delete']])),
  s('tests', 'Start with HTTP tests that need no database',
    c('tests/tasks.test.ts', `import test from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import type { TaskRepository } from '../src/modules/tasks/task.repository.js';
import type { TaskDto } from '../src/modules/tasks/task.schemas.js';

const projectId = '11111111-1111-4111-8111-111111111111';
const taskId = '22222222-2222-4222-8222-222222222222';
function fakeRepository() {
  let saved: TaskDto | null = null;
  const repo: TaskRepository = {
    async projectExists(id) { return id === projectId; },
    async create(input) {
      saved = { id: taskId, projectId: input.projectId, title: input.title,
        description: input.description ?? null, status: 'todo',
        createdAt: '2026-11-13T00:00:00.000Z', updatedAt: '2026-11-13T00:00:00.000Z' };
      return saved;
    },
    async findById(id) { return saved?.id === id ? saved : null; },
    async changeStatus(id, decide) {
      if (!saved || saved.id !== id) return null;
      saved = { ...saved, status: decide(saved.status) };
      return saved;
    },
  };
  return repo;
}
test('create trims title and status rejects a stale writer', async (t) => {
  const app = await buildApp({ repository: fakeRepository() });
  t.after(() => app.close());
  const created = await app.inject({ method: 'POST',
    url: '/api/projects/' + projectId + '/tasks', payload: { title: '  Learn SQL  ' } });
  assert.equal(created.statusCode, 201);
  assert.equal(created.headers.location, '/api/tasks/' + taskId);
  assert.equal(created.json().title, 'Learn SQL');
  assert.equal(created.json().description, null);
  const next = await app.inject({ method: 'PATCH', url: '/api/tasks/' + taskId + '/status',
    payload: { fromStatus: 'todo', status: 'doing' } });
  assert.equal(next.statusCode, 200);
  assert.equal(next.json().status, 'doing');
  const stale = await app.inject({ method: 'PATCH', url: '/api/tasks/' + taskId + '/status',
    payload: { fromStatus: 'todo', status: 'doing' } });
  assert.equal(stale.statusCode, 409);
  assert.equal(stale.json().error.code, 'STALE_STATUS');
});
test('reject unknown body fields', async (t) => {
  const app = await buildApp({ repository: fakeRepository() });
  t.after(() => app.close());
  const response = await app.inject({ method: 'POST',
    url: '/api/projects/' + projectId + '/tasks', payload: { title: 'Valid', status: 'done' } });
  assert.equal(response.statusCode, 400);
});`) +
    p('Each test receives a new app and fake state. inject exercises routing, schema validation, services and serialization without opening a port. This fake proves HTTP behavior, not SQL constraints, locking or rollback. Add a test that a failing repository produces a safe 500 without leaking its thrown message.') +
    links([['Fastify testing guide', F('Testing', 'Guides')]])),
  s('integration', 'Prove the database guarantees with real PostgreSQL',
    p('Create a separate taskdesk_test database and a gitignored .env.test with its URL. Never reuse taskdesk_dev for tests that delete rows. Before any cleanup, require that the parsed URL database name is exactly taskdesk_test and the host is your expected local host. Apply the same committed migrations to this database using the test URL, then run tests serially or isolate their data by project UUID.') +
    code(`# Reuse drizzle.config.ts; explicitly load the test environment:
node --env-file=.env.test ./node_modules/drizzle-kit/bin.cjs migrate
npm.cmd run test:integration`, 'Test database commands · run from new Task Desk directory') +
    table(['Real-database test', 'Assertion'], [
      ['Schema integrity', 'Insert a task for a missing project directly: FK rejects it. Insert blank title: CHECK rejects it. Invalid enum: PostgreSQL rejects it.'],
      ['Atomic history', 'Create task, change todo→doing through API, then query tasks + task_events: new status and exactly one matching event.'],
      ['Rollback', 'Call real repo.changeStatus with a decision callback that throws: row and event count unchanged. Also test a transaction that updates task then deliberately violates task_events_changed; query after rejection to prove the update rolled back.'],
      ['Concurrent writes', 'Create todo task; Promise.all two API updates with fromStatus todo, status doing. Expect one 200, one 409, exactly one event. Pool must allow more than one connection.'],
      ['No-op', 'Send matching doing→doing; 200, unchanged updatedAt and event count.'],
      ['Deletion', 'Delete task with history, then query both tables: no task and no events. Project still exists.'],
      ['Migration replay', 'Apply all migrations to an empty disposable database, then run migrate again. No drift or duplicate work.'],
    ]) +
    code(`// Concurrency test core; app uses the real test database.
const responses = await Promise.all([1, 2].map(() => app.inject({
  method: 'PATCH', url: '/api/tasks/' + taskId + '/status',
  payload: { fromStatus: 'todo', status: 'doing' },
})));
assert.deepEqual(responses.map(r => r.statusCode).sort(), [200, 409]);
// Query event count through a separate test DB connection: must equal 1.
// Always await app.close() and close any additional test pool.`, 'Integration exercise · insert into your test fixture') +
    p('Cleanup order: delete this test’s tasks (events cascade), then its projects. Close the app and any fixture pool in test teardown even after failure. Integration tests require a live PostgreSQL instance. The HTML documentation checks do not establish that these database guarantees were executed.')),
  s('fastify', 'Use this app to learn Fastify itself',
    table(['Concept', 'Practice in Task Desk', 'Official reference'], [
      ['Lifecycle', 'Trace onRequest → preParsing → parsing → preValidation → validation → preHandler → handler → preSerialization → serialization → onSend → onResponse. Check where request.body becomes available.', `<a href="${F('Lifecycle')}">Lifecycle</a>`],
      ['Encapsulation', 'Register taskRoutes as a child plugin. Add a scoped preHandler there; demonstrate it runs for task routes but not root /health/live.', `<a href="${F('Encapsulation')}">Encapsulation</a>`],
      ['Hooks', 'Use preHandler for async authorization; onResponse for timing/logging; onClose for resources. Do not mix async and done.', `<a href="${F('Hooks')}">Hooks</a>`],
      ['Decorators', 'As an isolated exercise decorate a typed shared capability. If a DB decorator must reach sibling plugins, wrap infrastructure with fastify-plugin and declare FastifyInstance augmentation.', `<a href="${F('Decorators')}">Decorators</a>`],
      ['Plugins', 'Study registration order and options. Keep feature plugins encapsulated; avoid wrapping every feature with fastify-plugin.', `<a href="${F('Plugins')}">Plugins</a>`],
      ['Contracts', 'Use reusable schemas, inferred input types and explicit response schemas for every added endpoint.', `<a href="${F('Validation-and-Serialization')}">Validation / serialization</a>`],
      ['Errors and reply', 'Keep service errors typed; observe 400 vs 404 vs 409, Location on 201, empty 204.', `<a href="${F('Reply')}">Reply</a> / <a href="${F('Errors')}">Errors</a>`],
      ['Logging', 'Use request.log with request IDs; avoid logging bodies, credentials and connection URLs. Observe one request through a failure.', `<a href="${F('Logging')}">Logging</a>`],
      ['Testing', 'Separate app factory from listen; inject repositories and use app.inject.', `<a href="${F('Testing', 'Guides')}">Testing</a>`],
      ['Operation', 'Exercise SIGINT/SIGTERM, connection failure, readiness 503, body limit and trusted-proxy decisions.', `<a href="${F('Server')}">Server</a>`],
    ]) +
    p('Database queries are asynchronous business/persistence work; do not put them into initial schema validation. onRequest is too early to inspect a parsed body. A hook scoped to the task plugin does not automatically apply to sibling project routes. These are useful Fastify experiments even if explicit injection remains your preferred final architecture.')),
  s('plugins', 'Add a small set of plugins only after the first slice',
    table(['Plugin', 'Reason and acceptance check'], [
      ['@fastify/swagger + @fastify/swagger-ui', 'Register Swagger before routes; UI at /reference in local development. Compare generated OpenAPI to the contract table, including error schemas.'],
      ['@fastify/helmet', 'Set HTTP security headers; inspect a response. It does not enforce application permissions.'],
      ['@fastify/rate-limit', 'Bound repeated requests and verify 429. Local in-memory limits are per process; revisit if scaling.'],
      ['@fastify/cors · only if adding browser client', 'Allow your exact frontend origin. Curl and server clients are not protected by CORS.'],
      ['@fastify/jwt · identity extension', 'Verify tokens through an official supported plugin; validate issuer/audience/expiry and then enforce ownership in queries.'],
    ]) +
    p('Before installing each plugin, read its official Fastify-major compatibility table and pin through the new project’s lockfile. Add schemas for new operational responses such as 429 if documenting them. Keep the learning app local until the identity and deployment requirements you actually need are implemented.') +
    links([['Swagger plugin', 'https://github.com/fastify/fastify-swagger'], ['Swagger UI plugin', 'https://github.com/fastify/fastify-swagger-ui'], ['Helmet plugin', 'https://github.com/fastify/fastify-helmet'], ['Rate-limit plugin', 'https://github.com/fastify/fastify-rate-limit'], ['CORS plugin', 'https://github.com/fastify/fastify-cors'], ['JWT plugin', 'https://github.com/fastify/fastify-jwt']])),
  s('extensions', 'Choose one extension after the core is complete',
    table(['Extension', 'Bounded learning goal'], [
      ['Identity and ownership · recommended next', 'Add users and projects.owner_id with migrations. Start with seeded users and test tokens; no password recovery or mail. Verify token, derive userId server-side, filter every project/task/history read and write by ownership, and test cross-user access. Never accept ownerId as authority from the body.'],
      ['Cursor pagination', 'Encode createdAt and id; validate cursor; query the descending tuple boundary. Cap page size; test tied timestamps and insertion between pages.'],
      ['SQL reporting', 'One query returns task counts grouped by project/status. Learn joins and grouping without one query per project.'],
      ['Optimistic versioning', 'Add integer version and expectedVersion to update contracts. Atomic WHERE id AND version, increment version; distinguish conflict from missing row. This detects changes beyond status, including a status that changed away and back.'],
    ]) +
    p('fromStatus is a deliberately limited stale-write check: a task could change todo→doing→todo and match an old todo request. Versioning solves that broader problem. Row locks serialize the transaction; they do not provide authorization or permanent protection after commit.') +
    exercise('Where should ownership be enforced for a task update?', 'The authenticated identity enters through the HTTP boundary; the service requires it; the repository must constrain the task through its owning project inside the relevant query/transaction. A token check without resource ownership is incomplete.')),
  s('reading', 'What to read now, and what to leave for later',
    table(['Read while building', 'Use when relevant later'], [
      ['Getting Started; Routes; Request; Reply', 'Content-Type Parser for non-JSON inputs; streaming and upload limits when adding files.'],
      ['Validation and Serialization; TypeScript; Type Providers', 'Custom validators/serializers only if the default JSON Schema approach cannot meet a real contract.'],
      ['Plugins; Encapsulation; Decorators; Hooks; Lifecycle', 'Autoload, custom plugins, deeper dependency ordering as the module count grows.'],
      ['Errors; Logging; Testing; Server options', 'HTTP/2, reverse proxies, serverless, tracing and load tests for an actual deployment target.'],
      ['Drizzle schemas, constraints, migrations, select/insert/update/delete, transactions', 'Prepared statements, advanced relational queries, row-level security and extensions when the app needs them.'],
      ['PostgreSQL constraints, indexes and isolation', 'Backups/restore, connection budgets, query plans, migration locks and recovery before relying on real data.'],
    ]) +
    p('You do not need to implement every protocol and plugin to learn the important Fastify model. The outcome is that you can explain the lifecycle, scope a plugin correctly, validate a contract, design SQL constraints, implement business rules without HTTP coupling, and prove persistence behavior.') +
    links([['Fastify full documentation map', 'https://fastify.dev/docs/latest/'], ['Drizzle documentation', 'https://orm.drizzle.team/docs/overview'], ['PostgreSQL manual', 'https://www.postgresql.org/docs/current/']])),
  s('done', 'Definition of done',
    ul(['All endpoints in the plan exist, with request/response schemas and the specified status codes.', 'You can rebuild an empty database from migrations and seed only intentional local data.', 'Services contain no Fastify types; route handlers contain no SQL; repositories never accept raw request filters.', 'Tests cover invalid input, missing rows, forbidden transitions, stale clients, no-op transitions and safe errors.', 'Real PostgreSQL tests prove foreign keys, atomic history, rollback, concurrency and cascade deletion.', 'npm.cmd run typecheck, npm.cmd test, npm.cmd run build and npm.cmd run test:integration pass in the new project.', 'Logs, readiness and shutdown work; README explains setup, migration, test isolation and local-only scope.']) +
    note('Your final demonstration', 'Create a project → create two tasks → list by status → move one task → read its history → reject a stale update → clear a description → delete a task → verify its history is gone. Explain which file handles each step before you call the endpoint.')),
]);
