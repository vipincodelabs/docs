// The browser cart. Titles and prices here are for display only;
// the checkout endpoint reads the real ones from the database.
export type CartItem = { id: number; title: string; price: number; quantity: number }

const KEY = 'shop-cart'

export function readCart(): CartItem[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export const writeCart = (items: CartItem[]) => localStorage.setItem(KEY, JSON.stringify(items))

export function addToCart(item: Omit<CartItem, 'quantity'>) {
  const items = readCart()
  const existing = items.find((entry) => entry.id === item.id)
  if (existing) existing.quantity += 1
  else items.push({ ...item, quantity: 1 })
  writeCart(items)
}
