## An account selector is not a permission system

The browser may send `account=green`, but the server must independently prove the user belongs to Green. It must also check whether that membership permits the requested action. A guessed account ID must never be enough.

This chapter contains the complete reference core for account isolation. Integrate the files together as described in chapter 16. Keep the early, broadly authenticated Projects example out of the final app.

## Step 1: use shared policy helpers

<!-- include: examples/studiodesk/src/access/policy.ts -->

`actor` accepts an authenticated Users identity and loads its fresh record. It does not accept an arbitrary caller-provided user ID. `accountIDs` reads only that person's active memberships with the requested roles. `accountScope` converts those memberships into a document filter. `createInAccount` checks the proposed account on creation.

The two internal lookups use `overrideAccess: true` deliberately. Without a narrow internal lookup, asking a membership rule to read memberships can call itself recursively. These functions return permission decisions; never turn them into an endpoint that returns raw user records.

The simple helper loads all memberships for one user. That is reasonable for a small learning app. For users belonging to very many accounts, use indexed, account-specific checks and a carefully designed list strategy. Do not replace the query with an arbitrary limit that silently drops legitimate memberships.

## Step 2: define accounts and memberships

<!-- include: examples/studiodesk/src/collections/Accounts.ts -->

<!-- include: examples/studiodesk/src/collections/Memberships.ts -->

The unique account/user pair prevents duplicate memberships with conflicting roles. Generate and review the corresponding database migration. Existing duplicate data must be cleaned before applying a unique constraint.

A member can read their own memberships. They cannot change them directly. Only the platform admin manages memberships in this baseline. This closes the simplest attack: a member granting themselves a new account membership through the generated endpoint.

## Step 3: scope project operations

<!-- include: examples/studiodesk/src/collections/Projects.ts -->

Creation checks the submitted account. Reads and updates constrain existing documents. The account field is immutable through user-facing updates, so a person cannot move a record to an account with different permissions. Project deletion is disabled; archive a project instead.

## Step 4: validate child relationships

<!-- include: examples/studiodesk/src/collections/Tasks.ts -->

The hook checks the effective values on both create and partial update. A task cannot claim Green as its account while pointing to a Blue project. The nested query also respects the caller's access. Dropdown filters alone would not prevent a crafted REST request.

## Build it

1. Register the five core collections and generate types.
2. Create Green and Blue accounts as admin.
3. Add Green editor Priya and Blue viewer Ravi through memberships.
4. Create one project per account, then one task per project.
5. As Priya, try listing, reading by ID, updating, bulk updating, and populating Blue records.
6. Try creating a task with a Green account and Blue project.

## Check your work

Forbidden records are absent or the operation is denied. A mismatched task fails validation. A crafted account-field update does not move the project. Removing a membership affects the next protected request, even with the old login cookie.

## If you get stuck

Check the exact layer: user activity, membership state, required role, document account, and Local API options. Do not add `overrideAccess: true` to make the frontend work. The optional multi-tenant plugin can automate parts of tenant handling, but you still need a complete isolation test for your custom collections, storage, search, and services.
