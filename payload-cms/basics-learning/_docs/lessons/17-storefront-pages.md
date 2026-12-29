## In short

- Server pages read Payload directly, without a fetch.
- `overrideAccess: false` keeps drafts off the website.
- Pages are cached, and a hook refreshes them after a save.

## Add these files

Create or copy:

| File in `src` | Explained in |
| --- | --- |
| `globals/SiteSettings.ts` | Chapter 33 |
| `components/admin/ColorField.tsx` | Chapter 14 |
| `components/admin/Brand.tsx` | Chapter 33 |
| `app/(frontend)/layout.tsx` | Chapter 34 |
| `app/(frontend)/styles.css` | Only styles, copy it |
| `lib/cart.ts` | Chapter 18 |
| `components/AddToCart.tsx` | A small button, copy it |
| `lib/settings.ts` | This chapter |
| `lib/money.ts` | This chapter |
| `app/(frontend)/page.tsx` | This chapter |
| `app/(frontend)/products/[slug]/page.tsx` | This chapter |

In the config, add the global and the SEO plugin. The product page reads the fields that this plugin adds.

```ts src/payload.config.ts (add)
import { seoPlugin } from '@payloadcms/plugin-seo'
import { SiteSettings } from './globals/SiteSettings'

// inside buildConfig:
globals: [SiteSettings],
plugins: [
  seoPlugin({ collections: ['products'], uploadsCollection: 'media', tabbedUI: true }),
],
```

Finish with these two commands:

```powershell
npx payload generate:types
npx payload generate:importmap
```

The header already links to Cart and Account. Those pages arrive in chapters 18 and 21, so for now they show 404.

## Server pages that read Payload directly

Our pages run on the server, so they use the Local API. There is no fetch and no loading spinner.

<!-- include: examples/shop/src/app/(frontend)/page.tsx -->

Three details matter here:

- `overrideAccess: false` with no user means "show exactly what a visitor may see". Drafts cannot leak.
- `select` keeps the query small.
- `revalidate = 300` lets Next.js save the finished page and reuse it for up to five minutes. The product hook refreshes it earlier when something changes.

## One page for each product

<!-- include: examples/shop/src/app/(frontend)/products/[slug]/page.tsx -->

`cache()` from React lets both functions ask for the product while only one query runs. `generateStaticParams` returns an empty list, which means: build each product page on its first visit, then keep it. An unknown slug calls `notFound()`, and the visitor gets a real 404 status.

The metadata and JSON-LD parts belong to SEO. Chapter 34 explains them.

## Shared helpers

<!-- include: examples/shop/src/lib/settings.ts -->

`asMedia` answers the question from chapter 6: is this an ID or a full object? It returns the object or `null`, so pages stay tidy.

<!-- include: examples/shop/src/lib/money.ts -->

## Cached or not cached?

| Page | Same for everyone? | Strategy |
| --- | --- | --- |
| Home, product | Yes | Cached, refreshed by a hook |
| Cart | The page is, the content is in the browser | Static shell |
| Account | No | Always rendered for this request, because it reads cookies |

> Never cache a page that contains one person's data as if it were public. Reading `headers()` or `cookies()` tells Next.js to render the page for each request.

## Build it

1. Add the files from the list and update the config.
2. Upload an image for one product and see it in the grid.
3. Run `npm run build`, then `npm start`. Change a price and refresh the shop.
4. Open a product that does not exist and check for status 404 in the Network tab.

## Check your work

The production build shows a new price right after you save it. A draft product returns 404 on its page.

## If you get stuck

| You see | What to do |
| --- | --- |
| The build fails with a database error | Next.js reads products while building. Start the database first |
| Images do not appear | `depth` must be 1 or more |
| The price stays old | Did you press Publish, not Save Draft? Did the `afterChange` hook run? |
