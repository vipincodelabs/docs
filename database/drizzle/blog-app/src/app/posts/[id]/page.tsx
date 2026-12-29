import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, asc, count, eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts, users, likes, comments } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { isUuid } from '@/lib/validation';
import { addComment, likePost, unlikePost } from '../../actions/interactions';

export default async function Post({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [post] = await db.select({
    id: posts.id, title: posts.title, body: posts.body, author: users.name,
  }).from(posts).innerJoin(users, eq(posts.authorId, users.id))
    .where(and(eq(posts.id, id), eq(posts.published, true))).limit(1);
  if (!post) notFound();
  const user = await getUser();
  const [totals, replies, myLikes] = await Promise.all([
    db.select({ value: count() }).from(likes).where(eq(likes.postId, id)),
    db.select({ id: comments.id, body: comments.body, name: users.name })
      .from(comments).innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.postId, id)).orderBy(asc(comments.createdAt), asc(comments.id)).limit(50),
    user ? db.select({ postId: likes.postId }).from(likes)
      .where(and(eq(likes.userId, user.id), eq(likes.postId, id))).limit(1) : Promise.resolve([]),
  ]);
  return <><p className="muted">By {post.author}</p><h1>{post.title}</h1>
    <div className="prose">{post.body}</div>
    <p>{totals[0].value} likes</p>
    {user ? <form action={myLikes.length ? unlikePost : likePost}>
      <input type="hidden" name="postId" value={id} /><button>{myLikes.length ? 'Unlike' : 'Like'}</button>
    </form> : <p><Link href="/login">Log in</Link> to like or comment.</p>}
    <h2>Comments</h2><p className="muted">Showing the first 50 comments, oldest first.</p>
    {replies.map(reply => <article key={reply.id}><strong>{reply.name}</strong><p className="prose">{reply.body}</p></article>)}
    {replies.length === 0 && <p>Start the conversation.</p>}
    {user && <form action={addComment}>
      <input type="hidden" name="postId" value={id} />
      <label>Your comment<textarea name="body" required maxLength={1000} rows={4} /></label>
      <button>Add comment</button>
    </form>}
  </>;
}
