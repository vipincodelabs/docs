## A plugin changes the application config

A small plugin can be a function that receives config and returns modified config. A bigger plugin may add collections, hooks, endpoints, or fields. Review those additions as application code, especially when they can access private account data.

```ts
// src/plugins/workspaceGrouping.ts — small example
import type { Config, Plugin } from 'payload'

export const workspaceGrouping: Plugin = (config: Config): Config => ({
  ...config,
  collections: config.collections?.map(collection => {
    if (!['projects', 'tasks'].includes(collection.slug)) return collection
    return {
      ...collection,
      admin: { ...collection.admin, group: 'Workspace' },
    }
  }),
})
```

Import it and add `workspaceGrouping` to the root config's `plugins` array. This example only groups admin collections and preserves their access settings.

## Match a plugin to a concrete need

| Capability | Useful for | StudioDesk boundary to inspect |
| --- | --- | --- |
| Search | Public article search or private project search | Titles, snippets, and indexes must preserve read access |
| SEO | Metadata for public pages | Do not index private dashboard URLs |
| Redirects | Moved public pages | Validate destinations and avoid redirect loops |
| Nested Docs | Hierarchical public content | Moving a parent must not cross account boundaries |
| Multi-Tenant | Tenant fields and filtering helpers | Custom endpoints and files still need isolation checks |
| Form Builder | Public inquiry forms | Submission data needs private read rules and abuse limits |
| Import/Export | Staff data operations | A bulk export is still a permission-sensitive read |

The official plugin directory also includes commerce, payments, monitoring, and other integrations. They are optional integrations rather than prerequisites for this project. Use the exact package versions and options documented for the installed Payload release.

## Build it

1. Add the grouping plugin and confirm the Admin Panel remains usable.
2. Choose one public-content extension, such as SEO or redirects.
3. Read its docs and inspect the config it adds before installing it.
4. Run the auth lab after any plugin that touches private content, search, or files.

## Check your work

The plugin adds its intended capability without replacing access rules or exposing hidden account data. A search result does not leak a forbidden project title even if opening the project is denied.

## If you get stuck

Plugin order can matter when several plugins change the same config. Inspect the resulting collection settings. Do not overwrite the complete `admin`, `hooks`, or `access` object when adding one small setting.
