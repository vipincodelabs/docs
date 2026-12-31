import { randomUUID } from 'node:crypto';
import express from 'express';
import { all, get, put } from './db.js';
import { createOnboardingUrl, createSellerAccount, refreshSellerStatus, stripe } from './connect.js';
import { homePage } from './views.js';

const { APP_URL, STRIPE_WEBHOOK_SECRET, STRIPE_THIN_WEBHOOK_SECRET } = process.env;
const app = express();
const rawBody = express.raw({ type: 'application/json' });

// Our platform keeps 10% of each sale.
const PLATFORM_FEE_PERCENT = 10;

// ---------------------------------------------------------------
// WEBHOOK 1: normal events (payments)
// ---------------------------------------------------------------
app.post('/webhook', rawBody, (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body, req.headers['stripe-signature'], STRIPE_WEBHOOK_SECRET
    );
  } catch {
    return res.status(400).send('Bad signature');
  }

  if (get('events', event.id)) return res.sendStatus(200); // seen before

  const session = event.data.object;
  if (
    (event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded') &&
    session.payment_status !== 'unpaid'
  ) {
    const order = get('orders', session.metadata.orderId);
    if (order?.status === 'pending') {
      put('orders', { id: order.id, status: 'paid', paymentIntentId: session.payment_intent });
    }
  }

  put('events', { id: event.id });
  res.sendStatus(200);
});

// ---------------------------------------------------------------
// WEBHOOK 2: "thin" events (changes in seller accounts)
// A thin event is small. It says WHAT changed, but has no full data.
// So we ask Stripe for the newest data.
// ---------------------------------------------------------------
app.post('/webhook/thin', rawBody, async (req, res) => {
  let event;
  try {
    event = stripe.parseEventNotification(
      req.body, req.headers['stripe-signature'], STRIPE_THIN_WEBHOOK_SECRET
    );
  } catch {
    return res.status(400).send('Bad signature');
  }

  if (event.type.startsWith('v2.core.account') && event.related_object) {
    await refreshSellerStatus(event.related_object.id);
  }
  res.sendStatus(200);
});

// ---------------------------------------------------------------
// SELLER ROUTES
// Demo only: there is no login here. In a real app, check that the
// logged-in user owns this seller before you do anything.
// ---------------------------------------------------------------
app.use(express.urlencoded({ extended: false }));

app.get('/', (req, res) => res.send(homePage(all('sellers'), all('orders'))));

app.post('/sellers', async (req, res) => {
  const { shopName, email, productName } = req.body;
  const price = Math.round(Number(req.body.price) * 100); // dollars to cents

  if (!shopName || !email || !productName || !(price >= 100)) {
    return res.status(400).send('Fill all fields. The price must be $1 or more.');
  }

  const seller = { id: randomUUID(), shopName, email, productName, price, ready: false };
  seller.accountId = await createSellerAccount(seller);
  put('sellers', seller);

  res.redirect(303, await createOnboardingUrl(seller));
});

app.get('/sellers/:id/onboard', async (req, res) => {
  const seller = get('sellers', req.params.id);
  if (!seller) return res.status(404).send('Seller not found');
  res.redirect(303, await createOnboardingUrl(seller));
});

// Coming back does NOT mean the form is complete. So we check.
app.get('/sellers/:id/return', async (req, res) => {
  const seller = get('sellers', req.params.id);
  if (!seller) return res.status(404).send('Seller not found');
  await refreshSellerStatus(seller.accountId);
  res.redirect(303, '/');
});

// ---------------------------------------------------------------
// BUYER ROUTE: a "destination charge"
// ---------------------------------------------------------------
app.post('/buy/:sellerId', async (req, res) => {
  const seller = get('sellers', req.params.sellerId);
  if (!seller?.ready) return res.status(400).send('This seller cannot sell yet');

  const fee = Math.round((seller.price * PLATFORM_FEE_PERCENT) / 100);
  const order = { id: randomUUID(), sellerId: seller.id, amount: seller.price, fee, status: 'pending' };
  put('orders', order);

  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: seller.price,
            product_data: { name: seller.productName },
          },
        },
      ],
      payment_intent_data: {
        application_fee_amount: fee, // this part stays with us
        transfer_data: { destination: seller.accountId }, // the rest goes to the seller
      },
      metadata: { orderId: order.id },
      success_url: `${APP_URL}/?paid=1`,
      cancel_url: APP_URL,
    },
    { idempotencyKey: `checkout_${order.id}` }
  );

  res.redirect(303, session.url);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong. Look at the terminal.');
});

app.listen(4243, () => console.log(`Marketplace is running: ${APP_URL}`));
