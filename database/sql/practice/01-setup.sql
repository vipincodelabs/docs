-- Run only in a separate learning database, for example sql_practice.
-- This script creates a new schema. It will stop if that schema already exists.
BEGIN;
CREATE SCHEMA sql_course;
SET search_path TO sql_course;

CREATE TABLE users (
  id integer PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  city text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
);
CREATE TABLE posts (
  id integer PRIMARY KEY,
  author_id integer NOT NULL REFERENCES users(id),
  title text NOT NULL,
  category text NOT NULL,
  views integer NOT NULL DEFAULT 0 CHECK (views >= 0),
  published boolean NOT NULL DEFAULT false,
  created_at date NOT NULL
);
CREATE TABLE likes (
  user_id integer REFERENCES users(id),
  post_id integer REFERENCES posts(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, post_id)
);
CREATE TABLE comments (
  id integer PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id),
  post_id integer NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  body text NOT NULL
);

INSERT INTO users (id, name, email, city, role) VALUES
  (1, 'Asha', 'asha@example.com', 'Delhi', 'admin'),
  (2, 'Ravi', 'ravi@example.com', 'Pune', 'user'),
  (3, 'Meera', 'meera@example.com', 'Delhi', 'user'),
  (4, 'Kabir', 'kabir@example.com', NULL, 'user');
INSERT INTO posts (id, author_id, title, category, views, published, created_at) VALUES
  (1, 1, 'First SQL steps', 'sql', 100, true, '2026-01-01'),
  (2, 1, 'Better joins', 'sql', 150, true, '2026-01-02'),
  (3, 2, 'My draft', 'life', 0, false, '2026-01-03'),
  (4, 2, 'Hello Drizzle', 'drizzle', 200, true, '2026-01-04'),
  (5, 3, 'Group by made easy', 'sql', 50, true, '2026-01-05'),
  (6, 1, 'Next.js notes', 'nextjs', 200, true, '2026-01-06');
INSERT INTO likes (user_id, post_id) VALUES (2, 1), (3, 1), (1, 4), (3, 4), (4, 4);
INSERT INTO comments (id, user_id, post_id, body) VALUES
  (1, 2, 1, 'This helped.'), (2, 3, 1, 'More examples please.'),
  (3, 4, 4, 'Now I understand.');
COMMIT;

-- In EVERY new query window or connection, run:
SET search_path TO sql_course;
SELECT 'users' AS table_name, count(*) AS rows FROM users
UNION ALL SELECT 'posts', count(*) FROM posts
UNION ALL SELECT 'likes', count(*) FROM likes
UNION ALL SELECT 'comments', count(*) FROM comments;
