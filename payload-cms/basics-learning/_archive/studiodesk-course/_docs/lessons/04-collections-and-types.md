## Create a small collection first

A collection groups records with the same shape. Start with a small Projects collection before adding account relationships. This **early learning version** permits only the starter's signed-in users. Replace it with chapter 21's account-scoped version before building a multi-account app.

```ts
// src/collections/Projects.ts — early local-learning version
import type { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: { useAsTitle: 'title' },
  access: {
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: () => false,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'summary', type: 'textarea' },
    {
      name: 'status', type: 'select',
      options: ['planned', 'active', 'archived'],
      defaultValue: 'planned', required: true,
    },
  ],
}
```

Import this into the existing config and add it to `collections`. Restart only if your environment does not pick up the change. Create a project named “Website refresh” in the Admin Panel.

## Let generated types follow your config

```powershell
pnpm payload generate:types
```

The generated type file describes the collection's fields and the registered collection names. It helps your editor catch a misspelled field or an invalid status value. Regenerate after changing the config. Do not fix a mismatch by manually editing the generated file.

When changing to the final reference core, copy all related collection files and register them together before generating types. Otherwise a relationship to an unregistered collection cannot be resolved. If a stale generated file blocks type checking during this transition, regenerate types from the complete config first.

## Build it

1. Register the small Projects collection.
2. Create three project records through the Admin Panel.
3. Regenerate types and inspect the generated Project type.
4. Sign out and request `/api/projects` to check anonymous access.

## Check your work

The Admin Panel shows three projects. A signed-out request cannot retrieve project data. Your editor recognizes the project title and status types.

## If you get stuck

If Projects does not appear, confirm it is exported, imported, and registered. If an API returns an empty result or denies access, check your login cookie and the collection's read function. Data shape and permission rules are separate concerns.
