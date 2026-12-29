## In short

- Only a signed message from Stripe may mark an order as paid.
- The same message can arrive many times. Handle it once.
- The order and the stock change together, or not at all.

## A phone call from Stripe

A **webhook** is a request that Stripe sends to your server when something happens. It is the only trustworthy news that money has arrived.

<!-- include: examples/shop/src/endpoints/stripeWebhook.ts -->

Add it to the config, next to the checkout endpoint:

```ts src/payload.config.ts (change)
import { stripeWebhook } from './endpoints/stripeWebhook'

// inside buildConfig:
endpoints: [checkout, stripeWebhook],
```

## Four traps, and how the code avoids them

**1. Fake calls.** The address is public, so anyone can send "order 5 is paid". Stripe signs each message with a secret that only you and Stripe know. `constructEvent` checks it. Use `req.text()`, because the signature covers the exact original text. If you parse the JSON first, the check fails.

**2. Slow payments.** Some bank payments finish checkout first and pay days later. So we look at `payment_status`, and also listen for `async_payment_succeeded`.

**3. Repeated calls.** Stripe repeats a message when it gets no answer, and can send duplicates. Handling it twice must not remove stock twice.

**4. Our own failure.** If the database is down, we return an error. Stripe then tries again later. Never answer "ok" before the work is saved.

## Fulfil the order exactly once

<!-- include: examples/shop/src/lib/fulfilOrder.ts -->

The key is `atomic: true`. It turns the update into one database statement:

```text
UPDATE orders SET status = 'paid' WHERE id = 5 AND status = 'pending'
```

If five copies of the message arrive together, the database lets one of them change the row. The other four find no `pending` order and stop. Reading the status first and writing it afterwards would **not** be safe, because two requests could both read `pending`.

Stock works the same way: subtract 2 only **where** at least 2 remain. If two people buy the last mug, one order becomes `paid` and the other `needs-attention`. That customer has paid, so a person must refund them or order more mugs.

> `payload.db.updateOne` talks to the database directly. It skips hooks, access rules and validation. Use it only for small, trusted changes like these. The official ecommerce plugin uses the same method.

All steps share one transaction. If the stock update fails, the order returns to `pending`, and Stripe's next try can succeed. The tests simulate exactly that.

## Receive webhooks on your computer

Stripe cannot reach `localhost`. The Stripe CLI builds a bridge:

```powershell
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

It prints a secret that starts with `whsec_`. Put it in `STRIPE_WEBHOOK_SECRET` and restart. Check the secret again when you restart the CLI.

## For the real website

In the Stripe Dashboard, add an endpoint with `https://your-shop.com/api/stripe/webhook` and choose these four events:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`

It has its own signing secret, different from the one in the CLI.

## Build it

1. Start `stripe listen` and pay with a test card.
2. Watch the order change to `paid` and the stock go down.
3. Copy the event ID from the CLI and run `stripe events resend <id>`. The stock must not change again.
4. Stop your app, pay, start the app, and send the event again.
5. Read the order tests in `tests/int/orders.int.spec.ts`.

## Check your work

One payment always removes stock once. A request with a wrong signature gets status 400 and changes nothing.

## If you get stuck

| Problem | Cause |
| --- | --- |
| Status 400, invalid signature | Wrong `whsec_` secret, or the app was not restarted |
| Status 404 | The path must be `/api/stripe/webhook`, and the endpoint must be in the config |
| Paid on Stripe, but `pending` here | The webhook did not arrive. Look at the CLI or the Stripe Dashboard |
| Status 500 | Read the server log. The amount may not match the order |
