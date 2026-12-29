## In short

- Stripe shows the payment page, so you never see a card number.
- Prices come from your database, never from the browser.
- The success page proves nothing. The webhook in the next chapter does.

## Let Stripe handle the card

You should never see a card number. With **Stripe Checkout**, the customer pays on a page hosted by Stripe and then returns to your shop. Stripe takes care of cards, wallets, bank checks and most of the security rules.

```text
Cart → POST /api/checkout → order saved as "pending"
                          → Stripe creates a payment page
Customer pays on stripe.com
     ├─ browser returns to /checkout/success   (friendly message only)
     └─ Stripe calls /api/stripe/webhook       (this marks the order as paid)
```

## Set up a test account

1. Create a Stripe account and stay in **test mode**.
2. Copy the secret key, which starts with `sk_test_`, into `STRIPE_SECRET_KEY`.
3. Run `npm install stripe` if you have not done so.

We do not need the publishable key, because no Stripe code runs in our pages.

<!-- include: examples/shop/src/lib/stripe.ts -->

## Create the payment page

This is the Stripe part of the checkout endpoint from chapter 18:

```ts src/endpoints/checkout.ts (the Stripe part)
const openPaymentPage = async () =>
  getStripe().checkout.sessions.create(
    {
      mode: 'payment',
      customer_email: email,
      line_items: items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: 'usd',
          unit_amount: item.unitPrice, // cents, from OUR database
          product_data: { name: item.title },
        },
      })),
      metadata: { orderId: String(order.id) },
      success_url: `${appUrl()}/checkout/success?order=${order.id}`,
      cancel_url: `${appUrl()}/cart`,
    },
    { idempotencyKey: `checkout-order-${order.id}` },
  )
```

| Part | Why |
| --- | --- |
| `price_data` | The price comes from Payload, so you do not keep products in two systems |
| `metadata.orderId` | Later, the webhook uses this to find the order |
| `idempotencyKey` | If the network fails and the call is repeated, Stripe creates only one page |

If Stripe cannot be reached, or the key is missing, the endpoint marks the order as `cancelled` and shows a clear message. The order does not stay open forever.

## The success page proves nothing

<!-- include: examples/shop/src/app/(frontend)/checkout/success/page.tsx -->

`ClearCart` is a small component that empties the cart. Copy it from `components/ClearCart.tsx` in the example.

Anyone can type this address without paying. A paying customer can also close the browser before it opens. So the page says thank you, empties the cart, and changes nothing on the server.

## Test cards

| Number | Result |
| --- | --- |
| `4242 4242 4242 4242` | Payment succeeds |
| `4000 0000 0000 9995` | Declined: not enough money |
| `4000 0025 0000 3155` | Asks for an extra bank check |

Use any future date and any three-digit code.

## Is there a plugin?

`@payloadcms/plugin-stripe` syncs collections with Stripe and passes on webhooks. It is useful for subscriptions and for products managed in Stripe. For one-time payments, the few lines above are easier to understand.

## Build it

1. Add the key and restart the app.
2. Put a mug in the cart and pay with the first test card.
3. Look at the order in the Admin Panel. It is still `pending`. That is correct, because the webhook is the next chapter.
4. Pay with the declined card and read Stripe's message.

## Check your work

The amount on Stripe's page matches your product, even if you changed the price in `localStorage`.

## If you get stuck

| You see | What to do |
| --- | --- |
| "Missing environment variable: STRIPE_SECRET_KEY" | Add the key to `.env` and restart the app |
| Stripe refuses the amount | Its minimum is about 50 US cents |
| The order stays `pending` after payment | Correct for now. The webhook comes in chapter 32 |
| Another error | Read the full Stripe message in your server log |
