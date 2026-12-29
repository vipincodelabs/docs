## In short

- Write the table of people and actions first, then the code.
- An access rule returns yes, no, or a query that limits the documents.
- Many roles in code become hard to maintain. The next chapter solves that.

## Start with a table, then write code

| Action | Owner | Staff | Customer | Visitor |
| --- | --- | --- | --- | --- |
| Open the Admin Panel | Yes | Yes | No | No |
| Read published products | Yes | Yes | Yes | Yes |
| Edit products | Yes | Some | No | No |
| Read orders | All | Some | Own | No |
| Change roles | Yes | No | No | No |

Role-based access control (RBAC) means: give each person a role, and let the rules look at the role. A first version is short:

```ts Example: a version with roles only
import type { Access } from 'payload'

export const adminOnly: Access = ({ req }) => req.user?.type === 'admin'

export const adminOrOwnOrders: Access = ({ req }) => {
  if (!req.user) return false
  if (req.user.type === 'admin') return true
  return { customer: { equals: req.user.id } }
}
```

## Three kinds of answers

An access function returns one of three things:

- `true`: allowed
- `false`: refused
- a **query**: allowed, but only for documents that match

The query is the powerful one. Payload adds it to the database search, so a customer's list, a single document and a bulk update all follow the same rule.

A `create` rule cannot return a query, because no document exists yet. Look at `data` instead.

## Four places for rules

| Place | Protects | May return a query? |
| --- | --- | --- |
| Collection `access` | create, read, update, delete, plus `admin`, `unlock`, `readVersions` | Yes, for read, update, delete |
| Global `access` | read, update | No useful case: there is one document |
| Field `access` | One value inside a document | No, only true or false |
| Your endpoint | Whatever your code does | You write the check |

Field rules are the ones people forget. Without them, "customers may edit their own profile" also means "customers may edit their own `type`".

## When roles alone become a problem

Imagine the shop grows. You add an "editor", then a "senior editor" who can publish, then a "weekend helper" who only ships orders. Your code fills with lines like this:

```ts Avoid this
if (['admin', 'editor', 'senior-editor'].includes(role)) { /* ... */ }
```

Every new role means searching all your files, and one missed line is a security hole. The next chapter fixes this: code asks "may this person publish products?" and never "is this person a senior editor?".

## Build it

1. Write the table for your own shop, including one "No" in every row that needs it.
2. Protect Orders with a rule that returns a query.
3. As a customer, open another person's order by ID.
4. Remove the field access on `type` for a moment, promote yourself with a PATCH request, then put the rule back.

## Check your work

Another person's order gives 404. With the field rule in place, the PATCH in step 4 leaves `type` unchanged.

## If you get stuck

| You see | What to do |
| --- | --- |
| The Admin Panel hides it, but the API returns it | `admin.hidden` and `condition` are only for looks. Add an access rule |
| A rule seems to be ignored | Look for a Local API call without `overrideAccess: false` |
| A customer can change their own `type` | The field needs its own `access` |
