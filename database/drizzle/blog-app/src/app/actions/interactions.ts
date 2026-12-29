'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { posts, likes, comments } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { field, postId } from '@/lib/validation';

async function publishedPost(id: string) {
  const [post] = await db.select({ id: posts.id }).from(posts)
    .where(and(eq(posts.id, id), eq(posts.published, true))).limit(1);
  if (!post) throw new Error('Published post not found');
}

export async function likePost(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = postId(form);
  // The shared row lock keeps an admin from unpublishing/deleting during this write.
  await db.transaction(async (tx) => {
    const [post] = await tx.select({ id: posts.id }).from(posts)
      .where(and(eq(posts.id, id), eq(posts.published, true))).for('share');
    if (!post) throw new Error('Published post not found');
    await tx.insert(likes).values({ userId: user.id, postId: id }).onConflictDoNothing();
  });
  revalidatePath(`/posts/${id}`);
}

export async function unlikePost(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = postId(form);
  await publishedPost(id);
  await db.delete(likes).where(and(eq(likes.userId, user.id), eq(likes.postId, id)));
  revalidatePath(`/posts/${id}`);
}

export async function addComment(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = postId(form);
  const body = field(form, 'body', 1, 1000);
  await db.transaction(async (tx) => {
    const [post] = await tx.select({ id: posts.id }).from(posts)
      .where(and(eq(posts.id, id), eq(posts.published, true))).for('share');
    if (!post) throw new Error('Published post not found');
    await tx.insert(comments).values({ userId: user.id, postId: id, body });
  });
  revalidatePath(`/posts/${id}`);
}
