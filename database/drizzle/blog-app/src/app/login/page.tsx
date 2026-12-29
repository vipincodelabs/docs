import Link from 'next/link';
import { login } from '../actions/auth';

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <><h1>Welcome back.</h1>{error && <p role="alert">{error}</p>}
    <form action={login}>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required minLength={12} maxLength={128} /></label>
      <button>Log in</button>
    </form><p>New here? <Link href="/register">Create an account</Link>.</p></>;
}
