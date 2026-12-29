## Separate identity from membership

A user is one person. An account is one workspace. A membership joins them. This lets Priya be an editor at Green Studio and a viewer at Blue Studio without creating two passwords for her.

```text
Users 1 ─── many Memberships many ─── 1 Accounts
Accounts 1 ─── many Projects 1 ─── many Tasks
Accounts 1 ─── many Tasks
```

Tasks also store their account directly. That makes account filtering simple. It adds an important rule: a task's account must equal its project's account. Chapter 21 provides the server hook that enforces this rule.

## Add a relationship

```ts
// Add after registering the Accounts collection.
{
  name: 'account',
  type: 'relationship',
  relationTo: 'accounts',
  required: true,
  index: true,
}
```

A relationship can be returned as an ID or a populated object, depending on the query. A helper that accepts only `value.id` fails when the value is just an ID. The reference policy includes `relationID` to handle both forms. Postgres IDs may be numbers; do not assume all IDs are strings.

`depth: 0` keeps relationship population low. Increasing depth can make a response much larger. It also makes relationship access important: allowing a parent document must not expose private user information through populated children.

## Build it

1. On paper, create Green Studio, Priya, and her editor membership.
2. Add a second membership for the same Priya in Blue Studio with viewer permission.
3. Decide what happens when a user, account, or project is removed.
4. When you reach chapter 21, copy the provided collections together and enforce a unique account/user membership pair.

## Check your work

You can represent different permissions per account without changing a global user role. You can explain why a task pointing at another account's project must be rejected, even when both IDs exist.

## If you get stuck

Relationship dropdown filtering improves the form experience, but a caller can still send a different ID. Validate the relationship on the server. For this course, users and accounts are deactivated or retained, and projects are archived. We postpone destructive deletion until a service can handle dependent records safely.
