'use client'
import { useState } from 'react'

import { addToCart, type CartItem } from '../lib/cart'

export function AddToCart(item: Omit<CartItem, 'quantity'>) {
  const [added, setAdded] = useState(false)
  return (
    <button
      onClick={() => {
        addToCart(item)
        setAdded(true)
      }}
      type="button"
    >
      {added ? 'Added. Add another?' : 'Add to cart'}
    </button>
  )
}
