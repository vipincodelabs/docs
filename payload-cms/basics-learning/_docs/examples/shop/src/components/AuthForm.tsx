'use client'
import { type FormEvent, useState } from 'react'

const post = (path: string, body: unknown) =>
  fetch(`/api/users${path}`, {
    method: 'POST',
    credentials: 'include', // lets the browser store Payload's HTTP-only cookie
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export function AuthForm({ next }: { next: string }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = form.get('email')
    const password = form.get('password')
    setBusy(true)
    setError('')
    try {
      if (mode === 'register') {
        const created = await post('', { name: form.get('name'), email, password })
        if (!created.ok) throw new Error('Could not create this account.')
      }
      const login = await post('/login', { email, password })
      if (!login.ok) throw new Error('Email or password is not correct.')
      window.location.assign(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please try again.')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      {mode === 'register' && (
        <label>
          Name <input autoComplete="name" name="name" required />
        </label>
      )}
      <label>
        Email <input autoComplete="username" name="email" required type="email" />
      </label>
      <label>
        Password
        <input
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          minLength={12}
          name="password"
          required
          type="password"
        />
      </label>
      <button disabled={busy}>{mode === 'login' ? 'Sign in' : 'Create account'}</button>
      <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} type="button">
        {mode === 'login' ? 'I need an account' : 'I have an account'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
