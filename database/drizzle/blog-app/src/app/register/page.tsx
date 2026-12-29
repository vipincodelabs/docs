import { register } from '../actions/auth';

export default async function Register({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <><h1>Join the conversation.</h1>{error && <p role="alert">{error}</p>}
    <form action={register}>
      <label>Name<input name="name" autoComplete="name" required minLength={2} maxLength={60} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Password (12–128 characters)<input name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /></label>
      <button>Create account</button>
    </form></>;
}
