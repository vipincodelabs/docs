## In short

- Seven milestones turn the example into your own shop.
- Each one needs a proof: the good case works and the bad case fails.
- Small and correct is better than large and leaking.

## Finish your own shop

You have all the parts. Now make the shop yours: your products, your brand, your rules. Work through the milestones in order. A milestone is done when the good case works **and** the bad case fails.

## Milestone 1: catalog

Products, categories, stock and images, with drafts.

**Proof:** a visitor sees published products only. A bad price is refused.

## Milestone 2: customers

Register, sign in, sign out, sign out everywhere, reset password, verify email.

**Proof:** a customer cannot become an admin, cannot open `/admin` and cannot read another customer.

## Milestone 3: staff

At least three roles, made in the dashboard from permissions.

**Proof:** you change a role while the person is signed in, and it works on their next click.

## Milestone 4: files

S3 with presigned uploads, and private invoices.

**Proof:** in the Network tab the photo goes to S3. A customer gets no upload URL. A stranger cannot open an invoice.

## Milestone 5: payments

Stripe Checkout, webhooks, stock.

**Proof:** sending the same event twice changes stock once. The last item is sold once. A fake price has no effect.

## Milestone 6: brand and SEO

Logo, colour, metadata, sitemap, structured data.

**Proof:** the owner changes the logo without a developer. The page source shows the right title and canonical address.

## Milestone 7: online

Migrations, a deployed test shop, tests, and a restored backup.

**Proof:** two deployments in a row lose nothing.

## Ideas to go further

| Extension | What you will practise |
| --- | --- |
| Discount codes | Server-side prices, atomic "used" counter |
| Guest checkout | Orders without a user, a secret link to view them |
| Product variants | A better data model, stock for each variant |
| Refunds | Stripe API, a new permission `orders:refund`, audit log |
| Reviews | Public writing, moderation with drafts |
| Several shops in one app | Tenants; see the archived StudioDesk course |

## Build it

Show your shop to somebody in ten minutes:

1. Change the brand colour, and show the shop.
2. Create a draft as a writer, and publish it as the owner.
3. Buy it as a customer with a test card.
4. Show the order, the lower stock and the email.
5. Try three attacks from chapter 28, live.

## Check your work

Your README explains the setup, environment variables, first admin, tests, deployment and backup. All tests pass.

## If you get stuck

| You see | What to do |
| --- | --- |
| You do not know what to do next | Go back to the smallest milestone that is not finished |
| Your code behaves differently | Compare your file with the one in `_docs/examples/shop` |
