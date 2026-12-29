import { db, pool } from './db.js';
import { users, posts, tags, postTags, comments } from './schema.js';

try {
  await db.transaction(async (tx) => {
    const [author] = await tx.insert(users).values({ name: 'Asha', email: 'asha@example.test' })
      .onConflictDoUpdate({ target: users.email, set: { name: 'Asha' } }).returning();
    if (!author) throw new Error('Author not returned');
    const [post] = await tx.insert(posts).values({
      authorId: author.id, slug: 'hello-drizzle', title: 'Hello Drizzle', body: 'Learning one query at a time.',
    }).onConflictDoUpdate({ target: posts.slug, set: { title: 'Hello Drizzle' } }).returning();
    const [tag] = await tx.insert(tags).values({ name: 'typescript' })
      .onConflictDoUpdate({ target: tags.name, set: { name: 'typescript' } }).returning();
    if (!post || !tag) throw new Error('Seed rows not returned');
    await tx.insert(postTags).values({ postId: post.id, tagId: tag.id }).onConflictDoNothing();
    // Only add this sample comment if the post has no comments.
    const existing = await tx.query.comments.findFirst({ where: (c, { eq }) => eq(c.postId, post.id) });
    if (!existing) await tx.insert(comments).values({ postId: post.id, authorId: author.id, body: 'Keep going!' });
  });
  console.log('Seed complete. Run demo next.');
} finally {
  await pool.end();
}
