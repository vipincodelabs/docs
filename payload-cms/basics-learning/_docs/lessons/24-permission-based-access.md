## In short

- Code checks permissions, such as `orders:read`. It never checks role names.
- A role is a set of permissions that the owner manages in the dashboard.
- Changes work on the next request, without a new login.

## Roles are bags, permissions are the content

In this design the code only knows **permissions**, such as `orders:read`. A role is a named bag of permissions, stored in the database. The owner can create a new role in the Admin Panel, and no code changes.

```text
Anna ──► role "Order support" ──► orders:read, orders:update, customers:read
Ravi ──► role "Catalog writer" ─► products:write, media:write
     └─► role "Order support"     (Ravi has both, so the permissions add up)
```

## The Roles collection

<!-- include: examples/shop/src/collections/Roles.ts -->

The list of permissions comes from code, because each one needs a real check somewhere. The owner chooses from the list but cannot invent new ones.

> Only the owner may edit roles. A person who can edit roles can give themselves everything. The same is true for assigning roles, so `staffRoles` on Users is protected too.

## The permission helper

This is the most important file of the shop.

<!-- include: examples/shop/src/access/permissions.ts -->

Step by step:

1. `getActor` turns `req.user` into a small object with an ID, a type and a set of permissions. It reads fresh data once per request.
2. `can(req, 'orders:read')` answers one question with true or false. Admins always get true.
3. `requires('orders:read')` wraps that as an access function for a collection.
4. `requiresOrOwner('orders:read', 'customer')` means: staff see all, customers see their own.

The internal lookup uses `overrideAccess: true`. It must, because reading Users would run the Users rule, which calls this helper again, and so on forever.

> We first stored the result on `req.context`, and every login check failed. Payload replaces that object during nested calls. A `WeakMap` with the request as its key is reliable.

## Using it everywhere

```ts Example: the helper in three places
access: { read: requires('customers:read') }          // collection
access: { update: requires('settings:write') }        // global
if (!(await can(req, 'orders:update'))) { /* 403 */ } // your endpoint
```

## Adding a new permission

1. Add the string to `PERMISSIONS`.
2. Use it in a rule. A permission without a check does nothing.
3. Create a migration, because the list of options is stored in the database schema.
4. Give it to a role, and test one person who has it and one who does not.

## Build it

1. Add the helper and the Roles collection.
2. Replace every `Boolean(req.user)` rule in your shop with a permission.
3. Create the role "Publisher" with `products:write` and `products:publish`.
4. Sign in as a writer without that role and try to publish.

## Check your work

The writer can save a draft and gets an error when publishing. After you add the Publisher role, publishing works without a new login.

## If you get stuck

| You see | What to do |
| --- | --- |
| Staff have no rights at all | `type` must be `staff`, a role must be assigned, and `loadActor` needs `depth: 1` |
| The app hangs | An access rule calls itself. The lookup needs `overrideAccess: true` |
| A new permission does nothing | No rule checks it yet |
| A new permission cannot be saved | The database does not know the option. Create and run a migration |
