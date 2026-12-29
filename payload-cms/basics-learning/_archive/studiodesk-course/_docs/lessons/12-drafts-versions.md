## Editing and publishing are different actions

StudioDesk's private Projects do not need public publishing. Add a separate optional Articles collection for the studio's public news. Keep the draft workflow separate from project permissions.

```ts
// Selected properties for Articles: merge into a complete CollectionConfig.
versions: { drafts: true },
access: {
  create: adminOnly,
  update: adminOnly,
  delete: adminOnly,
  readVersions: adminOnly,
  read: async ({ req }) => {
    if (await isAdmin(req)) return true
    return { _status: { equals: 'published' } }
  },
},
```

Import `adminOnly` and `isAdmin` from the reference policy. Add title and body fields, register the collection, and regenerate types. This simple workflow permits only platform admins to author and publish. A later writer/publisher split needs a server-side rule preventing writers from setting `_status` to `published` on both creation and update.

## What a version means

A version keeps a historical state of a document. A draft lets someone save work before publishing. They help editors recover content, but do not replace database backups or an authorization policy.

On public reads, require published status. On preview reads, require an authenticated editor and permission to see that article. Do not give an unauthenticated preview route privileged Local API access just because its URL is difficult to guess.

## Build it

1. Create an article as a draft and save it twice with different titles.
2. Verify that a signed-out request cannot read the draft or version history.
3. Publish it and verify that the public API can read it.
4. Make a new draft change and confirm the public page follows your intended published-content behavior.

## Check your work

Unpublished content stays private across REST, GraphQL, and the frontend. An authorized editor can inspect history. Restoring a version does not silently grant someone extra publishing permission.

## If you get stuck

A public frontend that uses `overrideAccess: true` can bypass your published-only read function. Check that code first if drafts leak. Cache invalidation and preview URLs are separate problems from access control.
