import type Stripe from 'stripe';
import { syncSubscription } from '@/lib/billing';
import { stripe } from '@/lib/stripe';

export async function POST(request: Request) {
  // Use text(), not json(). The signature check needs the raw body.
  const body = await request.text();
  const signature = request.headers.get('stripe-signature') ?? '';

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return new Response('Bad signature', { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': // the user subscribed
    case 'customer.subscription.updated': // renewed, changed, or set to cancel
    case 'customer.subscription.deleted': // the plan ended
    case 'invoice.paid': // a monthly payment worked
    case 'invoice.payment_failed': { // a monthly payment failed
      const { customer } = event.data.object;
      if (customer) {
        await syncSubscription(typeof customer === 'string' ? customer : customer.id);
      }
      break;
    }

    case 'payment_intent.succeeded': {
      // Subscriptions also send this event, so check our own label.
      const payment = event.data.object;
      if (payment.metadata.type === 'donation') {
        console.log(`Got a donation of $${payment.amount_received / 100}. Thank you!`);
      }
      break;
    }
  }

  // If the code above throws, Next.js returns 500 and Stripe tries again.
  return new Response('ok');
}
