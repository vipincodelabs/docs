## One settings document or many content documents?

Use a global for one site-wide settings document. Use a collection for many records. Account-specific settings belong on Accounts or an account-scoped collection; one shared global would mix different workspaces.

This optional content exercise adds `SiteSettings` to the generated app. It uses the final policy helper introduced in chapter 19; until then, use the starter's existing admin-only rule. Keep this extension separate from private workspace data.

```ts
// src/globals/SiteSettings.ts — add after installing the policy helper
import type { GlobalConfig } from 'payload'
import { adminOnly } from '../access/policy'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: () => true, update: adminOnly },
  fields: [
    { name: 'siteName', type: 'text', required: true },
    { name: 'supportEmail', type: 'email' },
  ],
}
```

Import the global into the config and register it in `globals: [SiteSettings]`. Only put information in a public global if anyone is allowed to read it. Provider credentials never belong here.

## Add structured content

A block is a reusable shape of content. For a public Pages collection, a hero block could have a heading and a subtitle. A blocks field stores an ordered set of these sections.

```ts
// Field inside a Pages collection: optional extension
{
  name: 'layout', type: 'blocks',
  blocks: [{
    slug: 'hero',
    fields: [
      { name: 'heading', type: 'text', required: true },
      { name: 'subtitle', type: 'textarea' },
    ],
  }],
}
```

For articles, use a `richText` field and the scaffold's Lexical editor configuration. Rich text is structured data, not a plain HTML string. Use the matching editor's documented renderer when you build the public frontend; do not insert arbitrary author input as raw HTML.

## Build it

1. Add SiteSettings with public contact information.
2. Design a Pages collection with a hero block and a rich-text section.
3. Write down the read, create, and update rules before making the collection public.

## Check your work

Updating settings changes one document. Creating pages adds separate documents. A signed-out visitor cannot change settings or create pages.

## If you get stuck

If a global is missing, check the `globals` config list rather than `collections`. If rich text looks like JSON on your page, you have not connected the renderer yet.
