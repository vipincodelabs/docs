import { asc, count, eq } from 'drizzle-orm';
import { db, pool } from './db.js';
import { posts, users, comments } from './schema.js';
import { publishPost, publishedFeed, incrementViews } from './blog.js';

try {
  const [post] = await db.select().from(posts).where(eq(posts.slug, 'hello-drizzle'));
  if (!post) throw new Error('Run seed first');
  if (post.status === 'draft') await publishPost(post.id, post.authorId);
  console.log('Views:', await incrementViews(post.id));
  console.log('Feed:', await publishedFeed());
  console.log('Authors:', await db.select({ title: posts.title, author: users.name })
    .from(posts).innerJoin(users, eq(posts.authorId, users.id)).orderBy(asc(posts.id)));
  console.log('Comments:', await db.select({ title: posts.title, comments: count(comments.id) })
    .from(posts).leftJoin(comments, eq(comments.postId, posts.id))
    .groupBy(posts.id).orderBy(asc(posts.id)));
} finally {
  await pool.end();
}
