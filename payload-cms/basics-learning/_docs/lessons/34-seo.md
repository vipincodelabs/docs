## In short

- The SEO plugin stores the values. Your pages must print them.
- Each page needs its own title, description and official address.
- A sitemap lists public pages only, never drafts.

## What a search engine needs

1. A clear title and description for each page
2. One official address for each page (the **canonical** URL)
3. A list of your pages (the **sitemap**)
4. Facts in a format that machines understand (**structured data**)
5. Pages that load quickly and contain real HTML

Our pages are rendered on the server, so number 5 has a good start. Payload and Next.js do the rest.

## Let editors write the metadata

The official plugin adds an SEO tab with title, description, image, a length counter and a preview of the search result.

```ts src/payload.config.ts (inside plugins)
seoPlugin({
  collections: ['products'],
  uploadsCollection: 'media',
  tabbedUI: true,
  generateTitle: ({ doc }) => doc?.title ?? '',
  generateDescription: ({ doc }) => doc?.summary ?? '',
  generateURL: ({ doc }) => `${appUrl()}/products/${doc?.slug ?? ''}`,
}),
```

The `generate` functions run when an editor presses **Auto-generate**. They do not run by themselves on save.

> The plugin only **stores** the values. It adds nothing to your website. Forgetting the next step is the most common SEO mistake with Payload.

## Show the metadata on the page

The product page from chapter 17 has a `generateMetadata` function. It chooses the best value available:

```ts src/app/(frontend)/products/[slug]/page.tsx (metadata)
const title = product.meta?.title || product.title
const description = product.meta?.description || product.summary || undefined

return {
  title,
  description,
  alternates: { canonical: `/products/${product.slug}` },
  openGraph: { title, description, url, images },
}
```

The layout sets the defaults for the whole shop:

<!-- include: examples/shop/src/app/(frontend)/layout.tsx -->

`metadataBase` turns `/products/blue-mug` into a full address. `template` adds the shop's name to each title, so "Blue Mug" becomes "Blue Mug | Mugly". Open Graph values control how a link looks in WhatsApp, Slack or LinkedIn.

## Sitemap and robots

<!-- include: examples/shop/src/app/sitemap.ts -->

<!-- include: examples/shop/src/app/robots.ts -->

`overrideAccess: false` keeps unpublished products out of the sitemap. We allow `/api/media/file/` because product images live there, and image search should find them.

> `robots.txt` is a request, not a lock. It does not hide a page, and everyone can read it. Private pages need access rules. To keep a public page out of search results, use `robots: { index: false }`, as the cart and login pages do.

## Structured data

The product page prints a small JSON-LD block that says: this is a product, with this name, price and currency. Search engines can then show the price in results.

```ts src/app/(frontend)/products/[slug]/page.tsx (structured data)
JSON.stringify(jsonLd).replace(/</g, '\\u003c')
```

That `replace` is a security step. Without it, a product called `</script><script>...` could run code on your page.

Only write facts that visitors can also see on the page. Do not invent ratings or reviews.

## When an address changes

If you change a slug, old links break and you lose their ranking. Our slug stays the same when the title changes. If you must change it, use `@payloadcms/plugin-redirects` to store the old and new address, and answer with a permanent redirect in your page.

## Build it

1. Fill in the SEO tab for one product and leave another one empty.
2. View the page source of both, and find title, description, canonical and `og:` tags.
3. Open `/sitemap.xml` and `/robots.txt`.
4. After you deploy, test a product with Google's Rich Results Test and send your sitemap to Search Console.

## Check your work

Each product has its own title and description. The product without SEO values uses its normal title and summary. Drafts are not in the sitemap.

## If you get stuck

| You see | What to do |
| --- | --- |
| Links show `localhost` | `APP_URL` was wrong while building. Set it and build again |
| A social network shows an old image | Its cache is old. Use its link debugger |
| The sitemap misses a change | It is refreshed every hour, or when a product changes |
