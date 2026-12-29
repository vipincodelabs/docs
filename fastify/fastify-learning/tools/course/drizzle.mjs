import { p, code, s, file, table, note, exercise, sources, ul } from './helpers.mjs';

const D = path => `https://orm.drizzle.team/docs/${path}`;
const reading = (...paths) => sources(paths.map(([name, path]) => [name, D(path)]));
const answer = (question, solution) => exercise(question, solution);
const meta = {
  edition: 'Drizzle ORM 0.45.2 · Kit 0.31.5 · PostgreSQL · Reviewed 13 November 2026',
  docsUrl: 'https://orm.drizzle.team/', docsName: 'Drizzle documentation',
  tags: ['Drizzle + PostgreSQL', 'TypeScript + ESM', 'Blog workshop'],
};
const page = (slug, short, title, description, sections) => ({
  ...meta, slug, short, title, description, sections, label: 'DRIZZLE CLASSROOM / LEARN BY BUILDING',
});

export const drizzleStart = page('drizzle', 'Drizzle: start here', 'Learn Drizzle, one query at a time.',
  'A patient path from your first database table to a working blog data layer. Read a little, predict the result, run it, and explain what happened.', [
    s('welcome', 'Pull up a chair. Here is what we will build.',
      p('Imagine you are building a small blog called Paper Trail. Asha writes a post. Ravi leaves a comment. Readers find posts tagged TypeScript. These ordinary actions are enough to teach a great deal about databases.') +
      p('We will use Drizzle to talk to PostgreSQL from TypeScript. First we will store one author. Later we will publish a post and record an event together, then discuss what happens when two requests arrive at the same time. You do not need to understand those advanced words yet.') +
      note('What is included', 'Six linked HTML chapters, worked queries, prediction questions, hidden explanations, a complete small blog data layer, and project challenges. The example project is in <code>examples/drizzle-blog</code>. It is a command-line database workshop; building its HTTP API is a final extension.') +
      p('Know objects, arrays, imports, async/await, and basic TypeScript before starting. SQL knowledge helps, but we introduce the pieces we use. If a lesson feels difficult, stop at its question and explain the example aloud. You are learning a skill, not collecting syntax.')),
    s('path', 'Your six-step learning path',
      table(['Chapter', 'You will learn', 'You can stop when…'], [
        ['<a href="drizzle.html">1. Start here</a>', 'Database vocabulary, SQL and ORM responsibilities', 'You can explain where the data actually lives.'],
        ['<a href="drizzle-foundations.html">2. Foundations</a>', 'Connection, tables, types, constraints and migrations', 'You can create the blog tables in a fresh database.'],
        ['<a href="drizzle-queries.html">3. Everyday queries</a>', 'Create, read, update, delete, filter and sort', 'You can change one row without touching another.'],
        ['<a href="drizzle-relations.html">4. Connected data</a>', 'Joins, relations, tags, counts and pagination', 'You can show posts with authors and comment totals.'],
        ['<a href="drizzle-advanced.html">5. Advanced work</a>', 'Transactions, concurrency, SQL, indexes and rollout', 'You can explain how a failed publish avoids half-finished work.'],
        ['<a href="drizzle-project.html">6. Blog workshop</a>', 'Run the complete example, implement milestones and solve questions', 'You can build the next feature without copying a solution.'],
      ]) + p('Try one or two sections per sitting. Return the next day and recreate yesterday’s query from memory. There is no deadline. The chapter links also appear in the left navigation. Search works within the current page; Print / save PDF includes the answers.')),
    s('vocabulary', 'A database is an organized notebook',
      table(['Word', 'Simple meaning', 'Blog example'], [
        ['Database', 'A place that stores related data', 'drizzle_blog'],
        ['Table', 'A collection of rows with the same columns', 'posts'],
        ['Row', 'One stored item', 'Asha’s first post'],
        ['Column', 'One named piece of each row', 'title'],
        ['Primary key', 'A unique, non-null identity for a row', 'posts.id'],
        ['Foreign key', 'A rule linking a value to a row in another table', 'posts.author_id → users.id'],
        ['Query', 'A request to read or change data', 'Find published posts'],
        ['Migration', 'A recorded change to database structure', 'Add a slug column'],
      ]) + p('A TypeScript object disappears when your process exits unless you store it somewhere. PostgreSQL stores rows independently of your Node process. Restarting your script does not reset those rows.') +
      answer('Asha has three posts. Should we store her name three times, or store an author_id on each post? Why?', 'Store the author once in users and put her id on each post. A name change then touches one author row. A join can bring the name back when we display posts. This is an example of normalization.')),
    s('roles', 'PostgreSQL, the driver, Drizzle and Kit have different jobs',
      code(`Your TypeScript → Drizzle ORM → pg driver → PostgreSQL
Your schema.ts → Drizzle Kit → SQL migration → PostgreSQL`, 'Two paths, two jobs') +
      p('PostgreSQL is the database engine. The pg package carries messages over a connection. Drizzle ORM builds typed queries and maps their results. Drizzle Kit is a development tool for schema migrations and database inspection. Installing Drizzle alone does not create a database server.') +
      code(`SELECT id, title FROM posts WHERE status = 'published';

// The same idea in Drizzle:
await db.select({ id: posts.id, title: posts.title })
  .from(posts).where(eq(posts.status, 'published'));`, 'SQL and TypeScript side by side · conceptual preview') +
      p('Read this like a sentence: select these columns, from this table, where this condition is true. Drizzle keeps that SQL shape visible. A type error can catch a misspelled column; it cannot promise that your network works or that the current user owns a post.') +
      reading(['Why Drizzle', 'overview'], ['Drizzle Kit', 'kit-overview'])),
    s('versions', 'Keep one version family while learning',
      p('The runnable classroom example deliberately pins <code>drizzle-orm 0.45.2</code> and <code>drizzle-kit 0.31.5</code>. These are a teaching baseline, not a claim about the newest release. The official site also contains newer v1 release-candidate documentation. In particular, its relations API may use <code>defineRelations</code>, while our 0.45.x example uses <code>relations</code>. Do not combine the two recipes.') +
      p('Registry recheck on 13 November 2026: the latest stable tags are ORM 0.45.4 and Kit 0.31.11; both rc tags point to 1.0.0-rc.5. The older pins above still describe this classroom example accurately. See the <a href="project/postgres-database.html#drizzle-current">Drizzle version review</a> for current stable setup commands, read-only version checks and the v1 migration boundary. Update a practice project deliberately and rerun its checks rather than assuming a new documentation page matches its installed version.') +
      p('We use PostgreSQL and node-postgres throughout. MySQL and SQLite have different drivers, column builders and capabilities; do not simply change the connection URL. For example, the PostgreSQL returning examples in this course are not universal SQL recipes.') +
      p('The documentation was consulted on 13 November 2026 using Context7 and official Drizzle pages. The examples below are original teaching examples. Keep your generated package-lock.json after installing the practice project; it records the resolved dependency tree.') +
      p('The example uses the patched 0.45.2 release for the <a href="https://github.com/advisories/GHSA-gpj5-g38j-94v9">SQL identifier escaping advisory</a>. It also uses fixed schema identifiers and explicit column choices. Keep those habits when adding dynamic sorting. Recheck dependency advisories before deploying your own project.') +
      answer('Does importing schema.ts create tables? Does a TypeScript string type validate an HTTP request?', 'No to both. Apply a migration to create the tables. Validate external input at runtime before building a query. TypeScript types are removed when JavaScript runs.') +
      reading(['Official entry point', 'overview'], ['Current relations API — compare versions', 'relations'])),
  ]);

export const drizzleFoundations = page('drizzle-foundations', 'Drizzle: foundations', 'Give your data a home.',
  'Connect to a practice database, describe the blog tables, and turn that description into a reviewed migration.', [
    s('setup', 'Prepare an isolated practice project',
      p('Use a maintained Node.js 22+ release and a running PostgreSQL server. Create a dedicated empty database named <code>drizzle_blog</code> and a login that owns it using your database administration tool. Use this database only for these lessons. If you need server installation help, follow the <a href="https://www.postgresql.org/download/">official PostgreSQL download guide</a> for your operating system.') +
      p('Open a terminal at this repository root. The files already exist; you do not need to type them all before seeing a result. Installing packages below affects the example project only. On macOS/Linux use npm and cp in place of npm.cmd and Copy-Item.') +
      code(`cd examples/drizzle-blog
npm.cmd install
Copy-Item .env.example .env
# Edit your local .env: set your own database user, password and host.
npm.cmd run typecheck`, 'PowerShell · example project only') +
      p('The URL format is <code>postgresql://USER:PASSWORD@HOST:5432/drizzle_blog</code>. URL-encode special characters inside credentials. Keep .env private. The template is a placeholder; it does not create a user or database. Never print the full connection string when debugging.') +
      file('examples/drizzle-blog/package.json') + file('examples/drizzle-blog/tsconfig.json') +
      answer('Why do we use a separate package.json here?', 'The existing Fastify starter teaches MongoDB. This Drizzle workshop can have its own dependencies and database without changing how that application starts.')),
    s('connect', 'Open a connection, and close it when finished',
      file('examples/drizzle-blog/src/db.ts') +
      p('Pool manages reusable database connections. Drizzle receives that pool as its client. Passing schema makes the 0.45.x relational query API available later. Ordinary select/from queries also use imported table objects directly.') +
      p('The scripts use Node’s <code>--env-file=.env</code> before importing the code. That is why process.env.DATABASE_URL exists. An environment file does not load itself just because it is present. The explicit check fails early if the URL is missing.') +
      code(`import { db, pool } from './db.js';
import { users } from './schema.js';

try {
  console.log(await db.select().from(users));
} finally {
  await pool.end();
}`, 'Connection lifecycle pattern · tables must exist first') +
      p('A short script closes the pool in finally, including after failure. A web server usually creates one pool for its process and closes it during shutdown. Creating a pool per request wastes connections. Our max: 5 is a small workshop setting; real capacity must account for all application instances.') +
      reading(['Connect PostgreSQL', 'get-started-postgresql'])),
    s('schema', 'Describe a table one column at a time',
      code(`export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
});`, 'Excerpt from src/schema.ts · do not replace the full file') +
      p('pgTable gives the database table its name. serial creates a generated integer using a sequence. primaryKey identifies each user. text stores text. notNull rejects missing values, and unique prevents duplicate email values as stored. Unique text is case-sensitive by default: this is not yet a complete email identity policy. Normalize and validate emails at the application boundary if you need that policy.') +
      p('Generated ids can have gaps after failed inserts. That is normal. Do not use them as a count of rows. An empty string is still text; notNull does not mean “contains a useful name.” Runtime validation should reject blank names.') +
      answer('If name has notNull(), can we insert an empty string? What about omitting it?', 'An empty string satisfies NOT NULL. Omitting name has no default and fails. Reject an empty or whitespace-only name in your runtime input validation.')),
    s('full-schema', 'Read the complete blog schema',
      p('Start with users and posts. Then trace each references arrow. A post belongs to one author. A post has many comments. Tags are shared through post_tags: one post can have many tags and one tag can belong to many posts. post_events records publication events in the same transaction as publication.') +
      file('examples/drizzle-blog/src/schema.ts') +
      p('The pair (post_id, tag_id) is the join table’s primary key. It rejects attaching the same tag to the same post twice. Cascade on a post’s comments means deleting that post deletes its comments too. User references have no cascade, so deleting an author with referenced content is rejected. These are deliberate data ownership decisions.') +
      p('A default applies when an insert omits a value. It does not keep updating it later. Our published_at starts null; publishPost sets it explicitly. The CHECK constraint connects status and published_at so a published post cannot lack its publication time.') +
      answer('Would deleting a tag delete the post? Why does post_tags need two ids?', 'Deleting a tag deletes only its linking rows because the cascade points from the tag to post_tags. Posts remain. Each link identifies one post and one tag; neither id alone is unique in that table.') +
      reading(['PostgreSQL column types', 'column-types/pg'], ['Constraints and indexes', 'indexes-constraints'])),
    s('types', 'Infer types, then validate real input separately',
      code(`type Post = typeof posts.$inferSelect;
type NewPost = typeof posts.$inferInsert;

const draft: NewPost = {
  authorId: 1, slug: 'my-first-post', title: 'My first post', body: 'Hello!',
};
// id, status, views and createdAt have defaults.
// A selected row includes its stored values.`, 'TypeScript · author 1 is only an illustrative id') +
      p('The insert type tells you what can be omitted during insertion. The select type describes the returned row. TypeScript can catch an invalid status literal, but it cannot inspect JSON from a client. Do not expose NewPost directly as an HTTP body contract: it includes internal fields such as authorId, views and status.') +
      p('A create-post request should allow title, slug and body. Get authorId from the authenticated user, choose draft status in the application, and build the insert object explicitly. Keep API validation schemas separate from persistence tables.')),
    s('migrations', 'Make the real database match the schema',
      file('examples/drizzle-blog/drizzle.config.ts') +
      code(`npm.cmd run db:generate
# Open the generated SQL in drizzle/ and read it.
npm.cmd run db:migrate
npm.cmd run seed
npm.cmd run demo`, 'PowerShell · run from examples/drizzle-blog') +
      p('Generate compares your schema to saved migration snapshots and writes SQL. Migrate applies pending files to the configured database. Editing schema.ts alone changes neither the tables nor existing rows. Commit the generated migration SQL and metadata together in your own project. Apply each migration once per database through your deployment process.') +
      table(['Tool', 'Use it for', 'Remember'], [
        ['generate → migrate', 'Reviewed schema changes with committed history', 'This is the workflow used in this course.'],
        ['push', 'Quick experiments against disposable databases', 'It changes the database directly; it is not our reviewed migration history.'],
        ['pull', 'Introspecting an existing database', 'Review the generated representation before adopting it.'],
        ['studio', 'Looking at data through a browser', 'Treat edits as real database changes.'],
      ]) +
      answer('You add summary to schema.ts, then immediately query it. PostgreSQL says the column does not exist. What did you miss?', 'Generate a migration, review it, then apply it to the database you are querying. Also confirm that Kit and the running script use the same database configuration without printing credentials.') +
      reading(['Migration overview', 'migrations'], ['Generate', 'drizzle-kit-generate'], ['Migrate', 'drizzle-kit-migrate'])),
  ]);

export const drizzleQueries = page('drizzle-queries', 'Drizzle: daily queries', 'Ask small, precise questions.',
  'Learn CRUD by predicting the rows a query will touch. Every example uses the same blog tables.', [
    s('lab', 'How to run the short examples',
      p('Complete the foundations chapter first. In examples/drizzle-blog, create src/lab.ts with this wrapper. Paste one example at the marked line. The imports below cover this chapter. Use an id returned by your database instead of assuming that a generated id is 1.') +
      code(`import { and, asc, desc, eq, ilike, isNull, sql } from 'drizzle-orm';
import { db, pool } from './db.js';
import { users, posts, comments, tags, postTags } from './schema.js';

try {
  // Paste one lesson example here.
} finally {
  await pool.end();
}`, 'src/lab.ts · wrapper for the fragments below') +
      code(`node --env-file=.env --import tsx src/lab.ts`, 'Terminal · from examples/drizzle-blog') +
      note('Make a prediction first', 'Write down the table, the filter and the expected number of rows before you run a query. A correct result is more useful when you know why it is correct.')),
    s('create', 'Create a row and ask what was stored',
      code(`const [author] = await db.select().from(users)
  .where(eq(users.email, 'asha@example.test'));
if (!author) throw new Error('Run seed first');

const [created] = await db.insert(posts).values({
  authorId: author.id,
  slug: 'learning-select',
  title: 'Learning SELECT',
  body: 'Today I read my first row.',
}).returning({ id: posts.id, title: posts.title, status: posts.status });
console.log(created);`) +
      p('values supplies the new data. returning asks PostgreSQL to send back selected stored columns. A typical result is { id: 2, title: "Learning SELECT", status: "draft" }; your id may differ. Destructuring [created] takes the first item from the returned array. The code does not return a single object automatically.') +
      answer('Run the insert again with the same slug. What should happen?', 'The unique slug constraint rejects it. Inserts do not silently replace rows. Change the slug for another post or intentionally use an upsert if that matches the operation.') + reading(['Insert', 'insert'])),
    s('read', 'Read only what the screen needs',
      code(`const rows = await db.select({ id: posts.id, title: posts.title })
  .from(posts)
  .where(eq(posts.status, 'draft'))
  .orderBy(asc(posts.id));
console.log(rows);`) +
      p('select defines the output shape. from names the table. where keeps matching rows. orderBy makes the order explicit. No matching rows returns an empty array; it is not an exception. For a single-row lookup, use a unique value and handle the missing first row.') +
      code(`const [post] = await db.select().from(posts)
  .where(eq(posts.slug, 'hello-drizzle')).limit(1);
if (!post) console.log('Post not found');
else console.log(post.title);`) +
      answer('Does limit(1) prove that a column is unique?', 'No. It merely limits the returned rows. A UNIQUE or primary-key constraint enforces uniqueness in the database.') + reading(['Select', 'select'])),
    s('filter', 'Combine conditions carefully',
      code(`const term = 'Drizzle'; // In an API, validate and bound its length first.
const rows = await db.select({ id: posts.id, title: posts.title })
  .from(posts)
  .where(and(
    eq(posts.status, 'published'),
    ilike(posts.title, '%' + term + '%'),
  ))
  .orderBy(desc(posts.id)).limit(10);
console.log(rows);

const draftsWithoutPublicationTime = await db.select().from(posts)
  .where(isNull(posts.publishedAt));`) +
      p('and means both conditions must hold. ilike is a PostgreSQL case-insensitive pattern match. Percent matches any run of characters, while underscore matches one character. Parameters protect the value from SQL injection, but they do not turn those wildcard characters into literal text. Decide whether your search accepts patterns or escapes them.') +
      p('SQL NULL means unknown or absent. Use isNull rather than equality to null. With our consistency constraint, rows with a null published_at are drafts.') +
      answer('A post is published but its title does not match. Does and return it? What would or change?', 'and rejects it because one condition fails. or would accept a row satisfying either condition; that could expose drafts whose titles match. Keep publication visibility as a required condition.') + reading(['Filter operators', 'operators'])),
    s('update', 'Update one author’s draft',
      code(`const [draft] = await db.select().from(posts)
  .where(eq(posts.slug, 'learning-select'));
if (!draft) throw new Error('Create the earlier practice draft first');
const actorId = draft.authorId; // Classroom only; real apps use verified identity.

const changed = await db.update(posts).set({ title: 'SELECT finally makes sense' })
  .where(and(
    eq(posts.id, draft.id),
    eq(posts.authorId, actorId),
    eq(posts.status, 'draft'),
  )).returning({ id: posts.id, title: posts.title });
console.log(changed);`) +
      p('set supplies the new column values. The predicate identifies the row, owner and allowed state in the write itself. An empty result means no row satisfied all three conditions. In a real API, choose a consistent response policy for missing and inaccessible resources.') +
      note('Before every write', 'Read your where clause aloud. Without where, update can change every row. Do not spread a client body into set: explicitly choose permitted fields.') +
      answer('Two users send different authorId values in JSON. Which one should determine ownership?', 'Neither JSON value should establish identity. Obtain the actor from verified authentication. Compare that actor with posts.authorId inside the update condition.') + reading(['Update', 'update'])),
    s('delete', 'Delete deliberately',
      code(`const removed = await db.delete(posts)
  .where(and(eq(posts.slug, 'learning-select'), eq(posts.status, 'draft')))
  .returning({ id: posts.id });
console.log(removed);`, 'Disposable classroom draft only') +
      p('The first run removes the draft, if present. A second run returns an empty array. Its comments, tag links and events are removed by our cascade rules. The author and shared tags remain. A real endpoint must also filter by verified author identity, as in the update example.') +
      answer('Why might a team choose soft deletion instead?', 'They may need recovery, moderation or retention. A deleted_at field adds work: every public read must exclude deleted rows, uniqueness rules need thought, and eventual data removal still needs a policy. Choose it for an actual requirement.') + reading(['Delete', 'delete'])),
    s('upsert', 'Insert unless a known conflict already exists',
      code(`const [tag] = await db.insert(tags).values({ name: 'databases' })
  .onConflictDoUpdate({ target: tags.name, set: { name: 'databases' } })
  .returning();
console.log(tag);`) +
      p('An upsert combines insertion and conflict handling in one database statement. The target must correspond to an appropriate unique constraint or index. Here we return the existing tag through a harmless update if its name is already present. In other contexts, updates can trigger timestamps or audit behavior, so do not assume they are free.') +
      p('onConflictDoNothing is useful for duplicate tag links. With returning(), a skipped insert returns no inserted row. Do not assume that it returns the existing row.') +
      answer('Why is “select tag, then insert if missing” unsafe with two requests?', 'Both requests can see no tag and try to insert. The unique constraint is the final protection. An upsert handles the conflict as part of the statement.') + reading(['Upsert examples', 'guides/upsert'])),
  ]);

export const drizzleRelations = page('drizzle-relations', 'Drizzle: connected data', 'Bring related rows together.',
  'Learn joins, nested reads, tag links, totals, and predictable pages using the blog you already know.', [
    s('joins', 'A join matches rows, not objects in memory',
      code(`import { asc, count, eq, gt, and } from 'drizzle-orm';
import { db, pool } from './db.js';
import { users, posts, comments, tags, postTags } from './schema.js';
// Use these imports with the previous chapter’s try/finally lab wrapper.

const rows = await db.select({
  postId: posts.id, title: posts.title, author: users.name,
}).from(posts).innerJoin(users, eq(posts.authorId, users.id))
  .orderBy(asc(posts.id));
console.log(rows);`) +
      p('For each post, PostgreSQL finds the user whose id equals author_id. innerJoin returns only matching pairs. Our non-null foreign key ensures each stored post has an author. The projection gives a flat result such as { postId: 1, title: "Hello Drizzle", author: "Asha" }.') +
      code(`const rows = await db.select({ title: posts.title, comment: comments.body })
  .from(posts).leftJoin(comments, eq(comments.postId, posts.id))
  .orderBy(asc(posts.id), asc(comments.id));`) +
      p('leftJoin keeps a post even if no comment matches. That row has null for the comment. A post with three comments produces three joined rows. A join does not automatically return an array of comments nested inside each post.') +
      answer('Three posts have 2, 0 and 1 comments. How many rows does the left join return?', 'Four: two for the first post, one null-comment row for the second, and one for the third. An inner join would return three rows and omit the uncommented post.') + reading(['Joins', 'joins'])),
    s('relations', 'Foreign keys and Drizzle relations solve different problems',
      p('A foreign key is a database integrity rule. The relations declarations in schema.ts are query metadata used by the 0.45.x nested query API. They do not create foreign keys. We included both, because they serve different jobs.') +
      code(`const rows = await db.query.posts.findMany({
  columns: { id: true, title: true },
  with: {
    author: { columns: { name: true } },
    comments: { columns: { id: true, body: true } },
  },
  orderBy: (p, { asc }) => [asc(p.id)],
  limit: 5,
});
console.log(rows);`, 'Drizzle ORM 0.45.x relational query syntax') +
      p('This returns post-shaped objects with author and comments properties. In this version, drizzle({ client: pool, schema }) must receive the table and relations exports. Compare the result to the flat join from the last section: choose the output shape that helps your task.') +
      note('Version boundary', 'The current v1/RC documentation uses a different defineRelations setup. This course’s relations() definitions and callback predicates belong to 0.45.x. Ordinary SQL-style joins are a useful foundation before learning either nested API.') +
      answer('If you remove the foreign key but keep a Drizzle relation, can a raw SQL client insert an orphan post?', 'Yes. Query metadata does not constrain the database. The references constraint is what rejects a nonexistent author id.') +
      reading(['Relations fundamentals', 'relations-schema-declaration'], ['Current relations reference — version comparison', 'relations'])),
    s('tags', 'Many-to-many means a table of links',
      code(`const rows = await db.select({ title: posts.title, tag: tags.name })
  .from(posts)
  .innerJoin(postTags, eq(postTags.postId, posts.id))
  .innerJoin(tags, eq(tags.id, postTags.tagId))
  .where(eq(tags.name, 'typescript'))
  .orderBy(asc(posts.id));
console.log(rows);`) +
      p('Follow the path: posts → post_tags → tags. Each link says “this post has this tag.” A comma-separated tag string would make filtering, uniqueness and renaming harder. A linking table lets the database enforce valid links.') +
      answer('Write a query that finds all tag names for hello-drizzle. Hint: keep both joins, change the filter, and select only tags.name.', 'Use .select({ name: tags.name }) with the same two joins, .where(eq(posts.slug, "hello-drizzle")), and .orderBy(asc(tags.name)). An untagged post returns an empty array with these inner joins.')),
    s('aggregate', 'Ask the database for totals',
      code(`const rows = await db.select({
  id: posts.id, title: posts.title, commentCount: count(comments.id),
}).from(posts)
  .leftJoin(comments, eq(comments.postId, posts.id))
  .groupBy(posts.id)
  .orderBy(asc(posts.id));
console.log(rows);`) +
      p('groupBy gathers the joined rows for each post. count(comments.id) counts non-null comment ids, giving zero for an uncommented post. count(*) would count the placeholder row of a left join and incorrectly give one. PostgreSQL permits selecting the title when grouping by that table’s primary key.') +
      p('Be careful when joining comments and tags at the same time. A post with two comments and three tags can produce six combined rows. Counting comment ids then overcounts. Aggregate each child table before joining, or deliberately use a distinct count where it matches the question.') +
      answer('Should you load every comment into Node just to show a count?', 'Usually no. Let the database aggregate and return a small result. Reading all comments adds network traffic and memory use without helping the screen.') + reading(['Aggregations', 'select'])),
    s('pagination', 'Pages need a clear order',
      code(`const page = 2;
const pageSize = 5;
const rows = await db.select({ id: posts.id, title: posts.title }).from(posts)
  .where(eq(posts.status, 'published'))
  .orderBy(asc(posts.id))
  .limit(pageSize).offset((page - 1) * pageSize);`) +
      p('Offset pagination skips a number of rows. Page 2 skips five here. Validate page and pageSize as bounded positive integers in an API. A stable unique order avoids arbitrary ties, but inserts or deletes between requests can still shift offset pages.') +
      code(`const afterId = 10; // The previous page’s last id, not its row count.
const rows = await db.select({ id: posts.id, title: posts.title }).from(posts)
  .where(and(eq(posts.status, 'published'), gt(posts.id, afterId)))
  .orderBy(asc(posts.id)).limit(5);`) +
      p('Cursor pagination asks for rows after a known position. The predicate and ordering must describe the same position. Our project feed orders by id for simplicity; it is not ordered by publication time. It is also not a snapshot: a draft with an old id published later may sit before a cursor already passed.') +
      answer('If you sort by createdAt and several posts share that timestamp, what else belongs in the cursor?', 'Include id as a tie-breaker. Order by createdAt and id, then use a lexicographic predicate: later time OR same time and larger id for ascending order. With descending order, reverse the comparisons.') +
      reading(['Offset pagination', 'guides/limit-offset-pagination'], ['Cursor pagination', 'guides/cursor-based-pagination'])),
  ]);

export const drizzleAdvanced = page('drizzle-advanced', 'Drizzle: advanced', 'Make changes you can trust.',
  'Protect multi-step work, reason about concurrent requests, inspect SQL, and evolve a database without surprises.', [
    s('transaction', 'Publishing is two changes that must agree',
      p('Our requirement: change a draft to published and add a publication event. If the event insert fails, the post must remain a draft. Two separate awaited statements outside a transaction could leave half the work committed.') +
      file('examples/drizzle-blog/src/blog.ts') +
      p('Focus on publishPost first. Every statement in the callback uses tx, not the outer db. Successful completion commits both writes. A thrown error rolls them back. Returning a post from the callback returns it from the transaction promise. Do not catch an error inside the callback and pretend everything succeeded.') +
      p('The write requires draft status and the matching author in the same condition. If two requests try to publish the same draft, the conditional update permits only one transition. The other gets no row and throws. The database constraint also guards the status/time relationship.') +
      answer('What if the event insert uses db.insert instead of tx.insert?', 'It may run on a different pool connection outside the transaction. Its success or failure is no longer part of the intended atomic unit. Use tx for all work that must commit together.') + reading(['Transactions', 'transactions'])),
    s('concurrency', 'A transaction is not a cure for every race',
      code(`// Risky idea: read views, then write views + 1.
// Two readers can see 5 and both write 6.

// Better: let one SQL statement perform the arithmetic.
await db.update(posts).set({ views: sql\`\${posts.views} + 1\` })
  .where(eq(posts.id, postId));`, 'Conceptual fragment · imports and postId required') +
      p('The example above performs the arithmetic inside PostgreSQL. It avoids losing an increment through separate read/modify/write steps. The project’s incrementViews additionally restricts updates to published posts.') +
      p('For more complex invariants, choose a locking or isolation strategy. Drizzle’s PostgreSQL transaction options include read committed, repeatable read and serializable. Serializable can reject a transaction to preserve a serial result; the application must retry the whole transaction with a bounded policy. Retrying requires thinking about idempotency.') +
      p('Do not send email or charge a card inside a transaction that may retry. A database rollback cannot unsend an email. For reliable external work, record an outbox item in the same transaction and have a worker deliver it with duplicate handling.') +
      answer('Does publishPost retry safely after a client timeout?', 'It prevents a second draft-to-published transition, but it throws if the first attempt already committed. That is not a complete idempotent HTTP contract. A real API could accept an idempotency key and return the previously recorded result.') + reading(['Transaction options', 'transactions'])),
    s('sql', 'Use SQL expressions without building unsafe strings',
      code(`import { eq, sql } from 'drizzle-orm';
const title = "Asha's SQL lesson";
const query = db.select({ id: posts.id }).from(posts)
  .where(sql\`\${posts.title} = \${title}\`);
const compiled = query.toSQL();
console.log(compiled.sql);    // SQL text with placeholders
// compiled.params contains values; inspect only non-sensitive practice data.`, 'Fragment · use the lab wrapper and table imports') +
      p('The sql tagged template treats interpolated data values as parameters. It also understands table/column references. Normal string concatenation is different. Do not pass client text into sql.raw. Dynamic sort columns should come from an explicit mapping of allowed names to column objects.') +
      p('A generic such as sql&lt;number&gt; describes the TypeScript result type. It does not convert a database string into a number at runtime. Use a suitable SQL cast or documented result mapping, and verify the driver’s returned value. PostgreSQL numeric values are often strings to avoid losing precision.') +
      answer('Can a bound parameter stand in for a column name or ASC/DESC?', 'No. Parameters stand in for data values. Choose identifiers and sort direction through trusted application logic using known column objects and asc/desc helpers.') + reading(['SQL template', 'sql'])),
    s('prepared', 'Prepare repeated query shapes when measurement supports it',
      code(`import { eq, sql } from 'drizzle-orm';
const bySlug = db.select({ id: posts.id, title: posts.title }).from(posts)
  .where(eq(posts.slug, sql.placeholder('slug')))
  .prepare('classroom_post_by_slug');

const rows = await bySlug.execute({ slug: 'hello-drizzle' });`, '0.45.x node-postgres prepared query · lab fragment') +
      p('A prepared query separates the reusable statement shape from each value. It is not a result cache, and ordinary Drizzle queries also parameterize values. Keep named statement shapes consistent on a connection. Check your driver and connection proxy’s prepared-statement behavior before adopting this in another environment.') +
      answer('Will preparing an unindexed search make it fast on its own?', 'No. Preparation does not remove the cost of reading and filtering rows. Inspect the SQL and execution plan before choosing an optimization.') + reading(['Prepared queries', 'perf-queries'])),
    s('performance', 'Indexes are shortcuts with a cost',
      p('An index is a data structure that helps PostgreSQL find rows without reading every row. It takes storage and adds write work. Start from actual queries. Our (status, id) index matches the published feed filter and id order; posts_author_idx helps author lookups. PostgreSQL does not automatically index the referencing side of every foreign key.') +
      code(`EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title FROM posts
WHERE status = 'published' AND id > 100
ORDER BY id LIMIT 10;`, 'SQL · run in a PostgreSQL query tool against practice data') +
      p('EXPLAIN shows a plan; ANALYZE actually executes the statement and measures it. Use that carefully with writes. A small table may reasonably use a sequential scan. A plain B-tree title index generally does not solve a leading-wildcard ILIKE search; consider PostgreSQL text-search tools only when the requirement and measurements justify them.') +
      p('Avoid N+1 reads: fetching posts once and then fetching each author separately makes request count grow with result size. A join or appropriate nested query can express the read together. Also bound page sizes and select only needed fields.') +
      answer('A post has comments and tags. Is one enormous join always better than three bounded queries?', 'No. A large join may multiply rows and transfer repeated data. Measure the actual result size and plan. Bounded reads or pre-aggregated joins can be clearer and cheaper.') + reading(['Indexes and constraints', 'indexes-constraints'])),
    s('rollout', 'Change a populated database in small steps',
      p('Suppose every post needs a summary, but old posts have none. Adding a required column immediately can fail or force a bad default. First add a nullable column. Deploy code that tolerates and fills it. Backfill old rows in bounded batches. Verify that no nulls remain. Then add NOT NULL in a later reviewed migration.') +
      p('Test migrations against a disposable database with representative existing rows, not only an empty database. Review renames, drops, locking and data transformations. Do not rewrite migrations that have already been applied elsewhere. Plan recovery with backups and corrective migrations; do not assume every data change is automatically reversible.') +
      table(['Symptom', 'Likely cause', 'Next check'], [
        ['Relation does not exist', 'Migration missing or wrong database/schema', 'Check migration history and configuration.'],
        ['Unique constraint violation', 'Duplicate slug/email/link', 'Choose a domain response or intended conflict policy.'],
        ['Foreign key violation', 'Referenced row missing or delete restricted', 'Verify parent row and deletion rules.'],
        ['Process stays alive', 'Pool left open', 'Close short-script pools in finally.'],
        ['Nested query method/types missing', 'Schema metadata or version mismatch', 'Check drizzle initialization and installed version family.'],
      ]) +
      answer('Does docs:check prove that the example migration works?', 'No. It checks HTML links, anchors and script syntax. Database behavior requires running the workshop against PostgreSQL and checking the stored results.') + reading(['Migrations', 'migrations'])),
  ]);

export const drizzleProject = page('drizzle-project', 'Drizzle: blog workshop', 'Build Paper Trail yourself.',
  'Run the finished data layer, then rebuild it in stages. The questions turn each feature into something you can reason about and verify.', [
    s('brief', 'The project brief',
      p('Build a blog where authors create drafts, publish their own posts, attach tags, and receive comments. Readers see only published posts. Publishing records a database event. Public lists are bounded and ordered. Begin with the data layer; add HTTP after you understand the queries.') +
      table(['Feature', 'Acceptance rule'], [
        ['Create draft', 'An existing author owns it; slug is unique; views starts at zero.'],
        ['Publish', 'Only the author can publish a draft; post and event commit together.'],
        ['Read feed', 'Only published posts; bounded page size; explicit id order.'],
        ['Tag a post', 'One link per post/tag pair; shared tag rows survive post deletion.'],
        ['Comment count', 'Uncommented posts show zero.'],
        ['Delete draft', 'Owned drafts only in the API extension; child links follow the schema rules.'],
      ]) + p('The provided implementation covers schema, seed, publish, feed, view increment and demonstration joins/counts. Creating an authenticated API, adding comment moderation and implementing all extension milestones are your assignments, with hints below.')),
    s('run', 'Run the complete first slice',
      code(`cd examples/drizzle-blog
npm.cmd install
Copy-Item .env.example .env
# Configure your own dedicated PostgreSQL database in .env.
npm.cmd run typecheck
npm.cmd run db:generate
# Inspect the SQL under drizzle/ before continuing.
npm.cmd run db:migrate
npm.cmd run seed
npm.cmd run demo`, 'PowerShell · from repository root') +
      p('If you already completed setup, skip install and copying .env so you keep your local settings. The database must already exist. On the first demo run, the seeded draft is published and receives one view. Later demo runs skip publication and add another view. Expect the feed to contain Hello Drizzle, the author join to show Asha, and the comment count to be one on a fresh seed.') +
      p('Generated ids are not fixed. The seed uses unique email, slug and tag name to reuse rows on ordinary sequential reruns. It updates sample names/titles and adds the sample comment only when none exists. It is a classroom seed, not a concurrent or production import pipeline.') +
      file('examples/drizzle-blog/src/seed.ts') + file('examples/drizzle-blog/src/demo.ts')),
    s('milestones', 'Rebuild it in six milestones',
      table(['Milestone', 'Your task', 'Proof that it works'], [
        ['1. Store authors', 'Recreate users and insert Asha.', 'Duplicate email is rejected; empty input is rejected by your validation.'],
        ['2. Write drafts', 'Create a post from title, slug, body and a trusted actor id.', 'Bad author id fails; stored status is draft.'],
        ['3. Read the blog', 'List published post titles with author names.', 'A draft is absent and an uncommented post remains in a left join.'],
        ['4. Add tags', 'Attach and detach links using the join table.', 'Attaching the same pair twice creates one link; detaching preserves the tag.'],
        ['5. Publish atomically', 'Recreate publishPost without looking.', 'Wrong author changes nothing; event failure leaves the post a draft.'],
        ['6. Page the feed', 'Fetch pageSize + 1 rows, trim, and return nextCursor.', 'For five published posts and size two: 2, 2, 1; cursor then becomes null.'],
      ]) +
      note('A useful way to practice', 'Read the working example once. Hide it. Write your own function and a prediction. Run it and compare the stored rows to that prediction. Use the reference only after you can name the part you are stuck on.')),
    s('questions', 'Project questions: try before opening the answers',
      answer('1. Insert a draft without supplying status or views. What values come back, and who supplied them?', 'draft and 0. PostgreSQL applied the defaults declared by the schema migration. Drizzle’s inferred insert type allows omitting those defaulted fields.') +
      answer('2. Write a query for Asha’s published titles. Which tables and predicates do you need?', 'Join posts to users on posts.authorId = users.id. Select posts.title. Filter with and(eq(users.email, "asha@example.test"), eq(posts.status, "published")), then order by posts.id. For an authenticated actor, filter the author id directly.') +
      answer('3. A post has no comments. Why might your dashboard show one?', 'You probably used count(*) after a left join. Count comments.id instead; the unmatched row has a null comment id and contributes zero.') +
      answer('4. Attach a tag without allowing duplicate links. What is your database rule and write policy?', 'The composite primary key on postTags(postId, tagId) is the database rule. Insert the known pair with onConflictDoNothing if repeated attachment should be accepted. Validate ownership before permitting a real user to attach tags.') +
      answer('5. Two requests publish the same draft. Will two publication events be recorded by publishPost?', 'Only the successful conditional draft-to-published update reaches the event insert. The other returns no row and throws. This assumes publication uses that path; other privileged database writers can bypass application policy.') +
      answer('6. How would you fetch posts with at least two comments?', 'Use the leftJoin and groupBy query from the connected-data chapter, then add .having(({ commentCount }) => gte(commentCount, 2)). Import gte from drizzle-orm. Alternatively use .having(gte(count(comments.id), 2)).') +
      answer('7. A user submits { title, authorId: someoneElse, views: 999 }. What should your create-post code use?', 'Allow only title, slug and body in the create contract. Obtain authorId from verified identity, and let views/default status come from your server/database rules. Build the insert object explicitly.') +
      answer('8. Your feed sorts by publishedAt descending. Can you reuse the id-only cursor function unchanged?', 'No. Its predicate and ordering no longer agree. Use publishedAt and id together as a descending cursor, handle timestamp serialization consistently, and design an index for that access pattern.') +
      answer('9. A migration succeeds locally but fails on existing data. What practice would have caught it?', 'Run it against representative existing rows in a disposable database before deployment. Check duplicates, nulls and foreign-key violations before adding stronger constraints.') +
      answer('10. Why does a TypeScript type not protect an unauthenticated publish endpoint?', 'Types cannot establish identity or permission. Authenticate at runtime, derive the actor from that verified identity, and enforce ownership/state in the database write.')),
    s('worked', 'One worked extension: attach a tag to an owned post',
      p('This function handles one concrete rule: only the post author can attach a tag. It uses a row lock while checking ownership and writing the link. For this exercise authorId is immutable. In a real application actorId must come from verified identity, and inputs must already be validated.') +
      code(`import { and, eq } from 'drizzle-orm';
import { db } from './db.js';
import { posts, tags, postTags } from './schema.js';

export async function attachTag(postId: number, actorId: number, name: string) {
  return db.transaction(async (tx) => {
    const [post] = await tx.select({ id: posts.id }).from(posts)
      .where(and(eq(posts.id, postId), eq(posts.authorId, actorId)))
      .for('update');
    if (!post) throw new Error('Post not found or not owned');
    const [tag] = await tx.insert(tags).values({ name })
      .onConflictDoUpdate({ target: tags.name, set: { name } }).returning();
    if (!tag) throw new Error('Tag not returned');
    await tx.insert(postTags).values({ postId, tagId: tag.id })
      .onConflictDoNothing();
    return tag;
  });
}`, 'Optional src/attach-tag.ts · complete extension function') +
      p('Try it with the owner, repeat it, then try another actor. Expect one link after the first two calls and a rejection on the third. Next write detachTag: delete the matching postTags row after the same ownership check. Do not delete the shared tags row.') +
      reading(['Row locking', 'select'], ['Conflict handling', 'insert'])),
    s('checks', 'Verify behavior against a disposable database',
      p('Typechecking checks the source; it does not contact PostgreSQL. Migrations and queries need a real database. Use a separate test database and close its pool after each test suite. Never point destructive test setup at a shared database.') +
      ul([
        'Insert two posts with the same slug. Expect the second to fail and the first to remain.',
        'Try to insert a post with an author id that does not exist. Expect a foreign-key error.',
        'Create a fresh draft. Call publishPost with a different actor. Expect no state change and no event.',
        'To prove rollback: in a test transaction, run the publication update and deliberately throw before the event insert. Read outside the transaction afterward: it must still be draft. This checks the database behavior; also test the real publishPost success path.',
        'Run concurrent incrementViews calls on a fresh published post. The stored count should increase by the number of successful calls.',
        'Create five published fixtures. Page at size two and check 2, 2, 1 results with no duplicate ids.',
        'Delete a disposable post with a comment and tag link. Verify child rows disappear while its author and tag remain.',
      ]) +
      p('Before wrapping the data layer in HTTP, decide the public request/response contracts and authentication rules. Keep routes for HTTP, services for business decisions, and repositories for queries, as in the repository’s <a href="architecture.html">architecture guide</a>. Inject the database through your app builder so unit tests can use doubles and integration tests can use a dedicated PostgreSQL database.')),
    s('stretch', 'Choose your next challenge',
      table(['Challenge', 'Design question', 'Hint'], [
        ['Comment creation', 'Can people comment on a draft?', 'Check published state and decide how to protect the check/write boundary.'],
        ['Moderation', 'Can a hidden comment appear in public counts?', 'Use one explicit visibility rule for both lists and aggregates.'],
        ['E-commerce transfer', 'How do you prevent two buyers taking the last item?', 'Use a conditional stock decrement and an order transaction; keep money in exact units.'],
        ['Search', 'Do you need literal substring, token search or ranked relevance?', 'Match the query/index choice to that requirement.'],
        ['Safe schema evolution', 'How do older app versions handle a new required field?', 'Expand, backfill, verify, constrain.'],
      ]) +
      answer('Final teacher check: explain a publication request from input to database in your own words.', 'A runtime contract validates allowed input. Authentication supplies an actor. The service decides whether publication is allowed. A transaction conditionally updates that actor’s draft and inserts its event using tx. PostgreSQL checks constraints and commits both changes or rolls both back. The HTTP layer maps the result or expected error into a response. If you can explain why each step exists, you are ready to build your own feature.')),
  ]);

export const drizzlePages = [drizzleStart, drizzleFoundations, drizzleQueries, drizzleRelations, drizzleAdvanced, drizzleProject];
