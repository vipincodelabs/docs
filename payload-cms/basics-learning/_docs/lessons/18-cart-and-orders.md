## In short

- The browser sends only product IDs and quantities.
- The server looks up prices, checks stock and calculates the total.
- Nobody can create or change orders through the public API.

## Add these files

| File in `src` | Explained in |
| --- | --- |
| `collections/Orders.ts` | This chapter |
| `endpoints/checkout.ts` | This chapter |
| `lib/stripe.ts` | Chapter 31 |
| `components/CartView.tsx` | This chapter |
| `app/(frontend)/cart/page.tsx` | Shows `CartView`, copy it |

```ts src/payload.config.ts (change)
import { Orders } from './collections/Orders'
import { checkout } from './endpoints/checkout'

// inside buildConfig:
collections: [Products, Categories, Inventory, Orders, Media, Users, Roles],
endpoints: [checkout],
```

Run `npx payload generate:types` again.

## Never trust the cart

The cart is stored in the visitor's browser. That means the visitor can change it, including the prices. So the browser sends only **which** products and **how many**. The server decides the rest.

<!-- include: examples/shop/src/lib/cart.ts -->

## The orders collection

<!-- include: examples/shop/src/collections/Orders.ts -->

Look at how closed it is:

- `create: nobody` and `delete: nobody` block the public API and the Admin Panel. Our own endpoint creates orders with `overrideAccess: true`.
- `status`, `total` and `items` are read-only for everyone, even the owner. Staff can change only `fulfilment`.
- Customers read orders where `customer` equals their own ID.
- Rows copy `title` and `unitPrice`, so old orders never change.

## The life of an order

```text
pending ──(Stripe says paid)──► paid
   │                             └─(not enough stock)──► needs-attention
   └──(payment expired or Stripe not reachable)──► cancelled
```

## The checkout endpoint

A custom endpoint is a function with a path. This one answers at `POST /api/checkout`.

<!-- include: examples/shop/src/endpoints/checkout.ts -->

Follow the steps: check the login, clean the input, load real products, check stock, calculate the total, save the order, ask Stripe for a payment page. The Stripe part is explained in chapter 31.

> `APIError` with `true` as the last value marks the message as safe to show. Without it, visitors see only "Something went wrong" while the full message stays in your server log.

Custom endpoints are **not protected automatically**. If you forget the login check, anyone can call them.

## The cart screen

<!-- include: examples/shop/src/components/CartView.tsx -->

## Build it

1. Add the files from the list and update the config.
2. Sign in at `/admin` as the owner, then put a mug in the cart and press Pay. The shop's own login page comes in chapter 21, and both use the same cookie. Without Stripe keys you get a payment error, and the order is saved as `cancelled`.
3. In the browser console, send a fake price to the endpoint:

```js
await fetch('/api/checkout', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ items: [{ id: 1, quantity: 1, price: 1 }] }),
})
```

## Check your work

The newest order in the Admin Panel has the real price, not 1. A quantity of 0, -1 or 1.5 is refused with status 400. More than the stock is refused with 409.

## If you get stuck

| You see | What to do |
| --- | --- |
| Status 401 | You are not signed in |
| Status 409 | The product is a draft, has no stock row, or has too little stock |
| The order is `cancelled` right away | Stripe is not set up yet. That is correct in this chapter |
