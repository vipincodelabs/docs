import type { ReactNode } from 'react';
import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { logout } from './actions/auth';
import './styles.css';

export const metadata = { title: 'Small Blog — learn Drizzle', description: 'A learning project with Next.js and PostgreSQL' };
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await getUser();
  return <html lang="en"><body>
    <header><Link href="/">Small Blog</Link><nav aria-label="Main navigation">
      {user ? <><span>Hello, {user.name}</span>
        {user.role === 'admin' && <Link href="/admin">Admin</Link>}
        <form action={logout}><button>Log out</button></form></>
        : <><Link href="/login">Log in</Link><Link href="/register">Register</Link></>}
    </nav></header>
    <main>{children}</main>
    <footer>A small project for learning. Posts contain plain text.</footer>
  </body></html>;
}
