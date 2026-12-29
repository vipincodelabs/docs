import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { createPost } from '../actions/posts';

export default async function Admin() {
  await requireAdmin();
  const rows = await db.select({ id: posts.id, title: posts.title, published: posts.published })
    .from(posts).orderBy(desc(posts.createdAt), desc(posts.id)).limit(100);
  return <><h1>Your writing desk.</h1><p>Admins can manage every post. Readers only see published posts.</p>
    <h2>Create a post</h2><form action={createPost}>
      <label>Title<input name="title" required minLength={3} maxLength={120} /></label>
      <label>Body<textarea name="body" required minLength={10} maxLength={20000} rows={8} /></label>
      <label className="check"><input type="checkbox" name="published" /> Publish now</label>
      <button>Create post</button>
    </form><h2>Latest 100 posts</h2>
    {rows.map(post => <article key={post.id}><Link href={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
      <p className="muted">{post.published ? 'Published' : 'Draft'}</p></article>)}
    {rows.length === 0 && <p>Your first post starts here.</p>}
  </>;
}
