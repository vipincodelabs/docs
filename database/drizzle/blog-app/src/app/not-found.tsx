import Link from 'next/link';

export default function NotFound() {
  return <><h1>Post not found.</h1><p>It may be a draft, or it may have been removed.</p><Link href="/">Back to posts</Link></>;
}
