## In short

- Choose the field type that matches the data. Payload builds the form for you.
- Validation asks "is this value good?". Access asks "may this person change it?".
- Your own `validate` function replaces the built-in checks.

## Pick the field that matches the data

| You need | Field | Shop example |
| --- | --- | --- |
| Short text | `text` | Product title |
| Longer plain text | `textarea` | Summary |
| A number | `number` | Price in cents |
| One of a fixed list | `select` or `radio` | Order status |
| Yes or no | `checkbox` | Active user |
| A date | `date` | Paid at |
| Formatted text | `richText` | Product description |
| A list of small rows | `array` | Items in an order |
| Values that belong together | `group` | Address |
| Page sections in any order | `blocks` | Landing page |
| A link to another document | `relationship` | Category |
| A file | `upload` | Product photo |
| A list of documents that point here | `join` | Products in a category |

`tabs`, `row` and `collapsible` only arrange the form, unless you give a tab a `name`. They never protect anything.

## Rules that every field understands

`required`, `unique`, `index`, `defaultValue`, `localized`, `hidden`, `access`, `hooks`, `validate`, `admin`.

- `unique` is enforced by the **database**, so it is safe even when two requests arrive at the same moment.
- `index` makes searching by this field faster.
- `admin` changes only how the form looks. For example, `admin.readOnly` does not stop an API request.

## Write your own validation

A `validate` function returns `true`, or a message that explains how to fix the value.

```ts src/collections/Products.ts (price field)
{
  name: 'price',
  type: 'number',
  required: true,
  admin: { description: 'In the smallest unit: 1999 means $19.99.' },
  validate: (value: null | number | undefined) =>
    Number.isInteger(value) && value! >= 50 ? true : 'Use a whole number of cents, 50 or more.',
}
```

> When you add your own `validate`, it **replaces** the built-in one. `required` and `min` are no longer checked for you, so your function must cover them. That is why this example also handles an empty value.

Validation runs on the server for the Admin Panel, REST, GraphQL and the Local API. It answers "is this value good?". Access control answers "may this person change it?". You need both.

## A reusable field

Several collections need a slug: the readable part of a URL, such as `blue-mug`. Fields are just objects, so a function can build them.

<!-- include: examples/shop/src/lib/slug.ts -->

The hook runs before validation, so an empty slug is filled in time to pass `required`. An existing slug is kept when the title changes, so old links continue to work.

## Build it

1. Add the price validation and the slug field to Products.
2. Try the prices 0, 10.5 and 1500.
3. Create "Blue Mug!" with an empty slug and read the slug that was saved.
4. Create a second "Blue Mug!" and read the error from the unique rule.

## Check your work

The same bad price is refused in the Admin Panel and in a direct API request. The slug becomes `blue-mug`.

## If you get stuck

| You see | What to do |
| --- | --- |
| A value disappears without an error | The field's `access` removed it. Payload ignores fields you may not write |
| A new field is missing in a response | Generate types, and check that `select` does not leave it out |
| An empty price is accepted | Your own `validate` must also handle empty values |
