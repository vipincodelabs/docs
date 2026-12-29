## In short

- Visitors see published products only. Writers see drafts too.
- Stock has its own collection, so an old draft can never bring back an old number.
- A seed script fills a new database in one step.

## Add these files

Create each file from this chapter, or copy it from `_docs/examples/shop/src`. Some of them are explained in another chapter, but the imports need them now.

| File in `src` | Explained in |
| --- | --- |
| `access/permissions.ts` | Chapter 24 |
| `collections/Users.ts` | Chapter 20 |
| `collections/Roles.ts` | Chapter 24 |
| `collections/Media.ts` | Chapter 11 |
| `collections/Categories.ts` | Chapter 6 |
| `lib/slug.ts` | Chapter 5 |
| `collections/Products.ts` | This chapter |
| `collections/Inventory.ts` | This chapter |
| `scripts/seed.ts` | This chapter |

Then import the new collections in the config and change this line:

```ts src/payload.config.ts (change)
collections: [Products, Categories, Inventory, Media, Users, Roles],
```

Run `npx payload generate:types` afterwards.

## Products, for real this time

This replaces the practice version from chapter 4. Read the access rules slowly; they are the heart of the file.

<!-- include: examples/shop/src/collections/Products.ts -->

## Read it in four parts

**Reading.** Staff who write products see everything. Everybody else gets a query that allows only published products.

**Writing.** `requires('products:write')` is a permission check. You build it in chapter 24. For now, know that it returns true or false for the current user.

**Publishing.** Two rules work together. The `update` rule keeps writers away from live products. The `beforeChange` hook stops them from making anything live. Chapter 12 explains why one rule is not enough.

**After a save.** `revalidatePath('/', 'layout')` tells Next.js to rebuild the shop pages, so a new price shows quickly even though pages are cached.

## Stock in its own collection

<!-- include: examples/shop/src/collections/Inventory.ts -->

`unique: true` guarantees one stock row for each product, and `min: 0` refuses a negative number in the form. On the product, a `join` field called `stock` shows the row without copying it.

> When a staff member types a new quantity, they set an exact number. If a customer buys at the same moment, that sale can be overwritten. For a busy shop, add a "stock change" collection with rows such as +20 or -1.

## Fill the shop with test data

<!-- include: examples/shop/src/scripts/seed.ts -->

Put `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `.env`, then run:

```powershell
npx payload run src/scripts/seed.ts
```

The script refuses to run when any user exists. It sets `overrideAccess: true`, because there is no logged-in user in a terminal and we trust this code.

## Build it

1. Add the files from the list and register the collections.
2. Run the seed on an empty database and sign in as the owner.
3. Create a third product as a draft, and give it a stock row.
4. Open `/api/products` in a private window.

## Check your work

The private window shows two products, not three. Running the seed a second time prints an error and changes nothing.

## If you get stuck

| You see | What to do |
| --- | --- |
| The seed says that users already exist | You are on the practice database. Create a new one |
| `revalidatePath` throws in your script | Pass `context: { skipRevalidate: true }`, as the seed does |
| An import cannot be found | Copy the files listed under "Add these files" |
