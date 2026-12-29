## In short

- Most improvements are settings, not code.
- You give Payload the path of a component, then generate the import map.
- Hiding a field does not protect it.

## Start with settings, not components

Most improvements need no React code.

```ts src/collections/Products.ts (admin)
admin: {
  useAsTitle: 'title',
  group: 'Shop',                                     // section in the menu
  defaultColumns: ['title', 'price', '_status'],
  listSearchableFields: ['title', 'slug'],
  description: 'Everything customers can buy.',
},
```

For a field: `admin.description`, `admin.placeholder`, `admin.width`, `admin.position: 'sidebar'` and `admin.condition`. A condition hides a field until it is useful:

```ts src/collections/Users.ts (inside fields)
{ name: 'staffRoles', type: 'relationship', relationTo: 'roles', hasMany: true,
  admin: { condition: (data) => data?.type === 'staff' } }
```

> Hiding is not protecting. A hidden field can still be changed with an API request. Use field `access` for security.

## Add your own component

You give Payload a **path**, not the component itself. The part after `#` is the export name.

```ts src/globals/SiteSettings.ts (colour field)
admin: { components: { Field: '/components/admin/ColorField#ColorField' } }
```

This is the colour picker we use in chapter 33:

<!-- include: examples/shop/src/components/admin/ColorField.tsx -->

`useField` connects the component to the form. `setValue` marks the form as changed, and validation errors appear as usual. Paths start from `admin.importMap.baseDir`, which is `src` in the starter.

Components are server components unless the file starts with `'use client'`. A server component can query the database directly. A client component can use clicks and state. After adding one, run:

```powershell
npx payload generate:importmap
```

## Where can components go?

| Place | Config key |
| --- | --- |
| Above or below the dashboard | `admin.components.beforeDashboard`, `afterDashboard` |
| Login page | `beforeLogin`, `afterLogin` |
| Menu | `beforeNavLinks`, `afterNavLinks` |
| Logo and icon | `graphics.Logo`, `graphics.Icon` |
| A whole new screen | `admin.components.views` |
| One field, or a cell in the list | `admin.components.Field`, `Cell` on the field |

## Preview drafts

`admin.preview` adds a Preview button that opens your website. The safe flow is: the button opens a route on your site, that route checks the login with `payload.auth`, turns on Next.js Draft Mode, and redirects to the page. The page then queries with `draft: true`. **Live Preview** goes further and shows the page next to the form while you type.

Two mistakes to avoid: letting anyone enable draft mode without a login check, and redirecting to any address given in the URL.

## Build it

1. Group your collections in the menu and choose useful columns.
2. Add the colour field to Site Settings.
3. Add a `beforeDashboard` server component that says how many products are published, using `payload.count`.

## Check your work

The colour picker saves its value, and an invalid colour shows your message.

## If you get stuck

| You see | What to do |
| --- | --- |
| "Component not found in import map" | Run `npx payload generate:importmap` |
| The message stays after that | Compare the path and the export name letter by letter |
| `useState` or a click handler fails | Add `'use client'` at the top of the file |
