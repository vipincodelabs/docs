import { and, asc, eq, gt, sql } from 'drizzle-orm';
import { db } from './db.js';
import { posts, postEvents } from './schema.js';

export async function publishPost(postId: number, actorId: number) {
  return db.transaction(async (tx) => {
    const [post] = await tx.update(posts).set({
      status: 'published', publishedAt: new Date(),
    }).where(and(
      eq(posts.id, postId), eq(posts.authorId, actorId), eq(posts.status, 'draft'),
    )).returning();
    if (!post) throw new Error('Draft not found or not owned by actor');
    await tx.insert(postEvents).values({ postId: post.id, kind: 'published' });
    return post;
  });
}

export async function publishedFeed(afterId?: number, pageSize = 10) {
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) {
    throw new Error('pageSize must be an integer from 1 to 50');
  }
  if (afterId !== undefined && (!Number.isInteger(afterId) || afterId < 1)) {
    throw new Error('afterId must be a positive integer');
  }
  const rows = await db.select({ id: posts.id, title: posts.title, slug: posts.slug })
    .from(posts).where(and(
      eq(posts.status, 'published'), afterId === undefined ? undefined : gt(posts.id, afterId),
    )).orderBy(asc(posts.id)).limit(pageSize + 1);
  const hasMore = rows.length > pageSize;
  const items = rows.slice(0, pageSize);
  return { items, nextCursor: hasMore ? items.at(-1)!.id : null };
}

export async function incrementViews(postId: number) {
  return db.update(posts).set({ views: sql`${posts.views} + 1` })
    .where(and(eq(posts.id, postId), eq(posts.status, 'published')))
    .returning({ views: posts.views });
}
