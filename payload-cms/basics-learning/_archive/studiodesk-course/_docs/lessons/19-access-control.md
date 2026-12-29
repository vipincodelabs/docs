## Build a permission matrix first

| Action | Platform admin | Account manager | Editor | Viewer | Anonymous |
| --- | --- | --- | --- | --- | --- |
| Enter Admin Panel | Yes | No | No | No | No |
| Create users or change global roles | Yes | No | No | No | No |
| Manage memberships directly | Yes | No | No | No | No |
| Read account projects | All accounts | Own account | Own account | Own account | No |
| Create/update projects and tasks | All accounts | Own account | Own account | No | No |
| Delete projects/tasks in baseline | No | No | No | No | No |
| Change own name/password | Yes | Yes | Yes | Yes | No |

The reference baseline gives platform admins direct membership management. Chapter 22 designs a separate invitation service for delegated managers. Do not confuse that extension with permission already granted by the baseline.

## Three layers of enforcement

**Collection access** controls operations such as create or update. **Document constraints** limit which records an operation may affect. **Field access** restricts sensitive individual values. All three are needed.

Read/update/delete rules can return a database constraint, such as “account is in this user's permitted account IDs.” Create has no stored document yet, so it checks the submitted account and returns a boolean. Field rules return booleans; do not return a document query from them.

```ts
// Collection rule: restrict the records.
read: accountScope(['manager', 'editor', 'viewer']),

// Create rule: validate the proposed owner account.
create: createInAccount(['manager', 'editor']),

// Field rule: prohibit moving an existing record between accounts.
access: { update: () => false },
```

These settings belong at different levels. See the complete collection files in chapter 21 for placement.

## Why the reference policy reads fresh state

The helper takes the identity from `req.user`, then loads current user status and role. It queries current active memberships for that user. This allows a demotion or membership removal to take effect on the next protected operation without waiting for old role data in a token to expire.

Those internal policy lookups intentionally bypass access checks to avoid recursion and read the exact authority records. They do not accept a user ID from the caller and are never returned as public data. Ordinary application reads and writes continue to use `overrideAccess: false`.

There is a cost: extra database queries. Do not remove them without replacing their revocation guarantees. A request-local cache can reduce duplicate lookups, but global caching needs an invalidation strategy. Highly sensitive operations should recheck authority inside their transaction because a permission change can race an in-flight request.

## Protect the permission fields

```ts
{
  name: 'role', type: 'select',
  options: ['admin', 'member'], defaultValue: 'member', required: true,
  access: { create: adminField, update: adminField },
}
```

Allowing self-profile updates without protecting role, active state, account bindings, API keys, or verification state can become privilege escalation. Inventory built-in auth fields as well as your custom fields when you extend the collection.

## Build it

Try to change your own member role to admin using a direct PATCH. Try to change another user's name. Try to move a Green project to Blue by changing `account`. Check the stored values afterward, even if the server simply strips forbidden fields rather than returning an error.

## Check your work

No forbidden change persists. Collection queries, direct document reads, bulk operations, and populated relationships all preserve the same boundaries.

## If you get stuck

If a hidden field can still be changed through REST, you likely configured admin visibility rather than field access. If a server function bypasses the rules, check its Local API options.
