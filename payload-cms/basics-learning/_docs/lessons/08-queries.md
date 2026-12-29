## In short

- `where` filters, `sort` orders, `limit` and `page` split the result.
- `select` and a low `depth` keep the answer small and fast.
- A filter is not a lock. Hidden data needs an access rule.

## Ask only for what the screen needs

```ts Server code: a filtered product list
const result = await payload.find({
  collection: 'products',
  where: {
    and: [
      { price: { less_than_equal: 3000 } },
      { 'category.slug': { equals: 'mugs' } },
    ],
  },
  sort: '-createdAt',            // minus means newest first
  limit: 12,
  page: 1,
  depth: 1,
  select: { title: true, slug: true, price: true, images: true },
})

result.docs        // the products
result.totalDocs   // how many match in total
result.hasNextPage // show a "Next" link?
```

`'category.slug'` searches through the relationship. `select` leaves out fields you do not need, such as a long description on a list page.

## The operators you will use most

| Operator | Meaning |
| --- | --- |
| `equals`, `not_equals` | Exact match |
| `in`, `not_in` | One of a list |
| `greater_than`, `less_than_equal` | Numbers and dates |
| `like` | Contains all the words, ignoring case |
| `contains` | Contains this exact piece of text |
| `exists` | Has a value, or has none |

Join conditions with `and` and `or`. They can be nested.

## The same query over REST

```text
/api/products?where[price][less_than_equal]=3000&sort=-createdAt&limit=12&depth=1
```

Building this by hand is easy to get wrong. In the browser, use the `qs-esm` package:

```ts Browser code: the same filter over REST
import { stringify } from 'qs-esm'

const query = stringify({ where: { price: { less_than_equal: 3000 } }, limit: 12 }, { addQueryPrefix: true })
const response = await fetch(`/api/products${query}`)
```

## A filter is not a lock

`where` is the caller's wish, and a caller can remove it. If drafts are hidden only by `where: { _status: ... }` in your page, anyone can open `/api/products` and see them. Put the rule in `access.read`. Payload then adds it to **every** query. Chapter 23 shows how.

## Useful variations

- `payload.count({ collection, where })` returns only a number.
- `pagination: false` skips counting the total, which is faster when you do not need it.
- `limit: 0` returns everything. Do not use it on a collection that keeps growing.

## Build it

1. Create 15 products with different prices.
2. List those under $20, cheapest first, five per page.
3. Fetch the same page with and without `select`, and compare the size in the browser's Network tab.
4. Fetch page 2 over REST.

## Check your work

Each page has at most five products, `totalDocs` stays the same on every page, and the smaller response has only the selected fields.

## If you get stuck

| You see | What to do |
| --- | --- |
| No results, but documents exist | An access rule may hide them. Run the same query as an admin |
| A number filter finds nothing | The value has the wrong type: `'3'` instead of `3` |
| The REST filter is ignored | The address is built wrongly. Use `qs-esm` |
