## In short

- A collection is a plain object with a `slug`, `access` rules and `fields`.
- One file gives you a database table, admin screens and a REST API.
- Store money as whole cents, never as decimals.

## Make the first real collection

A collection is a plain object. This is a small practice version of Products. We replace it in chapter 16.

```ts src/collections/Products.ts (practice version)
import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'price', 'updatedAt'] },
  access: {
    read: () => true,                          // anyone may look
    create: ({ req }) => Boolean(req.user),    // must be signed in
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'summary', type: 'textarea' },
    { name: 'price', type: 'number', required: true, min: 50 },
  ],
}
```

Add it to `collections` in the config and save. In development, Payload updates the database for you. This is called **push**.

- `slug` is the name used in the API and in your code.
- `useAsTitle` picks the field shown as the document's name in the Admin Panel.
- `defaultColumns` sets the columns in the list.
- `access` decides who may do what. Without it, the default rule is "any signed-in user".

> That default matters later. When customers can sign up, "any signed-in user" includes strangers. Always write your own rules.

## Why the price is 1500 and not 15.00

Computers store decimals such as 0.1 imprecisely, so sums can be wrong by a cent. Store money as a whole number of the smallest unit: 1500 means $15.00. Stripe uses the same format for USD.

## Let TypeScript help you

```powershell
npx payload generate:types
```

This writes `src/payload-types.ts`. Now your editor knows that a product has a `title` and a `price`, and warns you about a typing mistake.

```ts Example: using the generated types
import type { Product } from '@/payload-types'

const label = (product: Product) => `${product.title}: ${product.price}`
```

Never edit this file by hand. Change the collection, then generate again.

## You already have an API

```text
GET    /api/products          list
GET    /api/products/1        one document
POST   /api/products          create
PATCH  /api/products/1        update
DELETE /api/products/1        delete
```

## Build it

1. Create and register the practice collection.
2. Add three products in the Admin Panel.
3. Generate types and open the `Product` interface.
4. Open `/api/products` in a private window. You should see the products, because reading is public.

## Check your work

A private window can read products. A `POST` request without a login is refused with status 403.

## If you get stuck

| You see | What to do |
| --- | --- |
| Products is missing in the Admin Panel | Check that it is exported, imported and listed in `collections` |
| The terminal asks about data loss | A changed field would drop a column. Read the message before you accept |
| `POST` works without a login | Your `create` rule returns true for everyone |
