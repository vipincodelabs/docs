import Link from 'next/link';
import { and, desc, eq, ilike } from 'drizzle-orm';
import { db } from '@/db';
import { posts, users } from '@/db/schema';

export default async function Home({ searchParams }: {
  searchParams: Promise<{ q?: string; page?: string; error?: string }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const parsed = Number(params.page ?? 1);
  const page = Number.isInteger(parsed) ? Math.min(1000, Math.max(1, parsed)) : 1;
  const rows = await db.select({
    id: posts.id, title: posts.title, createdAt: posts.createdAt, author: users.name,
  }).from(posts).innerJoin(users, eq(posts.authorId, users.id))
    .where(and(eq(posts.published, true), q ? ilike(posts.title, `%${q}%`) : undefined))
    .orderBy(desc(posts.createdAt), desc(posts.id)).limit(11).offset((page - 1) * 10);
  const next = rows.length > 10;
  const href = (n: number) => `/?q=${encodeURIComponent(q)}&page=${n}`;
  return <>
    <p className="eyebrow">READ • LEARN • SHARE</p><h1>Small ideas, written down.</h1>
    {params.error && <p role="alert">{params.error}</p>}
    <form className="search"><label htmlFor="q">Search titles</label>
      <input id="q" name="q" defaultValue={q} maxLength={100} /><button>Search</button></form>
    {rows.slice(0, 10).map(post => <article key={post.id}>
      <p className="muted">{post.author} · {post.createdAt.toISOString().slice(0, 10)}</p>
      <h2><Link href={`/posts/${post.id}`}>{post.title}</Link></h2>
    </article>)}
    {rows.length === 0 && <p>No published posts here yet.</p>}
    <nav aria-label="Pagination">{page > 1 && <Link href={href(page - 1)}>Previous</Link>}
      <span>Page {page}</span>{next && <Link href={href(page + 1)}>Next</Link>}</nav>
  </>;
}
