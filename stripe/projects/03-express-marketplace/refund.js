// Usage: npm run refund -- <orderId>
import { stripe } from './connect.js';
import { get, put } from './db.js';

const order = get('orders', process.argv[2]);

if (order?.status !== 'paid') {
  console.log('Give me the id of a paid order (look in db.json).');
  process.exit(1);
}

const refund = await stripe.refunds.create(
  {
    payment_intent: order.paymentIntentId,
    reverse_transfer: true, // take the money back from the seller
    refund_application_fee: true, // give our fee back too
  },
  { idempotencyKey: `refund_${order.id}` }
);

if (refund.status === 'succeeded') put('orders', { id: order.id, status: 'refunded' });
console.log(`Refund ${refund.id}: ${refund.status}`);
