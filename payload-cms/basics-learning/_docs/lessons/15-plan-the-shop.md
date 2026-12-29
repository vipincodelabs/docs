## In short

- The shop has visitors, customers, two kinds of staff, and one owner.
- Prices and payment status never come from the browser.
- Use a new database for the project. Keep the practice one.

## The project starts here

You know the parts. Now we join them into one shop. The finished code is in `_docs/examples/shop`, and each chapter explains the files it uses. Type the code yourself when you can, and copy when you are stuck.

## What the shop does

| Person | Can do |
| --- | --- |
| Visitor | Browse published products, fill a cart |
| Customer | Sign up, pay, see their own orders and invoices |
| Catalog writer (staff) | Write product drafts, upload images |
| Order support (staff) | Read orders and customers, mark orders as shipped |
| Owner (admin) | Everything, including roles and branding |

Not included, so that the project stays a good size: guest checkout, shipping prices, taxes, discounts and refunds. Chapter 35 shows how the official ecommerce plugin handles more.

## Four decisions worth understanding

1. **One Users collection for customers and staff.** One login system is simpler. A `type` field separates them, and customers cannot open the Admin Panel.
2. **The cart lives in the browser.** It holds only product IDs and quantities that matter. Prices are always read again on the server.
3. **Stock has its own collection.** Drafts copy whole documents, and stock must never be copied back.
4. **Only Stripe can mark an order as paid.** Not the browser, and not a staff member.

## Set up the project files

```powershell
cd shop
npm install @payloadcms/plugin-seo @payloadcms/storage-s3 stripe
npm install --save-dev s3rver vite-tsconfig-paths
```

Install the Payload packages with the **same version** as `payload` in your `package.json`, for example `@payloadcms/plugin-seo@3.97.0`.

Your practice database is called `shop`. Create a separate one for the project:

```powershell
docker exec shop-db createdb -U postgres shop_dev
```

Then change the end of `DATABASE_URL` in `.env` from `/shop` to `/shop_dev`.

Last, delete two samples from the starter: the `src/app/my-route` folder and the `tests` folder. They do not fit the shop, and its own tests come in chapter 28.

## Two ways to work

**Build it step by step (recommended).** Replace your config with the starting point below. Chapters 16, 17 and 18 each begin with a list of files to add, and the shop runs after every chapter.

**Start from the finished code.** If you want to start from the finished code instead, copy `src` from the example over your `src`. The generated `(payload)` route files are not in the example, so yours stay in place. Then run:

```powershell
npx payload generate:importmap
npx payload generate:types
npm run dev
```

## Your starting config

It needs `src/lib/env.ts` from chapter 3. Paste this over your `payload.config.ts`:

```ts src/payload.config.ts (starting point)
import path from 'path'
import { fileURLToPath } from 'url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { appUrl, requireEnv } from './lib/env'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  secret: requireEnv('PAYLOAD_SECRET'),
  serverURL: appUrl(),
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Users, Media],
  globals: [],
  endpoints: [],
  editor: lexicalEditor(),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({ pool: { connectionString: requireEnv('DATABASE_URL') } }),
  sharp,
  upload: { limits: { fileSize: 10 * 1024 * 1024 } }, // 10 MB
  graphQL: { disable: true }, // the shop uses REST and the Local API
  plugins: [],
})
```

## Where you will end up

> Do not paste this one yet if you build step by step. It imports files that you add in chapters 16 to 33.

Read it from top to bottom. Every line belongs to a chapter in this course.

<!-- include: examples/shop/src/payload.config.ts -->

## The environment file

<!-- include: examples/shop/.env.example -->

The shop starts without Stripe or S3 values. You add them in chapters 29 and 31.

## Build it

1. Create the `shop_dev` database and point `.env` at it.
2. Decide: build step by step, or start from the finished code.
3. Start the app with the starting config, or with the finished code.
4. Write the table of people and actions for your own shop.

## Check your work

The app starts on the new database and asks for a first user. **Do not create one** if you build step by step: the seed script in chapter 16 creates the owner. With the finished code, run that script now.

## If you get stuck

| You see | What to do |
| --- | --- |
| Types are missing | Run `generate:types` after **all** collections are registered |
| "Invalid relationship" when the app starts | A field points to a collection that is not in the config |
| Payload asks about removed columns | You are still on the practice database. Check `DATABASE_URL` |
