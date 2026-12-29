import type { Metadata } from 'next'

import { AuthForm } from '../../../components/AuthForm'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  // Only local paths. "//evil.com" and "/\evil.com" would send people to another site.
  const safe = typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : '/account'
  return <AuthForm next={safe} />
}
