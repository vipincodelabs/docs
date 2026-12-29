'use client'
import { useEffect, useState } from 'react'

import { type CartItem, readCart, writeCart } from '../lib/cart'
import { formatMoney } from '../lib/money'

export function CartView() {
  const [items, setItems] = useState<CartItem[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // localStorage only exists in the browser, so read it after the first render.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setItems(readCart()), [])

  if (!items) return <p>Loading your cart…</p>
  if (!items.length) return <p>Your cart is empty.</p>

  const remove = (id: number) => {
    const next = items.filter((item) => item.id !== id)
    writeCart(next)
    setItems(next)
  }

  const pay = async () => {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items.map(({ id, quantity }) => ({ id, quantity })) }),
      })
      if (response.status === 401) return window.location.assign('/login?next=/cart')
      const result = await response.json()
      if (!response.ok) throw new Error(result.errors?.[0]?.message)
      window.location.assign(result.url) // Stripe's hosted payment page
    } catch (cause) {
      setError((cause instanceof Error && cause.message) || 'Checkout failed. Please try again.')
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Cart</h1>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.title} × {item.quantity}: {formatMoney(item.price * item.quantity)}{' '}
            <button onClick={() => remove(item.id)} type="button">
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p>Total: {formatMoney(items.reduce((sum, i) => sum + i.price * i.quantity, 0))}</p>
      <button disabled={busy} onClick={pay} type="button">
        {busy ? 'Opening Stripe…' : 'Pay with Stripe'}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
