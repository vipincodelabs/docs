## In short

- Test the rules that protect money and people.
- Find the layer that failed before you change code.
- For each bug, write the test that would have caught it.

## Test what would hurt

You do not need to test that Payload saves a title. Test the rules that protect money and people.

| Suite | Protects |
| --- | --- |
| `auth.int.spec.ts` | Roles, permissions, drafts, sessions |
| `orders.int.spec.ts` | Prices, stock, webhooks, rollback |
| `s3.int.spec.ts` | Upload permission, private files |

The helper starts Payload and sends real requests through its REST code, without a running server:

<!-- include: examples/shop/tests/int/helpers.ts -->

## Testing Stripe without Stripe

The order tests replace only the network call. The signature check is the real one, and the SDK can create a valid test signature:

```ts Inside a test: create a valid Stripe signature
stripe.webhooks.generateTestHeaderString({ payload: body, secret })
```

This lets you test what is hard to do by hand: five webhooks at the same moment, two buyers for the last mug, and a database error halfway through. A real payment with the Stripe CLI is still needed once, because tests cannot prove that your keys are right.

## Find the layer that fails

| What you see | Look here first |
| --- | --- |
| Collection missing in `/admin` | The config list, then the `read` rule |
| 401 | Cookie, `APP_URL`, HTTPS |
| 403 | The access function |
| 404 for a document that exists | An access rule that returned a query |
| 200, but a value did not change | Field access |
| Data that should be hidden | Local API without `overrideAccess: false` |
| Works in `dev`, fails after `build` | A missing migration or environment variable |
| Old price on the page | The cache, and the `afterChange` hook |
| Save never finishes | A hook that triggers itself |
| Custom component missing | The import map |
| Relationship is a number | `depth` is 0 |

## Good habits

- Reproduce the problem with **one** request in the Network tab before you change code.
- Try the same request as owner, staff, customer and visitor. The difference tells you which rule is involved.
- Use `req.payload.logger.info({ orderId }, 'message')` instead of `console.log`.
- Never log passwords, tokens, reset links or complete request bodies.
- When you fix a bug, write the test that would have caught it.

## Build it

1. Run all three suites.
2. In `fulfilOrder`, replace the atomic update with a normal read and write. Watch the tests with several webhooks fail, then undo it.
3. Write a test for one bug that you had during this course.

## Check your work

The suites pass, and you have seen the "five webhooks" test catch a real mistake.

## If you get stuck

| You see | What to do |
| --- | --- |
| Tests fail only when they run together | They share data. Give each file its own database, and use random emails |
| A test hangs | Check that Postgres is running and accepts more connections |
