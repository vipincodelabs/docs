import { p, h, code, list, steps, note, table, practice, source } from '../tools/docs-kit.mjs';

export default [
{
 slug: '01-start-here', title: 'Meet your database', intro: 'A database is a place to keep related facts. SQL is how you ask for those facts.',
 body: h('Start with a tiny blog', p('Think of a notebook with separate pages for people, posts, likes, and comments. A table is one of those pages. A row is one thing on the page. A column is one kind of detail, such as a title or email.') + table(['Word','Plain English','Our example'], [['Database','A collection of tables','sql_practice'],['Table','One kind of thing','posts'],['Row','One saved thing','The post called First SQL steps'],['Column','One detail','title'],['Primary key','A row’s unique ID','posts.id'],['Foreign key','A link to another row','posts.author_id → users.id']]))
 + h('Set up once', steps('Install PostgreSQL and open pgAdmin. Remember the password you choose during installation. You can also use an existing PostgreSQL learning server.', 'Connect to your server. In pgAdmin, right-click Databases → Create → Database. Call it <code>sql_practice</code>.', 'Select that database and open Query Tool. Open <a href="practice/01-setup.sql">01-setup.sql</a>, then execute the whole file.', 'Expect 4 users, 6 posts, 5 likes, and 3 comments. If you get “schema already exists”, do not run setup again. Your tables are already there.', 'At the start of every new query window, run <code>SET search_path TO sql_course;</code>. Then run the chapter examples.'))
 + code('SET search_path TO sql_course;\nSELECT id, title FROM posts ORDER BY id;')
 + p('<code>search_path</code> tells PostgreSQL where to look for tables. <code>SELECT</code> chooses columns; <code>FROM</code> chooses a table. The semicolon ends the statement. This is real PostgreSQL SQL, not MySQL or SQLite syntax.')
 + note('Use a separate learning database. The setup creates a schema and does not delete existing data. The Drizzle app later uses another database, drizzle_blog. Its UUID IDs are different from these small teaching IDs.')
 + practice(['What is the difference between a row and a column?', p('A row is one complete post. A column is one detail shared by all posts, such as title.')], ['How do you check setup worked?', code('SELECT count(*) FROM posts;') + p('You should see 6.')])
 + h('Reference', source('https://www.postgresql.org/download/', 'PostgreSQL downloads') + p(source('https://www.postgresql.org/docs/current/tutorial.html','Official PostgreSQL tutorial'))),
},
{
 slug: '02-tables-and-constraints', title: 'Tables, types, and rules', intro: 'Good tables prevent bad data before your app has to deal with it.',
 body: code(`CREATE TABLE bookmarks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id),
  post_id integer NOT NULL REFERENCES posts(id),
  saved_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, post_id)
);`)
 + h('Read it slowly', steps('<code>CREATE TABLE</code> creates a new kind of record. Run this example once, in the sql_course schema.', '<code>GENERATED ALWAYS AS IDENTITY</code> gives each new bookmark a number. <code>PRIMARY KEY</code> makes that number unique and required.', '<code>integer</code> holds whole numbers. <code>text</code> holds words. <code>boolean</code> holds true or false. <code>timestamptz</code> holds an instant in time.', '<code>NOT NULL</code> means a value is required. It does not reject an empty string. Add a length check if that matters.', '<code>REFERENCES</code> requires a real user and post. <code>UNIQUE (user_id, post_id)</code> stops one user bookmarking the same post twice.', '<code>DEFAULT now()</code> fills the timestamp when you leave it out. It does not update automatically later.'))
 + h('Design relationships', p('One user can write many posts. Each post stores one author_id. Likes are many-to-many: one user can like many posts, and one post can have many users liking it. A join table stores each pair.') + note('Do not store a list such as "1,2,3" in post.liked_by. A likes table is easier to query and can enforce one like per person.'))
 + practice(['Why is an email usually UNIQUE?', p('Two accounts should not use the same normalized login email. Normalize case in the app as well.')], ['Would NOT NULL stop a title of an empty string?', p('No. You could add CHECK (char_length(title) &gt; 0).')]),
},
{
 slug: '03-select', title: 'SELECT: ask a clear question', intro: 'Start with the result you want. Which rows? Which details?',
 body: code(`SELECT id, title, views AS total_views
FROM posts
ORDER BY id;`)
 + steps('<code>SELECT id, title, views</code> asks for three columns. Other columns stay in the table.', '<code>AS total_views</code> gives the output column a friendly label. It does not rename the stored column.', '<code>FROM posts</code> chooses the source table.', '<code>ORDER BY id</code> gives us a stable order. A table has no guaranteed natural order.')
 + table(['id','title','total_views'], [['1','First SQL steps','100'],['2','Better joins','150'],['3','My draft','0'],['4','Hello Drizzle','200'],['5','Group by made easy','50'],['6','Next.js notes','200']])
 + code('SELECT DISTINCT category FROM posts ORDER BY category;')
 + p('<code>DISTINCT</code> removes duplicate result rows. You get drizzle, life, nextjs, and sql. If you select both category and title, it removes duplicate pairs instead. <code>SELECT *</code> is handy while exploring, but select named columns in an app so you do not accidentally send private fields.')
 + practice(['Show only user names and emails, ordered by id.', code('SELECT name, email FROM users ORDER BY id;')], ['Does SELECT change stored rows?', p('No. It reads them.')]),
},
{
 slug: '04-where-and-null', title: 'WHERE: keep the rows you need', intro: 'A filter asks a true-or-false question about each row.',
 body: code(`SELECT id, title, views
FROM posts
WHERE published = true AND views >= 100
ORDER BY id;`)
 + p('Keep a row only when both conditions are true. The result contains posts 1, 2, 4, and 6. Notice that 100 is included by <code>&gt;=</code>.')
 + table(['Filter','Meaning'], [["category = 'sql'",'Only SQL posts'],['views BETWEEN 50 AND 150','Both endpoints included'],["category IN ('sql', 'drizzle')",'Either listed category'],["title ILIKE '%sql%'",'Contains sql, ignoring case in PostgreSQL'],['city IS NULL','City is missing'],['city IS NOT NULL','City is known']])
 + code(`SELECT name FROM users WHERE city IS NULL;
-- Kabir

SELECT id, title FROM posts
WHERE published = true AND (category = 'sql' OR category = 'drizzle')
ORDER BY id;`)
 + p('NULL means missing or unknown. <code>city = NULL</code> does not work as a missing-value test. Use <code>IS NULL</code>. Parentheses make your intent clear: first choose either category, then require publication.')
 + note('Single quotes mark text values. Double quotes mark SQL identifiers. ILIKE is PostgreSQL-specific. A percent sign matches any length; an underscore matches one character. In an app, pass input as parameters rather than building SQL strings.')
 + practice(['Find Delhi users.', code("SELECT name FROM users WHERE city = 'Delhi' ORDER BY id;") + p('Asha and Meera.')], ['Why does city != \'Delhi\' not include Kabir?', p('Comparing an unknown city produces unknown, not true. Add OR city IS NULL if that is the intended rule.')]),
},
{
 slug: '05-order-and-pagination', title: 'ORDER BY, LIMIT, and pages', intro: 'Sorting chooses the order. Pagination chooses a slice of that order.',
 body: code(`SELECT id, title, views
FROM posts
WHERE published = true
ORDER BY views DESC, id ASC
LIMIT 2 OFFSET 0;`)
 + steps('<code>DESC</code> means largest first. <code>ASC</code> means smallest first and is the default.', 'Both post 4 and post 6 have 200 views. The second sort, id ASC, puts 4 before 6.', '<code>LIMIT 2</code> returns at most two rows.', '<code>OFFSET 0</code> skips none. For the next page use OFFSET 2. The next result is post 2, then post 1.')
 + code(`-- A cursor page after post 4 in a newest-first feed:
SELECT id, title, created_at FROM posts
WHERE published = true
  AND (created_at, id) < (DATE '2026-01-04', 4)
ORDER BY created_at DESC, id DESC
LIMIT 2;`)
 + p('This returns posts 2 and 1. A cursor remembers the last sort values rather than a row count. It helps large, changing feeds. The cursor must use the same columns and direction as the sort. Offset pages are easier to start with, but inserts can shift their boundaries.')
 + practice(['Which IDs appear on the first page of the top-views query?', p('4 and 6. The id breaks the tie.')], ['Why should LIMIT usually have ORDER BY?', p('Without an order, the chosen slice is unpredictable.')]),
},
{
 slug: '06-write-data', title: 'INSERT, UPDATE, and DELETE', intro: 'Reading is safe to repeat. Writing deserves a clear target.',
 body: code(`BEGIN;

INSERT INTO posts (id, author_id, title, category, views, published, created_at)
VALUES (7, 1, 'Learning updates', 'sql', 0, false, CURRENT_DATE)
RETURNING id, title;

UPDATE posts SET title = 'A clearer title'
WHERE id = 7
RETURNING id, title;

DELETE FROM posts WHERE id = 7 RETURNING id;

ROLLBACK;`)
 + steps('<code>BEGIN</code> opens a transaction. We finish with ROLLBACK so the exercise leaves the original data alone.', '<code>INSERT INTO</code> lists the columns you are supplying. VALUES supplies values in the same order.', '<code>RETURNING</code> shows the rows changed by the statement. It is useful when the database creates an ID.', '<code>UPDATE ... SET</code> changes existing rows. WHERE id = 7 targets one row.', '<code>DELETE</code> removes matching rows. Without WHERE, UPDATE or DELETE affects every row.', '<code>ROLLBACK</code> undoes the transaction. Use COMMIT when you really want to save it.')
 + note('Before an important update or delete, run a SELECT with the same WHERE. The sample uses explicit teaching IDs. Real apps should usually let identity columns or UUID defaults create IDs.')
 + practice(['Increase post 1 views without reading the value into JavaScript first.', code('BEGIN;\nUPDATE posts SET views = views + 1 WHERE id = 1 RETURNING views;\nROLLBACK;') + p('The calculation happens in the database. Concurrent increments do not overwrite each other.')], ['What does DELETE FROM posts do without WHERE?', p('It deletes every post, plus dependent rows configured with ON DELETE CASCADE.')]),
},
{
 slug: '07-aggregates', title: 'Aggregates: turn many rows into a number', intro: 'Sometimes you need a total, not a list.',
 body: code(`SELECT count(*) AS post_count,
       sum(views) AS total_views,
       round(avg(views), 2) AS average_views,
       min(views) AS lowest_views,
       max(views) AS highest_views
FROM posts
WHERE published = true;`)
 + table(['post_count','total_views','average_views','lowest_views','highest_views'], [['5','700','140.00','50','200']])
 + p('WHERE first removes the draft. COUNT counts the remaining rows. SUM adds views. AVG divides the total by the number of non-null values. MIN and MAX choose the smallest and largest values. ROUND makes the average easier to read.')
 + code(`SELECT count(*) AS people, count(city) AS known_cities FROM users;
-- people = 4, known_cities = 3

SELECT coalesce(sum(views), 0) AS total
FROM posts WHERE category = 'missing';
-- total = 0`)
 + p('COUNT(*) counts rows. COUNT(city) counts non-null cities. Most aggregates ignore NULL. An empty input gives COUNT = 0, but SUM and AVG return NULL. COALESCE chooses the first non-null value, so here it changes a missing total into zero.')
 + practice(['Find total views across all posts, including drafts.', code('SELECT sum(views) FROM posts;') + p('700. The only draft has zero views.')], ['Count distinct authors who published a post.', code('SELECT count(DISTINCT author_id) FROM posts WHERE published = true;') + p('3 authors.')]),
},
{
 slug: '08-group-by-having', title: 'GROUP BY and HAVING', intro: 'GROUP BY makes buckets. An aggregate measures each bucket. HAVING keeps the buckets you want.',
 body: code(`SELECT category, count(*) AS post_count, sum(views) AS total_views
FROM posts
WHERE published = true
GROUP BY category
HAVING count(*) >= 2
ORDER BY total_views DESC, category ASC;`)
 + h('Follow the rows', steps('FROM starts with all six posts.', 'WHERE removes the draft. Five posts remain.', 'GROUP BY category makes three buckets: sql has three rows, drizzle has one, nextjs has one.', 'COUNT and SUM measure each bucket. SQL has 3 posts and 300 views.', 'HAVING count(*) &gt;= 2 removes the one-post buckets.', 'SELECT builds the result columns. ORDER BY sorts the final results. We get one row: sql, 3, 300.'))
 + table(['Use','Question','Example'], [['WHERE','Should this input row stay?','published = true'],['GROUP BY','Which rows belong together?','category'],['HAVING','Should this group stay?','count(*) &gt;= 2'],['ORDER BY','How should output rows be arranged?','total_views DESC']])
 + note('A selected value usually needs to be either a grouping column or an aggregate. SELECT category, title, count(*) GROUP BY category is ambiguous: which title should a whole category use? Also, PostgreSQL does not let you use the SELECT alias post_count in HAVING; repeat count(*).')
 + practice(['Show all published categories and their counts, with the largest count first.', code('SELECT category, count(*) AS total\nFROM posts WHERE published = true\nGROUP BY category\nORDER BY total DESC, category ASC;') + p('sql=3, drizzle=1, nextjs=1.')], ['Can WHERE count(*) &gt; 1 replace HAVING?', p('No. WHERE runs before those group totals exist.')]),
},
{
 slug: '09-joins', title: 'JOIN: bring related facts together', intro: 'A post knows its author ID. A join lets us show the author’s name.',
 body: code(`SELECT p.id, p.title, u.name AS author
FROM posts AS p
INNER JOIN users AS u ON p.author_id = u.id
WHERE p.published = true
ORDER BY p.id;`)
 + p('The short names p and u are aliases. ON explains how a post matches a user. INNER JOIN keeps matching pairs. Here each post has one author, so every published post appears once.')
 + code(`SELECT u.id, u.name, count(p.id) AS post_count
FROM users u
LEFT JOIN posts p ON p.author_id = u.id AND p.published = true
GROUP BY u.id, u.name
ORDER BY u.id;`)
 + p('LEFT JOIN keeps every user even when there is no matching published post. The counts are Asha=3, Ravi=1, Meera=1, Kabir=0. COUNT(p.id) ignores the missing right-hand row. COUNT(*) would incorrectly count Kabir’s placeholder as one.')
 + note('The publication condition is in ON on purpose. Putting p.published = true in WHERE removes users with no matching post. RIGHT JOIN keeps all right-hand rows; FULL JOIN keeps unmatched rows on both sides; CROSS JOIN creates every possible pair. Use each only when that is the question you mean to ask.')
 + h('The trap: multiplied rows', p('Post 1 has two likes and two comments. Joining both child tables produces four combinations. A plain count then overcounts. Aggregate each child table first, use separate count subqueries, or count DISTINCT child IDs. You will fix this in the practice set.'))
 + practice(['Show every post and its author name, including drafts.', code('SELECT p.title, u.name FROM posts p\nJOIN users u ON p.author_id = u.id ORDER BY p.id;')], ['Why use LEFT JOIN to find users with no posts?', p('An inner join would remove exactly the users we are trying to find.')]),
},
{
 slug: '10-subqueries', title: 'Subqueries and EXISTS', intro: 'A subquery answers a smaller question inside your main question.',
 body: code(`SELECT id, title, views
FROM posts
WHERE views > (SELECT avg(views) FROM posts)
ORDER BY id;`)
 + steps('The inner SELECT calculates the average across all six posts: about 116.67.', 'The outer query keeps posts above that number.', 'The result is posts 2, 4, and 6. The scalar subquery gives one value, so it fits beside &gt;. A scalar subquery returning more than one row is an error.')
 + code(`SELECT u.id, u.name
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM comments c WHERE c.user_id = u.id
)
ORDER BY u.id;`)
 + p('For each user, the inner query checks for a comment belonging to that user. This is called a correlated subquery because it refers to u.id from outside. EXISTS only cares whether at least one row exists; SELECT 1 does not count rows. NOT EXISTS keeps users with no matches. The result is Asha.')
 + code(`SELECT p.id, p.title,
  (SELECT count(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
  (SELECT count(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
FROM posts p ORDER BY p.id;`)
 + p('Each count runs against its own table, so likes and comments cannot multiply each other. For post 1 the result is 2 and 2. For post 4 it is 3 and 1.')
 + note('IN is useful when the inner query returns a list. Be careful with NOT IN if that list can contain NULL: the result can become unknown. NOT EXISTS often expresses “has no matching row” more clearly. Use EXPLAIN rather than assuming a subquery is always slow.')
 + practice(['Find posts that have at least one like.', code('SELECT p.id, p.title FROM posts p\nWHERE EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id)\nORDER BY p.id;') + p('Posts 1 and 4.')], ['Why not join likes and comments and use COUNT(*)?', p('Two child tables can multiply one another’s rows. Separate counts avoid that.')]),
},
{
 slug: '11-cte-case-union', title: 'CTEs, CASE, and UNION', intro: 'Break a large query into small ideas that you can name.',
 body: code(`WITH category_totals AS (
  SELECT category, sum(views) AS total_views
  FROM posts WHERE published = true
  GROUP BY category
)
SELECT category, total_views,
  CASE WHEN total_views >= 300 THEN 'busy' ELSE 'growing' END AS label
FROM category_totals
ORDER BY total_views DESC, category;`)
 + p('WITH gives a name to a query result for this statement. The outer query reads that name like a table. It is not a saved table. CASE picks a value for each output row. SQL gets busy; drizzle and nextjs get growing. A CTE improves readability but is not automatically faster.')
 + code(`SELECT user_id FROM likes
UNION
SELECT user_id FROM comments
ORDER BY user_id;`)
 + p('UNION puts compatible results underneath one another and removes duplicates. It returns user IDs 1, 2, 3, and 4. UNION ALL keeps repeats and avoids the duplicate-removal work. Each SELECT must return the same number of columns with compatible types.')
 + practice(['Build a CTE containing published posts, then count it.', code('WITH visible AS (SELECT id FROM posts WHERE published = true)\nSELECT count(*) FROM visible;') + p('5.')], ['When would UNION ALL be correct?', p('When repeated rows are meaningful, such as combining event logs where every event must remain.')]),
},
{
 slug: '12-window-functions', title: 'Window functions: calculate without collapsing', intro: 'An aggregate with GROUP BY gives one row per bucket. A window function can keep every original row.',
 body: code(`SELECT id, category, views,
  row_number() OVER (
    PARTITION BY category ORDER BY views DESC, id ASC
  ) AS position,
  sum(views) OVER (PARTITION BY category) AS category_views
FROM posts
ORDER BY category, position;`)
 + steps('<code>PARTITION BY category</code> gives each category its own calculation area.', '<code>row_number()</code> numbers rows inside each category. The order puts the highest views first and uses id to settle ties.', '<code>sum(views) OVER (...)</code> repeats the category total beside each row. It does not collapse the posts.', 'The SQL category has post 2 at position 1, post 1 at position 2, and post 5 at position 3. Each shows category_views = 300.')
 + code(`WITH ranked AS (
  SELECT id, title, category,
    row_number() OVER (PARTITION BY category ORDER BY views DESC, id) AS position
  FROM posts
)
SELECT id, title, category FROM ranked WHERE position = 1 ORDER BY category;`)
 + p('We filter in an outer query because window functions are evaluated after WHERE. This gives one winner per category: posts 4, 3, 6, and 2. Use RANK if ties should share a rank with gaps, or DENSE_RANK for shared ranks without gaps. Here ROW_NUMBER deliberately chooses one winner.')
 + practice(['How is PARTITION BY different from GROUP BY?', p('PARTITION BY keeps individual rows. GROUP BY turns each group into a result row.')], ['Why include id after views?', p('It makes equal-view results predictable.')]),
},
{
 slug: '13-transactions-indexes', title: 'Transactions, indexes, and safe queries', intro: 'Correct results come first. Then make important queries efficient.',
 body: code(`BEGIN;
UPDATE posts SET views = views + 1 WHERE id = 1;
SELECT views FROM posts WHERE id = 1;
ROLLBACK;`)
 + p('A transaction groups work. COMMIT saves all of it. ROLLBACK cancels it. If a statement fails, PostgreSQL marks the transaction as failed; roll it back before continuing. Do not keep a transaction open while waiting for a person to fill a form.')
 + code(`CREATE INDEX posts_category_views_idx ON posts (category, views DESC, id);

EXPLAIN
SELECT id, title FROM posts
WHERE category = 'sql'
ORDER BY views DESC, id
LIMIT 10;`)
 + p('An index is an extra structure that helps find and order rows. This one starts with category, then views, then id. It fits this query. It uses storage and makes writes do more work. A six-row table may still use a sequential scan, which is reasonable. Run CREATE INDEX once, or use IF NOT EXISTS while exploring.')
 + note('EXPLAIN shows a plan without running the query. EXPLAIN ANALYZE runs it and reports timings. That includes writes. Do not casually run EXPLAIN ANALYZE on a DELETE. Primary keys and unique constraints already create supporting unique indexes in PostgreSQL; foreign keys do not automatically create indexes on the referencing columns.')
 + h('Keep input separate from SQL', code("-- A parameterized query, sent through your database driver:\nSELECT id, name FROM users WHERE email = $1;") + p('The driver binds the email as data. Never paste user input into the SQL string. Parameters cannot replace a table name or sort direction; choose those from a fixed allowlist. In the Drizzle course, eq(column, input) builds bound values for you.'))
 + practice(['Does an index make every query faster?', p('No. It helps only when the plan can use it effectively, and writes have extra work.')], ['Why is views = views + 1 safer than read-then-write?', p('The database applies the increment to the current row value, avoiding a lost update from competing application reads.')]),
},
{
 slug: '14-practice-lab', title: 'Practice lab and worked answers', intro: 'Now use the pieces together. Try the question before opening its answer.',
 body: h('Your practice kit', list('<a href="practice/01-setup.sql">Setup and sample rows</a>', '<a href="practice/02-questions.sql">15 practice questions</a>', '<a href="practice/03-answers.sql">All worked SQL answers with expected results</a>') + p('Use the original data. If you changed it, undo the changes or create a fresh learning database and run setup there. Run the answers one statement at a time so you can compare each result.'))
 + practice(['1. Show published categories with at least two posts and their total views.', code('SELECT category, count(*) AS posts, sum(views) AS total_views\nFROM posts WHERE published = true\nGROUP BY category HAVING count(*) >= 2\nORDER BY total_views DESC, category;') + p('sql, 3, 300. WHERE filters rows, HAVING filters the grouped total.')], ['2. Show every user and their number of published posts, including zero.', code('SELECT u.name, count(p.id) AS total\nFROM users u LEFT JOIN posts p\n  ON p.author_id = u.id AND p.published = true\nGROUP BY u.id, u.name ORDER BY u.id;') + p('Asha=3, Ravi=1, Meera=1, Kabir=0. Keep the publication condition in ON.')], ['3. Find published posts with no likes.', code('SELECT p.id, p.title FROM posts p\nWHERE p.published = true\nAND NOT EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id)\nORDER BY p.id;') + p('Posts 2, 5, and 6.')], ['4. Explain the logical query order in your own words.', p('Start with FROM and JOIN. Filter rows with WHERE. Make groups with GROUP BY. Filter groups with HAVING. Calculate the selected output, including window functions. Remove duplicates if needed. Sort with ORDER BY. Take the page with LIMIT/OFFSET. This is a reasoning model; the optimizer can use a different physical plan.')])
 + h('A small final project', p('Build a blog report showing each published post, its author, like count, and comment count. Sort by likes descending, then id ascending. Keep posts with zero likes. Use the subquery pattern from chapter 10, then join users for the author. Check that post 4 has 3 likes and 1 comment, and post 1 has 2 likes and 2 comments.') + p('When you can explain why those counts do not multiply, continue to <a href="../drizzle/index.html">the Drizzle blog course</a>.'))
 + h('Keep these references nearby', list(source('https://www.postgresql.org/docs/current/queries.html','Queries'),source('https://www.postgresql.org/docs/current/functions-aggregate.html','Aggregate functions'),source('https://www.postgresql.org/docs/current/functions-subquery.html','Subqueries'),source('https://www.postgresql.org/docs/current/tutorial-window.html','Window functions'))),
},
];
