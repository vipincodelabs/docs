'use client'
export function SignOut() {
  const signOut = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
    window.location.assign('/')
  }
  return (
    <button onClick={signOut} type="button">
      Sign out
    </button>
  )
}
