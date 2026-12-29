## Translate content deliberately

Localization stores different language values for selected fields. It is different from translating the Admin Panel's interface. For StudioDesk's public articles, start with English and Hindi content; keep internal project status values stable.

```ts
// Add to the root config.
localization: {
  locales: ['en', 'hi'],
  defaultLocale: 'en',
  fallback: true,
},

// Add to the Articles title field.
{ name: 'title', type: 'text', required: true, localized: true },
```

These are two different insertion locations, not one complete file. Regenerate types and, for your SQL schema, follow the migration workflow when moving beyond development.

## Decide what a missing translation means

With fallback enabled, a missing Hindi value may show the English value. That can help a public website remain useful, but it can also hide unfinished translation work. Use a no-fallback query when reviewing completeness.

```text
/api/articles?locale=hi&fallback-locale=false
```

Content locale is not a security boundary. Asking for another locale must not expose a draft or another account's private data. Translation work still follows normal access checks.

## Build it

1. Add both locales and localize the public article title.
2. Save an English title, then a Hindi title.
3. Remove one translation and compare fallback-enabled and fallback-disabled responses.
4. Write a publishing checklist that includes translation completeness.

## Check your work

Switching locale returns the expected title. Missing translations are visible during review. Private drafts remain private in every language.

## If you get stuck

If the editing interface changes language but content does not, check content localization separately from admin internationalization. Do not localize identifiers or permission values simply to translate their visible labels.
