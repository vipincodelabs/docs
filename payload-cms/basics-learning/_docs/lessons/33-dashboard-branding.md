## In short

- The logo and the colour are stored in Payload, so the owner can change them.
- Three small components show them on the login page and in the dashboard.
- Check the colour value, because it ends up inside CSS.

## Goal: the owner changes the brand, not the developer

Many tutorials put a logo file in the code. Then each change needs a developer. We store the logo and colour in Payload, so the owner can change them in the dashboard. The login page, the dashboard and the shop all follow.

## Step 1: a place to store it

<!-- include: examples/shop/src/globals/SiteSettings.ts -->

- `read: anyone`, because the login page and the shop need the logo before anyone signs in.
- `update: requires('settings:write')`, so you can give this job to a staff member.
- The colour accepts only values like `#0f766e`. This is a **security rule**. The value is printed inside a `<style>` tag, and without the check someone could add their own CSS.
- The hook refreshes the public pages after each change.

## Step 2: components for the logo and the theme

<!-- include: examples/shop/src/components/admin/Brand.tsx -->

`Logo` appears on the login page. `Icon` appears in the small square at the top of the dashboard. A wide logo looks squeezed there, so it has its own square image. Both fall back to the shop's name when nothing is uploaded.

These are server components, so they read Payload directly. `BrandTheme` wraps the panel and prints two CSS variables: the brand colour, and black or white text, whichever is easier to read on it. A yellow brand gets black text automatically.

## Step 3: tell Payload about them

```ts src/payload.config.ts (inside admin)
admin: {
  meta: { titleSuffix: '- Shop admin' },
  components: {
    graphics: {
      Logo: '/components/admin/Brand#Logo',
      Icon: '/components/admin/Brand#Icon',
    },
    providers: ['/components/admin/Brand#BrandTheme'],
  },
},
```

Then run `npx payload generate:importmap`.

## Step 4: use the variables in CSS

The file is `src/app/(payload)/custom.scss`. It is the one file in that folder made for you to edit.

<!-- include: examples/shop/src/app/(payload)/custom.scss -->

Payload's own styles are in a CSS layer with low priority, so your rules win without `!important`.

## What else can you change?

Payload's colours are CSS variables too. These have the widest effect:

| Variable | Changes |
| --- | --- |
| `--theme-elevation-0` to `--theme-elevation-1000` | Greys: background, cards, borders, text |
| `--theme-bg`, `--theme-text` | Page background and main text |
| `--theme-success-500`, `--theme-error-500` | Status colours |
| `--font-body` | Font of the whole panel |

```css src/app/(payload)/custom.scss (your own colours)
html[data-theme='light'] { --theme-bg: #fffdf8; }
html[data-theme='dark'] { --theme-bg: #17130f; }
```

> Always test both themes. In dark mode the grey scale is reversed, so a colour that looks fine in light mode can disappear in dark mode. To allow only one, set `admin.theme: 'light'`.

The browser tab icon of the **dashboard** is set in code with `admin.meta.icons`. The icon of the **shop** comes from Site Settings, in the frontend layout.

## Build it

1. Add the global, the components and the config lines, then generate the import map.
2. In the dashboard, open Settings → Site Settings. Upload a logo and a square icon, and choose a colour.
3. Sign out and look at the login page. Check the shop's header too.
4. Switch the account to dark mode and upload a light version of the logo.
5. Try to save the colour `red;}body{display:none}`.

## Check your work

The new logo appears in all three places without a new deployment. The strange colour is refused with your message. A staff member without `settings:write` cannot save.

## If you get stuck

| You see | What to do |
| --- | --- |
| The old logo stays | Refresh the page fully |
| A component does not appear | Run `npx payload generate:importmap` and read the terminal |
| The logo is broken on the login page | Media must be readable by everyone |
| Button text is hard to read | `readableOn` needs a six-digit colour, such as `#0f766e` |
