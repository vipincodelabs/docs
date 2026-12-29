## In short

- Localization translates your content. I18n translates the Admin Panel.
- Mark only the fields that need a translation.
- Decide early, because changing it later needs a migration.

## Two different kinds of translation

**Localization** stores your content in several languages. **I18n** translates the buttons and labels of the Admin Panel. They are configured separately.

## Store content in English and Hindi

```ts src/payload.config.ts
localization: {
  locales: [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
  ],
  defaultLocale: 'en',
  fallback: true,
},
```

Then mark the fields that need a translation:

```ts src/collections/Products.ts (inside fields)
{ name: 'title', type: 'text', required: true, localized: true }
```

A language menu appears in the Admin Panel. Prices, slugs and status values usually stay the same in all languages, so leave them alone. Never localize a value that your code compares, such as an order status.

> Do this early. Changing a field to `localized` later moves its data to another table and needs a careful migration.

## Read one language

```ts Server code: read one language
await payload.find({ collection: 'products', locale: 'hi' })
```

```text
/api/products?locale=hi
/api/products?locale=hi&fallback-locale=none
```

With `fallback: true`, a missing Hindi title shows the English one. That is kind to visitors, but it hides unfinished work. Turn the fallback off for a "what is missing?" check. Use `locale: 'all'` to receive every language at once as an object.

## URLs for each language

A common pattern is to put the language in the path: `/en/products/blue-mug` and `/hi/products/blue-mug`. In Next.js that is a `[locale]` folder, and you pass the value to your queries. For search engines, tell each page about its translations:

```ts Product page: metadata for search engines
alternates: {
  canonical: `/en/products/${slug}`,
  languages: { en: `/en/products/${slug}`, hi: `/hi/products/${slug}` },
},
```

## Translate the Admin Panel

```ts src/payload.config.ts (Admin Panel language)
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'

i18n: { supportedLanguages: { en, fr } },
```

Each user picks a language on their account page. Install `@payloadcms/translations` with the same version as `payload`. Version 3.97.0 does **not** include Hindi for the Admin Panel, so your staff would see English buttons. This does not affect your content: you can still store and show Hindi text.

The example shop has one language, to keep the code easy to read. Treat this chapter as an optional exercise.

## Build it

1. Add both languages on a practice branch and localize the product title.
2. Enter an English title and leave Hindi empty.
3. Request the Hindi version with and without the fallback.
4. Add the Hindi title and repeat.

## Check your work

You can show the difference between "the English text because Hindi is missing" and "no text".

## If you get stuck

| You see | What to do |
| --- | --- |
| Only the Admin Panel changes language | You changed the account language. The content menu is at the top of the document |
| You see English instead of Hindi | The Hindi value is empty, and the fallback is on |
| Hindi is missing in the account settings | The Admin Panel has no Hindi translation in 3.97.0 |
