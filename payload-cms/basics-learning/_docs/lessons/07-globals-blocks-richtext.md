## In short

- Use a global when there is exactly one, such as the site settings.
- Rich text is stored as JSON, and a React component displays it.
- Blocks let an editor arrange sections that you designed.

## Globals: exactly one document

A shop has many products but only one logo and one site name. Use a global for that.

```ts src/globals/SiteSettings.ts (practice version)
import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [{ name: 'siteName', type: 'text', required: true, defaultValue: 'My Shop' }],
}
```

Add it to `globals: [SiteSettings]`, then read it with `payload.findGlobal({ slug: 'site-settings' })` or at `/api/globals/site-settings`. In chapter 33 it grows to hold the logo and brand colour. Anything in a public global can be read by everyone, so never store secrets there.

## Rich text: structured, not HTML

The `richText` field uses the Lexical editor and saves JSON. To show it on a page, use the matching React component:

```tsx Product page: show the description
import { RichText } from '@payloadcms/richtext-lexical/react'

{product.description && <RichText data={product.description} />}
```

This is safer than storing HTML, because an author cannot slip in a script. You can also change how each kind of content is displayed.

You choose the buttons authors see by setting `features` on the editor:

```ts src/payload.config.ts (editor)
import { FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

lexicalEditor({
  features: ({ defaultFeatures }) => [...defaultFeatures, FixedToolbarFeature()],
})
```

## Blocks: sections an editor can arrange

A landing page may need a banner, then text, then a product row, in any order. Each block is a small group of fields.

```ts src/collections/Pages.ts (inside fields)
{
  name: 'layout',
  type: 'blocks',
  blocks: [
    {
      slug: 'banner',
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      slug: 'productRow',
      fields: [{ name: 'products', type: 'relationship', relationTo: 'products', hasMany: true }],
    },
  ],
}
```

On the page, look at `blockType` and choose a component:

```tsx Page component: one component for each block
{page.layout?.map((block) => {
  if (block.blockType === 'banner') return <Banner key={block.id} {...block} />
  if (block.blockType === 'productRow') return <ProductRow key={block.id} {...block} />
  return null
})}
```

| Use | When |
| --- | --- |
| Rich text | The author writes an article with headings and links |
| Blocks | The author builds a page from designed sections |
| Array | Every row has the same fields |

## Build it

1. Create Site Settings and show the name on your home page.
2. Add a `description` rich text field to Products and render it.
3. Create a Pages collection with the two blocks above.

## Check your work

Changing the name in the Admin Panel changes the page after a refresh. Blocks appear in the order you dragged them.

## If you get stuck

| You see | What to do |
| --- | --- |
| Raw JSON on the page | Pass the value to `RichText` instead of printing it |
| The global is missing from the menu | You added it to `collections`. It belongs in `globals` |
| A block shows nothing | `blockType` must match the block's `slug` exactly |
