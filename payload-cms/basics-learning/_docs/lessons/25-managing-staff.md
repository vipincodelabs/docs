## In short

- Every person gets their own account.
- Start with few rights and add more when needed.
- Switch a leaver to inactive instead of deleting them.

## Give access without sharing a password

The owner hires Anna to answer customer questions. Never give her the owner's login. With her own account, you can see who did what, and remove one person without affecting the others.

## The steps in the Admin Panel

1. Open **People → Roles** and check that "Order support" has only the permissions Anna needs.
2. Open **People → Users → Create new**.
3. Enter her name, her email and a long random password that you do not send to her.
4. Set `type` to `staff`. The `staffRoles` field appears. Choose "Order support".
5. Save, and ask Anna to use **Forgot password** on the login page to set her own. This needs working email, which you add in chapter 26.

## Changing access

| Situation | What to do | When it works |
| --- | --- | --- |
| Anna also writes products | Add the "Catalog writer" role | Next request |
| Anna moves to another team | Remove the old role | Next request |
| All support staff need one more right | Edit the role once | Next request, for everybody |
| Anna leaves | Set `active` to false | Next request, and login is refused |

Prefer `active: false` over deleting. The user stays connected to old records, and you can still see who they were.

## Least privilege

Start with too few rights and add more when somebody asks. The opposite never happens: nobody asks you to take rights away. Be careful with these:

- `customers:read` shows personal data.
- `products:publish` changes what the public sees.
- `settings:write` changes the brand and SEO of the whole shop.
- `type: admin` is everything. Keep two owners so that one lost account does not lock you out, and not ten.

## Keep a record of changes

When something goes wrong, you want to know who changed a role. A small collection with closed rules is enough:

```ts src/collections/AuditLog.ts
import type { CollectionConfig } from 'payload'
import { adminOnly, nobody } from '../access/permissions'

export const AuditLog: CollectionConfig = {
  slug: 'audit-log',
  access: { create: nobody, read: adminOnly, update: nobody, delete: nobody },
  fields: [
    { name: 'actor', type: 'relationship', relationTo: 'users' },
    { name: 'message', type: 'text', required: true },
  ],
}
```

Write to it from an `afterChange` hook on Users and Roles. Use `overrideAccess: true`, and pass `req` so the entry is saved in the same transaction. This collection is an exercise and is not in the example code.

## Build it

1. Create Anna and Ravi with different roles.
2. Sign in as each one in separate browser profiles, and compare the menus.
3. Remove Anna's role while she is signed in, and refresh her order list.
4. Add the audit log and record changes to `type`, `staffRoles` and `active`.

## Check your work

Each person sees only the collections they need. Removing the role works without Anna signing in again.

## If you get stuck

| You see | What to do |
| --- | --- |
| A collection is missing from the menu | The user may not read it. Check their role |
| A staff member cannot open the Admin Panel | `type` must be `staff`, and `active` must be on |
| No reset email arrives | Email is set up in chapter 26. Until then, look in the terminal |
