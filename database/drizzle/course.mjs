import { readFileSync } from 'node:fs';
import { p, h, code, list, steps, note, table, practice, source } from '../tools/docs-kit.mjs';

const raw = (path) => readFileSync(new URL(`./blog-app/${path}`, import.meta.url), 'utf8');
const file = (path) => h(path, p(`This is the complete file in <a href="blog-app/${path}">blog-app/${path}</a>. Read the explanation below, then trace it in the source.`) + code(raw(path), path.endsWith('.tsx') ? 'tsx' : path.endsWith('.json') ? 'json' : 'typescript'));

export default [
{
 slug:'01-the-blog-plan', title:'The blog we will build', intro:'Let’s learn Drizzle by building something you can use: a small blog.',
 body:h('What happens in this app?', table(['Person','Can do'],[['Guest','Read published posts and comments; search titles'],['Signed-in user','Read, like, unlike, and add comments'],['Admin','Create drafts, publish, edit, unpublish, and delete any post']]))
 + p('Editing means opening a form with the old values. Updating means saving the changed values. They are two parts of the same feature. Admins manage every post in this project; if you want authors to manage only their own posts, you will add an author rule later.')
 + h('The request journey', steps('The browser asks for a page.', 'A Server Component reads PostgreSQL through Drizzle and returns the page.', 'The person submits a form. A Server Action receives the form fields.', 'The action checks the current session, permissions, and input. Then Drizzle builds a parameterized SQL query.', 'PostgreSQL enforces its constraints and saves the change. The action revalidates affected paths so the UI can refresh.'))
 + table(['Layer','Job','File or folder'],[['Next.js App Router','Pages, forms, server actions','src/app'],['Drizzle ORM','Typed SQL queries from TypeScript','src/db and actions'],['pg driver','Connections to PostgreSQL','src/db/index.ts'],['PostgreSQL','Stores rows and enforces rules','drizzle_blog database'],['Drizzle Kit','Turns schema changes into migrations','drizzle.config.ts']])
 + note('This is a local teaching app. The auth is deliberately small so you can follow it. Before a public launch, add login throttling, account recovery, email verification, abuse controls, monitoring, and an auth review. We cover that work in the final chapters.')
 + h('What to know first', p('You should be comfortable with JavaScript functions, async/await, basic TypeScript, and simple JSX. If WHERE, JOIN, or GROUP BY feel unfamiliar, start with <a href="../sql/index.html">the SQL course</a>. No prior Drizzle knowledge is required.'))
 + practice(['Why do we still need SQL when using an ORM?', p('Drizzle builds SQL. Understanding the SQL helps you choose correct joins, counts, filters, and indexes.')],['Where should DATABASE_URL live?', p('In a private server environment file. Never in a browser component or a NEXT_PUBLIC_ variable.')]),
},
{
 slug:'02-project-setup', title:'Set up the project', intro:'Use the included source first. You can rebuild it file by file as you work through the lessons.',
 body:h('Tools you need', p('Use Node.js 22 or newer, npm, and a local PostgreSQL server. The example is pinned to Next.js 16.5.1, React 19.3.1, Drizzle ORM 0.45.4, and Drizzle Kit 0.31.11. The included package-lock.json records the complete dependency tree. These are the versions for this course, not a promise about future releases.'))
 + h('1. Create an empty app database', p('In pgAdmin, create a database called <code>drizzle_blog</code>. Keep it separate from sql_practice. This app has different IDs and an auth schema. Do not load the SQL course seed into this database.'))
 + h('2. Open PowerShell in the app folder', code(`cd D:\\Practices\\database\\drizzle\\blog-app
npm.cmd ci
Copy-Item .env.example .env`, 'powershell') + p('npm ci installs the locked dependencies. We use npm.cmd because PowerShell may block npm.ps1 under its default execution policy. Copy-Item gives you a private environment file. Edit its DATABASE_URL with your PostgreSQL password.'))
 + code(raw('.env.example'), 'dotenv')
 + p('The URL contains the database user, password, host, port, and database name. URL-encode special characters in the password. Use the PostgreSQL connection URL supplied by your provider if you use a remote server; follow its TLS instructions. Do not disable certificate checks to bypass a connection problem.')
 + h('3. Create tables, then run', code(`npm.cmd run db:migrate
npm.cmd run dev`, 'powershell') + p('Open http://localhost:3000. A checked-in initial migration creates the app tables. Register an account. Keep the development server running. In a second terminal in the same folder, promote your own account:') + code('npm.cmd run admin -- your@email.com','powershell') + p('Use the email you actually registered. Refresh the app and open Admin. Create a post and check “Publish now”. Open it from the home page. Use a second browser profile to register a regular user and try likes and comments.'))
 + h('Project map', code(`blog-app/
  .env.example         connection template
  drizzle.config.ts    migration settings
  migrations/          generated SQL and migration journal
  scripts/make-admin.ts
  src/db/schema.ts     table definitions
  src/db/index.ts      server database connection
  src/lib/             passwords, sessions, validation
  src/app/actions/     writes from forms
  src/app/             pages and layout`, 'text'))
 + note('If you are building your own copy without the included migration, run npm.cmd run db:generate once before db:migrate. When using this complete example, migrate the included files first. Do not paste environment secrets into screenshots or commit .env.')
 + practice(['The home page is empty. Is that an error?', p('No. There are no seeded accounts or posts. Register, promote the account, then publish the first post.')],['Why not give everyone an admin checkbox during registration?', p('The browser is controlled by the visitor. Admin promotion must happen through a trusted operator, not public input.')])
 + h('References', list(source('https://nextjs.org/docs/app/getting-started/installation','Next.js installation'),source('https://orm.drizzle.team/docs/get-started-postgresql','Drizzle and PostgreSQL'))),
},
{
 slug:'03-schema', title:'Design the tables with Drizzle', intro:'The schema is our description of the database. Let’s make each relationship explicit.',
 body: file('src/db/schema.ts')
 + h('Read users first', steps('<code>pgTable("users", ...)</code> names a real PostgreSQL table. The exported users object lets the rest of the code refer to its columns.', '<code>uuid(...).defaultRandom().primaryKey()</code> creates a generated UUID ID. We use UUIDs in the app; the SQL course used integers to keep output readable.', '<code>email.notNull().unique()</code> requires an email and prevents duplicates. The auth action normalizes emails to lowercase before storage.', '<code>passwordHash</code> holds a salted password hash, never the original password.', '<code>pgEnum</code> limits roles to user or admin. The default is user. A default fills an omitted value; it does not stop a malicious caller supplying another value. Our action never accepts a role field.'))
 + h('Then follow the links', table(['Table','Relationship','Reason'],[['sessions','Many sessions → one user','Different devices can stay signed in'],['posts','Many posts → one author','Show who wrote each post'],['likes','One unique user/post pair','Repeated clicks cannot create duplicate likes'],['comments','Many comments → one user and one post','Keep each reply as its own row']]))
 + p('A foreign key checks that the referenced row exists. <code>onDelete: cascade</code> deletes child rows when the parent is deleted. Deleting a post therefore removes its likes and comments. The author relationship uses restrict, so deleting an author with posts is blocked. These rules run in PostgreSQL even if a different program writes to it.')
 + h('Constraints and indexes have different jobs', p('The composite primary key on likes enforces uniqueness. Indexes help queries find rows. Check constraints enforce lengths even if an app bug bypasses validation. A foreign key is a stored database rule; it does not automatically fetch nested objects for you. This course uses explicit joins rather than Drizzle relation helpers.'))
 + note('createdAt gets a default only when a row is inserted. updatedAt also starts with a default, but our update action must set a new value on each edit. It does not magically change when any column changes.')
 + practice(['Why use a likes table instead of a likes integer on posts?', p('We need to know who liked the post and enforce one like per user. A counter alone cannot enforce that.')],['What happens when a post is deleted?', p('Its likes and comments are deleted by their foreign keys. The author account remains.')]),
},
{
 slug:'04-connection-and-migrations', title:'Connect and change the schema', intro:'A TypeScript file describes tables. A migration actually creates or changes them.',
 body:file('src/db/index.ts')
 + steps('<code>server-only</code> prevents this module from being used inside a Client Component.', '<code>Pool</code> manages reusable database connections. Creating a new connection for every query would waste work.', 'Development reloads can re-run modules. The global reference reuses the pool while files reload.', '<code>drizzle({ client: pool })</code> wraps the driver in the query builder. The underlying database still executes SQL.', 'The pool limit is per running process. Several deployed instances each have a pool, so choose a total connection budget and use provider pooling when needed.')
 + file('drizzle.config.ts')
 + h('The repeatable migration loop', code(`npm.cmd run db:generate
# Read the new SQL file in migrations/.
npm.cmd run db:migrate`, 'powershell') + steps('Edit src/db/schema.ts. For example, add a nullable summary text column to posts.', 'generate compares your schema with the previous snapshot and writes SQL. It does not apply that SQL to your database.', 'Review the SQL. A drop or type change may remove data. A required new column needs a plan for existing rows.', 'migrate applies pending migration files and records them. Commit migration SQL, snapshots, and journal together.', 'Change the app query and form to use the new field. Do not edit a migration already applied in a shared environment. Write a new migration.'))
 + note('This project uses generate + migrate. Do not mix in drizzle-kit push while learning this workflow; push changes the database directly and can leave your migration history out of step.')
 + practice(['Why did editing schema.ts not create a column?', p('It changed TypeScript metadata. Generate and apply a migration to change the actual database.')],['Why does make-admin create its own connection?', p('It runs as a CLI script outside Next.js. It uses the same schema but does not import the app’s server-only connection module.')])
 + h('Reference', source('https://orm.drizzle.team/docs/migrations','Drizzle migrations')),
},
{
 slug:'05-query-basics', title:'Translate SQL into Drizzle', intro:'You already know more Drizzle than you think. Many queries follow the same shape as SQL.',
 body:code(`SELECT id, title FROM posts
WHERE published = true
ORDER BY created_at DESC, id DESC
LIMIT 10;`)
 + code(`import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';

const rows = await db.select({ id: posts.id, title: posts.title })
  .from(posts)
  .where(eq(posts.published, true))
  .orderBy(desc(posts.createdAt), desc(posts.id))
  .limit(10);`, 'typescript')
 + steps('<code>select({ ... })</code> names exactly the result fields. rows is an array, even when only one row matches.', '<code>from(posts)</code> chooses the table.', '<code>eq(column, value)</code> builds an equality condition. The value is bound as data rather than pasted into SQL.', '<code>orderBy(desc(...))</code> sorts newest first. The id breaks ties.', '<code>await</code> waits for the driver to return results. Building a query and executing it are different steps.')
 + table(['SQL','Drizzle helper'],[['a = b','eq(a, b)'],['a &gt; b','gt(a, b)'],['condition AND condition','and(first, second)'],['condition OR condition','or(first, second)'],['column IS NULL','isNull(column)'],['ORDER BY x DESC','orderBy(desc(x))'],['COUNT(*)','count()'],['GROUP BY x','groupBy(x)']])
 + h('Write operations', code(`// These are independent patterns, not a script to run on your data.
const [newPost] = await db.insert(posts).values({
  authorId: admin.id, title: 'Hello SQL', body: 'A complete first post.',
}).returning({ id: posts.id });

await db.update(posts).set({ title: 'A clearer title', updatedAt: new Date() })
  .where(eq(posts.id, newPost.id));

await db.delete(posts).where(eq(posts.id, newPost.id));`, 'typescript') + p('INSERT values uses schema property names such as authorId; Drizzle maps them to author_id. RETURNING gives the inserted ID. UPDATE uses SET and a WHERE target. DELETE needs a target too. These examples assume a trusted admin has already been checked; the real actions include that check.'))
 + practice(['What is the shape of select().limit(1)?', p('An array containing zero or one row. Use const [row] = ... and handle a missing row.')],['Does a TypeScript string type prove that an ID is valid?', p('No. Values coming from a browser still need runtime validation.')]),
},
{
 slug:'06-passwords-and-register', title:'Register and verify passwords', intro:'A login form looks small. The server still has a few important jobs.',
 body:file('src/lib/password.ts')
 + h('Why the salt and hash?', p('We cannot store the original password. A random salt makes identical passwords produce different stored values. scrypt intentionally takes time and memory, which makes guessing stolen hashes harder. We store the algorithm name, salt, and derived key. Login derives a key from the supplied password and compares it using timingSafeEqual.')
 + p('derive wraps Node’s callback API in a Promise so the action can await it. It uses asynchronous scrypt with a 64-byte key. N, r, and p control the work; maxmem gives that work enough memory. In a production password format, also store work parameters so you can migrate hashes later.'))
 + file('src/app/actions/auth.ts')
 + h('Walk through registration', steps('credentials reads the unknown FormData fields. It normalizes email and checks email and password lengths on the server.', 'register also checks the name. Browser required and minLength fields are useful feedback, but a visitor can bypass them.', 'hashPassword runs before the insert. The insert never accepts role from the browser.', 'The unique email constraint handles two simultaneous registrations safely. onConflictDoNothing returns no row when the email already exists.', 'createSession signs in the new user, then redirect sends them home. Redirect changes control flow; keep it outside a broad try/catch that might swallow it.'))
 + h('Walk through login', p('Look up the normalized email. Check the supplied password against the stored hash. Return the same public message for a missing account and a wrong password. On success, create a fresh session token. Logout removes the database session and browser cookie.'))
 + note('This example has no password reset, email verification, or distributed login rate limit. Missing-account and wrong-password paths also take different amounts of time. For public auth, use a maintained auth solution or add and review these protections rather than treating this teaching code as a finished identity system.')
 + practice(['Why not use SHA-256 directly for passwords?', p('It is designed to be fast. Password hashing needs an expensive function with a unique salt.')],['Why enforce the email rule in the database too?', p('Two requests may pass an application check at the same time. A unique constraint is the final authority.')])
 + h('Reference', source('https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback','Node.js scrypt')),
},
{
 slug:'07-sessions-and-roles', title:'Sessions and admin permissions', intro:'Authentication asks who you are. Authorization asks what you may do.',
 body:file('src/lib/auth.ts')
 + h('A session is a temporary pass', steps('createSession makes 32 random bytes and sends the hex token in a cookie. That is an unpredictable bearer token: anyone who steals it could use it.', 'The database stores only the SHA-256 digest of that token, the user ID, and an expiry date. This token is random, so a fast digest is appropriate here; it is not a human password.', 'The cookie is HttpOnly so browser JavaScript cannot read it. SameSite=Lax reduces cross-site cookie sending. Secure is enabled in production, where the app must use HTTPS.', 'getUser hashes the received token and joins sessions to users. It rejects expired sessions. Only id, name, and role are returned; the password hash stays out of UI data.', 'requireUser redirects visitors without a valid session. requireAdmin then checks the user’s current database role.', 'destroySession revokes the row and deletes the cookie. The create-session transaction also replaces the old session for that browser. Other device sessions remain valid.'))
 + h('Give yourself admin access', file('scripts/make-admin.ts') + p('Run this trusted script from your local terminal after registering. It updates exactly the normalized email you pass and reports a missing account. The script closes its pool in finally so the process can exit. A visitor cannot promote themselves through a public form.'))
 + note('A hidden button is not an authorization check. A visitor can still send a request to a Server Action. Every mutation must check the server session again. Reading a fresh role from the database also means a role change takes effect without waiting for a role cookie to expire.')
 + practice(['Why not store role=admin in a plain browser cookie?', p('The visitor could change it. This app trusts the database role reached through a valid random session.')],['How would you revoke every session for one user?', code('await db.delete(sessions).where(eq(sessions.userId, userId));','typescript') + p('Run only from a trusted, authorized server operation.')])
 + h('Reference', source('https://nextjs.org/docs/app/guides/authentication','Next.js authentication guide')),
},
{
 slug:'08-server-actions-and-forms', title:'Forms and Server Actions', intro:'A form sends values. A Server Action checks them and performs a change.',
 body:file('src/app/register/page.tsx')
 + h('Connect the dots', steps('<code>form action={register}</code> connects the form to the imported Server Action. We do not need a separate client fetch call for this flow.', 'Every input needs a name. FormData uses that name as its key.', 'The action module begins with use server. Next.js runs its exported async actions on the server. This does not automatically make callers authorized.', 'The page reads searchParams asynchronously to show a registration error. React renders the text safely.', 'Actions return Promise&lt;void&gt; here. On success they redirect or revalidate. We are not returning raw database rows to the browser.'))
 + file('src/lib/validation.ts')
 + p('field rejects missing or non-text values, trims ordinary text, then checks length. We deliberately do not trim passwords: spaces may be part of a password. postId checks a UUID-shaped string before a database lookup. A valid ID shape still does not prove the row exists or that a person can edit it.')
 + h('Errors you can learn from', p('Expected auth errors redirect with a simple message. Unexpected validation or database failures reach the generic error boundary. Check the development terminal for details. A useful next improvement is inline field errors with useActionState and a pending submit button. This keeps the first version small, but it means invalid post forms do not yet show a message beside each field.'))
 + note('Next.js has origin checks for Server Actions. Keep those protections enabled. HttpOnly and SameSite cookies are helpful parts of the design, but they do not replace per-action authorization, input validation, or protection against abusive request volume.')
 + practice(['Can a hidden postId input be trusted?', p('No. A visitor can change it. Validate its shape, check the row and the caller’s permission on the server.')],['Should redirect live inside catch-all error handling?', p('No. It uses control flow that a broad catch can intercept.')])
 + h('Reference', source('https://nextjs.org/docs/app/guides/forms','Forms with Server Actions')),
},
{
 slug:'09-read-and-search-posts', title:'Read, search, and paginate posts', intro:'The public feed should show published posts, in a predictable order.',
 body:file('src/app/page.tsx')
 + h('Trace the query', steps('Await searchParams. Limit the search string to 100 characters and turn the page into a bounded positive integer.', 'select chooses a small public result. It does not select user emails or password hashes.', 'innerJoin adds the author name by matching authorId to users.id.', 'and combines the publication rule with an optional title search. An undefined optional condition is left out.', 'ilike matches case-insensitive text. The surrounding % means “contains”. The input is parameterized; % and _ typed by the reader still act as search wildcards.', 'Order by createdAt and id descending, then use an offset. We request 11 rows to know whether a ten-row page has a next page.', 'slice(0, 10) shows the visible rows. encodeURIComponent keeps the search text safe inside the next-page URL.'))
 + file('src/app/layout.tsx')
 + p('The layout reads the signed-in user and shows navigation. Pages run on the Node.js runtime because the driver and password helper use Node. force-dynamic keeps this teaching app request-time rendered. We still call revalidatePath after writes so affected routes refresh correctly. We do not turn on Cache Components or add shared caching around personalized reads.')
 + note('Every public post read has a published=true condition. Do not fetch every post and rely on the UI to hide drafts. The server should avoid returning the private rows in the first place. Offset paging is a good start; use a cursor for a larger feed that changes frequently.')
 + practice(['Where do you add a category filter?', p('Add the column through a migration, validate the query input, and combine another condition in the server query. Keep the published condition.')],['Why are two orderBy columns useful?', p('Several posts can share a timestamp. The unique ID gives a stable order within ties.')]),
},
{
 slug:'10-admin-create-edit-delete', title:'Admin: create, edit, update, delete', intro:'Let’s follow one post from an empty form to a published page.',
 body:file('src/app/actions/posts.ts')
 + h('Create', p('requireAdmin runs before any database write. values validates title and body, then translates the checkbox into a boolean. An unchecked checkbox is absent, so it becomes false. authorId comes from the current session, not a hidden browser input. After insert, refresh the home and admin paths and redirect to the dashboard.'))
 + h('Edit and update', p('The edit page loads a post into defaultValue fields. The update action validates its ID and input again, then updates only that row. updatedAt is set explicitly. RETURNING confirms a row existed. A regular user cannot skip the edit page and call the action successfully because the action also checks the role.'))
 + h('Delete', p('The delete action requires both an admin and a confirmation checkbox. The WHERE targets one ID. Foreign keys remove its likes and comments. The action refreshes the affected routes and returns to the dashboard. The app’s rule is that any admin may manage any post. For an author-owned app, include authorId = currentUser.id in the mutation WHERE too.'))
 + file('src/app/admin/page.tsx')
 + p('The dashboard has a create form and a list of the latest 100 posts, including drafts. This cap keeps the example small. A larger admin area needs its own pagination.')
 + file('src/app/admin/posts/[id]/edit/page.tsx')
 + note('The dynamic id param is a Promise in this project’s Next.js version, so await params. A malformed or missing post becomes a 404. The page checks admin access before loading private draft content.')
 + practice(['Why check requireAdmin in both the page and action?', p('The page protects the screen and private read. The action protects the write request even if the caller never opened the page.')],['How does an admin unpublish a post?', p('Open Edit, uncheck Published, and save. Public queries will no longer return it.')]),
},
{
 slug:'11-likes-and-comments', title:'Likes and comments', intro:'The user ID must come from the session. The browser only tells us which post it is about.',
 body:file('src/app/actions/interactions.ts')
 + h('One like per person', steps('requireUser finds the current user. The action ignores any userId the browser might send.', 'Validate the post ID. Inside a transaction, select a published post and take a shared row lock.', 'The lock keeps a competing post update or delete from changing its publication status during this write. If it was already unpublished, reject the action.', 'insert the user/post pair. The composite primary key prevents duplicates even for simultaneous clicks.', 'onConflictDoNothing makes repeating Like harmless. Unlike is a separate action deleting only the current user’s pair.', 'Revalidate the post detail page so the count and button can refresh.'))
 + h('Comments are independent rows', p('addComment checks a trimmed body of 1–1000 JavaScript characters and takes the same publication lock before inserting. The database also enforces a length check. We save plain text and render it as text, so a comment containing HTML is displayed rather than executed. Repeating a comment submission can create another comment; unlike likes, comments do not have a uniqueness rule.'))
 + note('JavaScript string length counts UTF-16 code units; PostgreSQL char_length counts characters. The browser/server checks may be stricter for emoji. That is acceptable for this simple limit, but choose and document one measurement if exact character counts matter.')
 + practice(['Why use separate Like and Unlike actions rather than a toggle?', p('Repeated Like requests should leave one like in place. A retry of a toggle could undo the intended change.')],['Could a caller like a draft by changing a hidden post ID?', p('The action checks published=true inside the transaction. A draft is rejected even if the caller knows its UUID.')],['How would you let a user delete their own comment?', p('Validate the comment ID, require a user, then delete WHERE comments.id = suppliedId AND comments.userId = sessionUser.id. Do not trust a browser userId. Add an admin branch only if that is your intended rule.')]),
},
{
 slug:'12-post-detail-and-joins', title:'The post detail page', intro:'Read the post, its author, the likes, and the comments without mixing up their counts.',
 body:file('src/app/posts/[id]/page.tsx')
 + h('Read in a clear order', steps('Validate the route ID. Fetch only a published post, joined to its author. A draft and an unknown ID both return not found.', 'Read the current session so the page can choose a Like/Unlike form or a login link.', 'Fetch the like total, comments with author names, and the current user’s like. These independent queries run together with Promise.all.', 'COUNT returns one total row. Keeping the like count separate avoids multiplying likes by comments in a big join.', 'The comment query sorts by timestamp and id, and caps the display at the oldest 50. The page says so explicitly. Add pagination when you extend it.', 'Choose the Like or Unlike action from the current state. The server still checks the state and caller again on submission.'))
 + p('Plain text post bodies use white-space: pre-wrap so line breaks remain visible. We do not use dangerouslySetInnerHTML. If you later add Markdown with HTML support, use a trusted rendering pipeline and sanitization.')
 + note('These separate reads are not a single snapshot. A new like may arrive between them, so the button state and count can briefly reflect slightly different moments. That is usually acceptable for a blog. Use a transaction with an appropriate isolation level if your feature requires a consistent snapshot.')
 + practice(['Why not select every column from users in the author join?', p('Only the public name is needed. Avoid reading and passing password hashes or private account fields.')],['Why can a title containing &lt;script&gt; be displayed safely here?', p('React escapes plain text values in JSX. That protection is lost if you intentionally inject raw HTML.')]),
},
{
 slug:'13-reports-and-advanced-queries', title:'Grouping, aggregation, and subqueries in Drizzle', intro:'Use SQL thinking when the blog needs a report. The ORM does not change the rules.',
 body: h('Count published posts per author', code(`import { and, count, desc, eq, gte } from 'drizzle-orm';
import { db } from '@/db';
import { users, posts } from '@/db/schema';

const report = await db.select({
  authorId: users.id,
  author: users.name,
  postCount: count(posts.id),
}).from(users)
  .leftJoin(posts, and(eq(posts.authorId, users.id), eq(posts.published, true)))
  .groupBy(users.id, users.name)
  .having(gte(count(posts.id), 2))
  .orderBy(desc(count(posts.id)), users.id);`, 'typescript')
 + steps('LEFT JOIN starts from every user and matches only published posts. Put published in ON so zero-post users can remain before HAVING.', 'GROUP BY makes an author bucket.', 'count(posts.id) measures matched posts. count() would count the outer join’s placeholder row too.', 'HAVING keeps authors with at least two published posts. Remove HAVING if the report should include everyone.', 'ORDER BY sorts the result by the count and breaks ties by ID. This report should run only in an admin context if it includes non-public account information.'))
 + h('A derived subquery avoids multiplied counts', code(`import { count, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { posts, likes } from '@/db/schema';

const likeTotals = db.select({
  postId: likes.postId,
  total: count().as('total'),
}).from(likes).groupBy(likes.postId).as('like_totals');

const popular = await db.select({
  id: posts.id,
  title: posts.title,
  likes: sql<number>\`coalesce(\${likeTotals.total}, 0)\`.mapWith(Number),
}).from(posts)
  .leftJoin(likeTotals, eq(posts.id, likeTotals.postId))
  .where(eq(posts.published, true))
  .orderBy(desc(sql\`coalesce(\${likeTotals.total}, 0)\`), posts.id)
  .limit(10);`, 'typescript')
 + p('The inner query makes one like-total row per post. The outer query joins those totals, so a post cannot be duplicated by many likes. LEFT JOIN keeps posts with no likes. COALESCE replaces their missing total with zero. The alias total makes the computed field available through the subquery. mapWith(Number) converts the driver result; a TypeScript sql&lt;number&gt; annotation alone does not convert runtime values.'))
 + h('When the builder is not the clearest choice', p('Drizzle’s sql template can express database-specific SQL, including window functions. Interpolated column objects and values stay structured. Never build an untrusted SQL fragment with sql.raw. Use the SQL course to design and verify a query first, then decide which parts belong in the builder.'))
 + practice(['Add comment totals without multiplying likes.', p('Create a separate grouped commentTotals subquery with one row per post, then left join it too. Coalesce both missing totals to zero.')],['Why not use WHERE count(posts.id) &gt;= 2?', p('Aggregate group totals belong in HAVING because WHERE filters the input rows before grouping.')])
 + h('References', list(source('https://orm.drizzle.team/docs/select','Select, joins, grouping, and subqueries'),source('https://orm.drizzle.team/docs/sql','Drizzle sql template'))),
},
{
 slug:'14-debug-and-check', title:'Run it, inspect it, fix it', intro:'Check behavior as a guest, a reader, and an admin. A happy-path screenshot is only one check.',
 body:h('First checks', code(`npm.cmd run typecheck
npm.cmd run build`, 'powershell') + p('Typecheck catches mismatched TypeScript fields and imports. Build checks the Next.js application. Neither proves that a database is reachable or that a visitor is correctly blocked. For that, run the app against your learning database and follow this checklist.'))
 + table(['Try this','Expected behavior'],[['Guest opens home','Only published posts appear'],['Guest opens a draft UUID URL','404'],['Guest submits Like or Comment','Redirect to login; no new row'],['Register an ordinary user','Role is user'],['Regular user opens /admin','Redirect away'],['Regular user invokes a post action directly','Admin guard blocks the write'],['Admin creates a draft','Visible in admin; absent from public feed'],['Admin publishes, edits, then unpublishes','Public visibility and text follow the saved state'],['Same user likes repeatedly','Exactly one pair exists in likes'],['Second user likes','Count increases by one'],['User unlikes twice','Their like remains absent'],['Empty or oversized comment','Rejected by validation'],['Submit a postId with a non-UUID value','Rejected before the lookup'],['Log out then reuse the old token','Session row is gone; request is unauthenticated'],['Delete a post after confirming','Post, its likes, and its comments disappear']])
 + h('Common problems', table(['Symptom','What to check'],[['npm.ps1 cannot be loaded','Use npm.cmd in PowerShell'],['Add DATABASE_URL to .env','Create .env in blog-app, then restart the server'],['Connection refused','Is PostgreSQL running? Check host and port'],['Password authentication failed','Check database username, password, and URL encoding'],['Relation users does not exist','Run db:migrate against the same database used by the app'],['Admin link missing','Register first, run the admin script with that email, then refresh'],['Post saved but not on home','Check Published in the admin form'],['Transaction is aborted in a SQL window','ROLLBACK, then fix the original failing statement']]))
 + h('Inspect the real database', code(`SELECT id, email, role FROM users ORDER BY created_at;
SELECT id, title, published FROM posts ORDER BY created_at;
SELECT user_id, post_id, count(*) FROM likes
GROUP BY user_id, post_id HAVING count(*) > 1;`) + p('Run these in drizzle_blog in pgAdmin, not the SQL course schema. The duplicate-like query should return no rows. Do not select password_hash or token_hash unless you are debugging auth privately.'))
 + practice(['A user can see an Edit link only after changing browser HTML. Is that a security failure?', p('The server action must still reject the write. Hiding a link is just UI; test the server rule.')],['Can typecheck detect a missing database migration?', p('No. Types describe code, not the tables currently installed in a running database.')]),
},
{
 slug:'15-practice-and-solutions', title:'Practice: extend the blog', intro:'Build a small change, explain why it works, and check who is allowed to use it.',
 body: practice(['1. Add an optional post summary.', p('Add summary: text("summary") to posts, generate and review a migration, then migrate. Add a form input, validate it on the server, include it in create/update values, and select it on the feed. Keep it nullable so existing posts are valid. Test old and new posts.')],['2. Make admins edit only their own posts.', code('const admin = await requireAdmin();\nawait db.update(posts).set(changes)\n  .where(and(eq(posts.id, id), eq(posts.authorId, admin.id)))\n  .returning({ id: posts.id });','typescript') + p('Also add the author rule to the edit read, delete action, and admin list. Handle a missing returned row as unavailable. Merely hiding other authors’ links does not protect writes.')],['3. Add a bookmark feature.', p('Create bookmarks with a composite userId/postId primary key and foreign keys. Run a migration. Add save/remove Server Actions with requireUser and a published-post check. Add forms on the detail page. Test repeated saves and two different accounts.')],['4. Let readers delete their own comments.', code('await db.delete(comments).where(and(\n  eq(comments.id, commentId),\n  eq(comments.userId, user.id),\n));','typescript') + p('First requireUser and validate commentId. Use a returned postId from the deleted row to refresh the right page. Test that changing a hidden commentId cannot delete someone else’s comment.')],['5. Replace offset feed pages with a cursor.', p('Keep ordering by createdAt DESC and id DESC. Encode the last visible row’s timestamp and UUID. On the next page, filter where createdAt is less than the cursor timestamp, or equal with id less than cursor ID. Validate both values. Reset the cursor when the search changes.')],['6. Add a real comment count to the feed.', p('Build a grouped comments subquery with one row per post, then LEFT JOIN it into the feed and COALESCE missing counts to zero. Do not join raw comments and raw likes and then count both.')],['7. Clean up expired sessions.', code('await db.delete(sessions).where(lte(sessions.expiresAt, new Date()));','typescript') + p('Import lte, sessions, and the server database connection. Run it as a trusted maintenance job. Expired rows are already rejected at read time; cleanup removes old storage.')],['8. Improve form feedback.', p('Keep the server checks. Add a client form boundary using useActionState for structured field errors and useFormStatus for pending buttons, following the linked React/Next.js form docs. A disabled button improves feedback, but the database still needs duplicate protection.')])
 + h('Final challenge', p('Add an admin analytics page showing published post count, top five liked posts, and comments per post. Do not leak private user columns. Include zero-interaction posts. Explain why your joins do not multiply the totals. Verify counts directly in pgAdmin, then test access with a regular account.')),
},
{
 slug:'16-review-and-next-steps', title:'Finish the project with confidence', intro:'You have connected SQL ideas to a complete server-rendered app. Now explain the decisions without looking at the code.',
 body:h('Explain these aloud', list('Why does a userId come from the session instead of FormData?', 'Why do both the admin page and its Server Actions check permissions?', 'What prevents duplicate likes during simultaneous requests?', 'What is the difference between schema.ts, generated migration SQL, and the live database?', 'Why are WHERE and HAVING different?', 'How can a LEFT JOIN accidentally behave like an inner join?', 'Why does joining likes and comments directly inflate counts?', 'Why does the app explicitly update updatedAt?'))
 + h('Before putting this on the public internet', p('Add a reviewed auth setup with throttling, account recovery, email verification, and a plan for session revocation. Add comment moderation and spam protection. Test forms with pending states and field errors. Review database privileges, connection limits, TLS, backups, dependency advisories, and deployment migrations. Use an environment-specific database and HTTPS. This is the next engineering stage after the local learning project.'))
 + p('The included code has no email service, uploads, rich text, comment pagination beyond its first 50, or password reset. The admin list shows the latest 100 posts. These are clearly scoped extension exercises. Keep each addition small enough that you can explain its query and access rule.')
 + h('Your build order, from memory', steps('Define tables and relationships.', 'Generate, review, and apply migrations.', 'Create the server-only database connection.', 'Add password handling and database sessions.', 'Protect reads and writes with the correct role checks.', 'Build public reads, then admin writes.', 'Add likes and comments with database rules.', 'Test each role and inspect the actual saved rows.'))
 + h('Official references', list(source('https://orm.drizzle.team/docs/overview','Drizzle overview'),source('https://orm.drizzle.team/docs/select','Select and reports'),source('https://orm.drizzle.team/docs/insert','Insert and conflicts'),source('https://orm.drizzle.team/docs/transactions','Transactions'),source('https://nextjs.org/docs/app/guides/authentication','Next.js authentication'),source('https://nextjs.org/docs/app/guides/forms','Forms and Server Actions'),source('https://nextjs.org/docs/app/api-reference/functions/revalidatePath','revalidatePath'),source('https://nextjs.org/docs/app/api-reference/file-conventions/page','Async page params'),source('https://www.postgresql.org/docs/current/index.html','PostgreSQL manual')))
 + p('Documentation sources were checked through Context7 and the official sites on 8 December 2026. The source project pins stable Drizzle 0.45 APIs; some current Drizzle website pages show the newer release-candidate track. Follow the project versions when reproducing this course.')
 + practice(['What is the most useful next feature?', p('Choose one you can finish and test: comment deletion, bookmarks, or inline form errors. Write its permission rule in plain English before writing code.')]),
},
];
