import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { isUuid } from '@/lib/validation';
import { updatePost, deletePost } from '@/app/actions/posts';

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [post] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!post) notFound();
  return <><h1>Edit your post.</h1><form action={updatePost}>
    <input type="hidden" name="postId" value={id} />
    <label>Title<input name="title" defaultValue={post.title} required minLength={3} maxLength={120} /></label>
    <label>Body<textarea name="body" defaultValue={post.body} required minLength={10} maxLength={20000} rows={10} /></label>
    <label className="check"><input name="published" type="checkbox" defaultChecked={post.published} /> Published</label>
    <button>Save changes</button>
  </form><hr /><h2>Delete post</h2><form action={deletePost}>
    <input type="hidden" name="postId" value={id} />
    <label className="check"><input name="confirm" type="checkbox" required /> Delete this post and all its likes and comments</label>
    <button className="danger">Delete permanently</button>
  </form></>;
}
