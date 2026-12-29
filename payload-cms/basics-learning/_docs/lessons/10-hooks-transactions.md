## In short

- A hook runs your code at a fixed moment of an operation.
- A transaction saves everything or nothing.
- Pass `req` to nested calls, and always `await` them.

## Run your code at the right moment

A hook is a function that Payload calls during an operation.

```text
create / update:
  beforeOperation → access check → beforeValidate → validation → beforeChange → DATABASE → afterRead → afterChange → afterOperation
read:
  access check → DATABASE → beforeRead → afterRead
delete:
  access check → beforeDelete → DATABASE → afterRead → afterDelete
```

| Hook | Good for |
| --- | --- |
| `beforeValidate` | Tidy or fill in values, such as a slug |
| `beforeChange` | Enforce a rule that depends on the new data |
| `afterChange` | React to a save, such as refreshing pages |
| `afterRead` | Add a calculated value |
| `beforeLogin` | Refuse a login, such as for a disabled user |

Hooks exist on collections, globals and single fields. Here is one from our shop:

```ts src/collections/Products.ts (hooks)
hooks: {
  afterChange: [
    ({ doc, req }) => {
      if (!req.context.skipRevalidate) revalidatePath('/', 'layout')
      return doc
    },
  ],
},
```

`req.context` is a small object for passing notes to your own hooks. Our seed script sets `skipRevalidate`, because `revalidatePath` only works inside Next.js.

## All or nothing: transactions

When an order is paid, the shop changes the order **and** the stock. If the second change fails, the first must be undone. A transaction does that. Payload starts one for every create, update and delete on Postgres, and on MongoDB with a replica set.

Your nested calls join the transaction only if you pass `req`:

```ts Inside a hook: join the same transaction
await req.payload.create({
  collection: 'audit-log',
  data: { message: 'Order paid' },
  req, // the same transaction: saved together or not at all
})
```

> On SQLite, transactions are off by default, and the docs advise you to leave them off because they can lock the database. Passing `req` does not turn them on. Use Postgres when money is involved.

Two more rules:

- **Always `await`** a nested call that receives `req`. Otherwise Payload may report success for something that is later undone.
- An email or a Stripe call cannot be rolled back. Do outside work after the database work, or in a background job.

## Avoid the endless loop

An `afterChange` hook that updates the same document triggers itself again. Change the data in `beforeChange` instead, or set a flag in `context` and check it first.

## Build it

1. Write a `beforeChange` hook that trims spaces from the product title.
2. Write an `afterChange` hook that creates a log entry with `req`, then throws an error on purpose.
3. Confirm that neither the product change nor the log entry was saved.

## Check your work

After the error, the database looks as if nothing happened. If you remove `req` from the nested call, the log entry stays. Now you have seen the difference.

## If you get stuck

| You see | What to do |
| --- | --- |
| A save never finishes | A hook triggers itself. Change `data` in `beforeChange`, or use a flag in `context` |
| A nested write survives an error | `req` is missing in the nested call |
| A value is missing in an update hook | `data` may hold only the changed fields. Use `originalDoc` for the rest |
