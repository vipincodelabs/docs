## In short

- A relationship stores an ID, not a copy.
- `depth` decides whether you receive the ID or the whole document.
- Link to things that change. Copy things that must stay the same, such as the price in an order.

## Point at a document instead of copying it

Every mug belongs to the category Mugs. If you type "Mugs" into each product, renaming it means editing them all. A relationship stores only the category's ID.

```ts src/collections/Products.ts (inside fields)
{ name: 'category', type: 'relationship', relationTo: 'categories', index: true }
```

- `hasMany: true` stores a list of IDs, for example the roles of a staff member.
- `relationTo: ['products', 'pages']` allows more than one collection.
- `upload` is a relationship to a collection of files.

## See it from the other side with join

A category should show its products. Do not store a second list, because two lists can disagree. A `join` field looks up the documents that point here.

<!-- include: examples/shop/src/collections/Categories.ts -->

Nothing is saved for `products` on the category. Payload runs the lookup when you read it.

## An ID or an object? It depends on depth

The same field can come back in two shapes.

```ts Compare: the same product with two depths
await payload.findByID({ collection: 'products', id: 1, depth: 0 })
// category: 3

await payload.findByID({ collection: 'products', id: 1, depth: 1 })
// category: { id: 3, name: 'Mugs', ... }
```

TypeScript shows both: `category?: number | Category | null`. Check with `typeof product.category === 'object'` before you read `category.name`. Use the lowest depth that gives you what you need. The default is 2, and each level costs more queries.

Access rules also apply to related documents. If a visitor may not read a related document, they receive only its ID.

## When a copy is the right choice

An order must remember the price **at the time of purchase**. If orders only pointed at products, raising a price would rewrite history. So each order row stores a copy of the title and the unit price, together with the relationship. The rule: link to things that should stay current, copy things that must never change.

## The data model of our shop

```text
Categories 1 ──── many Products 1 ──── 1 Inventory
Users 1 ──── many Orders ──── rows with product, title, unitPrice, quantity
Users many ──── many Roles (staff only)
Products many ──── many Media
```

## Build it

1. Create Categories with a join field, and add `category` to Products.
2. Assign two products to Mugs, then open the category and see both.
3. Fetch a product with `?depth=0` and with `?depth=1`, and compare.
4. Draw the data model for your own shop. Mark which values are links and which are copies.

## Check your work

You never typed the list of products into the category. You can explain why an order stores a copied price.

## If you get stuck

| You see | What to do |
| --- | --- |
| The join is empty | `on` must match the exact field name, here `category` |
| `undefined` for a related name | You read an ID as if it were an object. Raise `depth` to 1, or check the type |
| A related document stays an ID at depth 1 | The current user may not read that document |
