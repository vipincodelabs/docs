'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { field, postId } from '@/lib/validation';

function values(form: FormData) {
  return {
    title: field(form, 'title', 3, 120),
    body: field(form, 'body', 10, 20000),
    published: form.get('published') === 'on',
  };
}

export async function createPost(form: FormData): Promise<void> {
  const admin = await requireAdmin();
  await db.insert(posts).values({ ...values(form), authorId: admin.id });
  revalidatePath('/');
  revalidatePath('/admin');
  redirect('/admin');
}

export async function updatePost(form: FormData): Promise<void> {
  await requireAdmin();
  const id = postId(form);
  const [updated] = await db.update(posts).set({ ...values(form), updatedAt: new Date() })
    .where(eq(posts.id, id)).returning({ id: posts.id });
  if (!updated) throw new Error('Post not found');
  revalidatePath('/');
  revalidatePath(`/posts/${id}`);
  revalidatePath('/admin');
  redirect('/admin');
}

export async function deletePost(form: FormData): Promise<void> {
  await requireAdmin();
  const id = postId(form);
  if (form.get('confirm') !== 'on') throw new Error('Confirm the deletion first');
  await db.delete(posts).where(eq(posts.id, id));
  // Foreign keys remove likes and comments belonging to this post.
  revalidatePath('/');
  revalidatePath(`/posts/${id}`);
  revalidatePath('/admin');
  redirect('/admin');
}
