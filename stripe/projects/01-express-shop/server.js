import { randomUUID } from 'node:crypto';
import express from 'express';
import Stripe from 'stripe';
import { findOrder, getOrder, isEventDone, markEventDone, saveOrder } from './db.js';

const { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, APP_URL } = process.env;

const stripe = new Stripe(STRIPE_SECRET_KEY);
const app = express();

// Prices live on the server. The browser only sends a product id.
// 1200 means $12.00, because Stripe counts in cents.
const products = {
  mug: { name: 'Coffee mug', price: 1200 },
  beans: { name: 'Coffee beans 250g', price: 1800 },
};

// ---------------------------------------------------------------
// 1. WEBHOOK: Stripe calls this URL.
//    It must come BEFORE express.json(), because the signature
//    check needs the raw body, exactly as Stripe sent it.
// ---------------------------------------------------------------
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers['stripe-signature'],
      STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.log('Bad webhook signature:', err.message);
    return res.status(400).send('Bad signature');
  }

  // Stripe can send the same event twice. Skip it if we finished it before.
  if (isEventDone(event.id)) return res.sendStatus(200);

  handleEvent(event);
  markEventDone(event.id);

  res.sendStatus(200);
});

function handleEvent(event) {
  const object = event.data.object;

  switch (event.type) {
    // The customer finished the Checkout page.
    case 'checkout.session.completed':
    // A slow payment method (like a bank debit) got paid later.
    case 'checkout.session.async_payment_succeeded':
      // Slow methods are still "unpaid" at first, so always check.
      if (object.payment_status !== 'unpaid') markOrderPaid(object);
      break;

    case 'checkout.session.async_payment_failed':
      updateOrder(object.metadata.orderId, { status: 'failed' });
      break;

    // The customer did not pay in time (24 hours by default).
    case 'checkout.session.expired':
      updateOrder(object.metadata.orderId, { status: 'expired' });
      break;

    // Also sent for partial refunds. "refunded" is true only for a full one.
    case 'charge.refunded': {
      const order = findOrder((o) => o.paymentIntentId === object.payment_intent);
      if (order && object.refunded) updateOrder(order.id, { status: 'refunded' });
      break;
    }

    default:
      console.log('Ignored event:', event.type);
  }
}

function updateOrder(orderId, changes) {
  const order = getOrder(orderId);
  if (order) saveOrder({ ...order, ...changes });
}

function markOrderPaid(session) {
  const order = getOrder(session.metadata.orderId);
  if (!order || order.status !== 'pending') return; // already handled

  updateOrder(order.id, {
    status: 'paid',
    paymentIntentId: session.payment_intent,
    email: session.customer_details?.email,
  });
  console.log(`Order ${order.id} is paid. Ship it!`);
}

// ---------------------------------------------------------------
// 2. NORMAL ROUTES: our own frontend calls these.
// ---------------------------------------------------------------
app.use(express.json());
app.use(express.static('public'));

app.get('/api/products', (req, res) => {
  res.json(Object.entries(products).map(([id, p]) => ({ id, ...p })));
});

app.post('/api/checkout', async (req, res) => {
  const { productId, quantity = 1 } = req.body ?? {};

  if (!Object.hasOwn(products, productId)) {
    return res.status(400).json({ error: 'Unknown product' });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return res.status(400).json({ error: 'Quantity must be 1 to 10' });
  }

  const product = products[productId];
  const order = { id: randomUUID(), productId, quantity, status: 'pending' };
  saveOrder(order);

  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      line_items: [
        {
          quantity,
          price_data: {
            currency: 'usd',
            unit_amount: product.price,
            product_data: { name: product.name },
          },
        },
      ],
      // Our own note. Stripe gives it back to us in the webhook.
      metadata: { orderId: order.id },
      // Stripe replaces {CHECKOUT_SESSION_ID} with the real id.
      success_url: `${APP_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: APP_URL,
    },
    // If the network fails and the request is sent again,
    // Stripe will not create a second session.
    { idempotencyKey: `checkout_${order.id}` }
  );

  saveOrder({ ...order, sessionId: session.id });
  res.json({ url: session.url });
});

// The success page asks: "is my order paid yet?"
app.get('/api/orders/:sessionId', (req, res) => {
  const order = findOrder((o) => o.sessionId === req.params.sessionId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json({ status: order.status });
});

// Express 5 sends errors from async routes here by itself.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(4242, () => console.log(`Shop is running: ${APP_URL}`));
