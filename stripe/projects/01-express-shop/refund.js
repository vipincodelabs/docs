// Usage: npm run refund -- <orderId>
import Stripe from 'stripe';
import { getOrder } from './db.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const order = getOrder(process.argv[2]);

if (order?.status !== 'paid') {
  console.log('Give me the id of a paid order (look in db.json).');
  process.exit(1);
}

// No "amount" means a full refund. For $5.00 only, add: amount: 500
const refund = await stripe.refunds.create(
  { payment_intent: order.paymentIntentId },
  { idempotencyKey: `refund_${order.id}` }
);

// We do not change the order here. The charge.refunded webhook does that.
console.log(`Refund ${refund.id}: ${refund.status}`);
