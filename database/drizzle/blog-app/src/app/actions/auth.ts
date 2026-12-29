'use server';

import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { users } from '@/db/schema';
import { createSession, destroySession } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/password';

function credentials(form: FormData) {
  const rawEmail = form.get('email');
  const password = form.get('password');
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || typeof password !== 'string' || password.length < 12 || password.length > 128) {
    return null;
  }
  return { email, password };
}

export async function register(form: FormData): Promise<void> {
  const input = credentials(form);
  const name = form.get('name');
  if (!input || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
    redirect('/register?error=Check+your+name,+email,+and+password+(12-128+characters)');
  }
  const [user] = await db.insert(users).values({
    name: name.trim(), email: input.email, passwordHash: await hashPassword(input.password),
    // No role from FormData. Every new account starts as a regular user.
  }).onConflictDoNothing({ target: users.email }).returning({ id: users.id });
  if (!user) redirect('/register?error=Unable+to+register.+Try+signing+in');
  await createSession(user.id);
  redirect('/');
}

export async function login(form: FormData): Promise<void> {
  const input = credentials(form);
  if (!input) redirect('/login?error=Invalid+email+or+password');
  const [user] = await db.select({ id: users.id, passwordHash: users.passwordHash })
    .from(users).where(eq(users.email, input.email)).limit(1);
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    redirect('/login?error=Invalid+email+or+password');
  }
  await createSession(user.id);
  redirect('/');
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect('/');
}
