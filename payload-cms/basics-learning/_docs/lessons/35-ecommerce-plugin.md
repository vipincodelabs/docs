## In short

- The official plugin adds variants, saved carts and several currencies.
- It is still in Beta, so read the release notes before each update.
- Ask what happens when a customer pays and then closes the browser.

## You built it. Now look at the official one

`@payloadcms/plugin-ecommerce` is made by the Payload team. After building a shop by hand, you can understand its choices instead of only copying its config.

> The docs mark this plugin as **Beta**. It may change in ways that need work from you. Read its release notes before each update.

| Topic | Our shop | Plugin |
| --- | --- | --- |
| Products | One simple collection | Products with variants, such as size and colour |
| Cart | In the browser | In the database, also for guests |
| Payment | Stripe Checkout page | Payment adapters; Stripe on your own page |
| When is an order made? | Before payment, as `pending` | After payment; a transaction record comes first |
| Who confirms payment? | The webhook | The browser asks the server, which checks with Stripe |
| Stock | Atomic update | Atomic update |
| Currencies | One | Several |
| Shipping, tax, subscriptions | Not included | Not included |

## A minimal setup

```ts src/payload.config.ts (in a new project)
import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'
import { stripeAdapter } from '@payloadcms/plugin-ecommerce/payments/stripe'

ecommercePlugin({
  access: { adminOnlyFieldAccess, adminOrPublishedStatus, isAdmin, isAuthenticated, isCustomer, isDocumentOwner },
  customers: { slug: 'users' },
  payments: {
    paymentMethods: [
      stripeAdapter({
        secretKey: process.env.STRIPE_SECRET_KEY!,
        publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
        webhookSecret: process.env.STRIPE_WEBHOOKS_SIGNING_SECRET!,
      }),
    ],
  },
})
```

You write the access functions, and you already know how. The permission helper from chapter 24 fits here.

There is also a complete template:

```powershell
npx create-payload-app@latest -n plugin-shop -t ecommerce
```

## A question to ask about any payment code

What happens if the customer pays and then closes the browser? In our shop, the webhook still arrives. The plugin confirms the order from the browser and says that webhooks are optional and not used for its core work. If you use it, add a webhook handler or a regular check that finds paid orders which were never confirmed.

## Choosing plugins in general

Plugins are functions that change your config. They can add collections, fields, hooks and endpoints. Before you install one, ask:

1. Is it official, and is its version the same as `payload`?
2. Which collections and endpoints does it add, and who may use them?
3. Does it need a migration?
4. Can I remove it later without losing data?

Useful official ones: SEO, Redirects, Search, Form Builder, Nested Docs, Import/Export and Multi-Tenant.

## Build it

1. Create the template project in a separate folder and look around.
2. Find its products, carts and orders, and compare them with yours.
3. Decide which one you would use for a real client, and write down three reasons.

## Check your work

You can explain one thing the plugin does better than our shop, and one thing that you would check before using it.

## If you get stuck

| You see | What to do |
| --- | --- |
| The app refuses two collections with one name | Do not add the plugin to your finished shop. Use a new project |
| You cannot decide | Need variants or many currencies? Look at the plugin first. Need a small, simple shop? Keep yours |
