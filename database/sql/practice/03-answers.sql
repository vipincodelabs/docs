SET search_path TO sql_course;
-- Q1: 6, 5, 4, 2, 1. WHERE removes drafts before ordering.
SELECT id, title FROM posts WHERE published = true ORDER BY created_at DESC, id DESC;
-- Q2: posts 1 and 2.
SELECT id, title FROM posts WHERE views >= 100 AND category = 'sql' ORDER BY id;
-- Q3: posts 4 and 6. The id makes a tie predictable.
SELECT id, title, views FROM posts WHERE published = true ORDER BY views DESC, id ASC LIMIT 2;
-- Q4: drizzle=1/200, nextjs=1/200, sql=3/300.
SELECT category, count(*) AS post_count, sum(views) AS total_views
FROM posts WHERE published = true GROUP BY category ORDER BY category;
-- Q5: sql, 3 posts.
SELECT category, count(*) AS post_count FROM posts
WHERE published = true GROUP BY category HAVING count(*) >= 2;
-- Q6: Asha=3, Ravi=2, Meera=1, Kabir=0.
SELECT u.id, u.name, count(p.id) AS post_count
FROM users u LEFT JOIN posts p ON p.author_id = u.id GROUP BY u.id, u.name ORDER BY u.id;
-- Q7: average=116.666..., posts 2, 4, 6.
SELECT id, title, views FROM posts WHERE views > (SELECT avg(views) FROM posts) ORDER BY id;
-- Q8: Asha. NOT EXISTS remains clear even if nullable columns are added later.
SELECT u.name FROM users u WHERE NOT EXISTS (SELECT 1 FROM comments c WHERE c.user_id = u.id);
-- Q9: 1=2/2, 2=0/0, 3=0/0, 4=3/1, 5=0/0, 6=0/0.
SELECT p.id, p.title,
  (SELECT count(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
  (SELECT count(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
FROM posts p ORDER BY p.id;
-- Q10: drizzle=4, life=3, nextjs=6, sql=2.
WITH ranked AS (
  SELECT id, category, views,
    row_number() OVER (PARTITION BY category ORDER BY views DESC, id ASC) AS position
  FROM posts
)
SELECT id, category, views FROM ranked WHERE position = 1 ORDER BY category;
-- Q11: 101 inside the transaction; 100 again after rollback.
BEGIN;
UPDATE posts SET views = views + 1 WHERE id = 1 RETURNING id, views;
ROLLBACK;
SELECT id, views FROM posts WHERE id = 1;
-- Q12: posts 2, 4, 6 are popular.
SELECT id, CASE WHEN views >= 150 THEN 'popular' ELSE 'growing' END AS label FROM posts ORDER BY id;
-- Q13: Kabir gets Unknown.
SELECT name, coalesce(city, 'Unknown') AS city FROM users ORDER BY id;
-- Q14: all four users. UNION removes duplicates; UNION ALL keeps them.
SELECT user_id FROM likes UNION SELECT user_id FROM comments ORDER BY user_id;
-- Q15: posts 2, 5, 6. The draft (3) is excluded.
SELECT p.id, p.title FROM posts p
WHERE p.published = true AND NOT EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id)
ORDER BY p.id;
