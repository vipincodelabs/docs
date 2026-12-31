import type Stripe from 'stripe';
import { readDb, saveBooking } from '@/lib/db';
import { stripe } from '@/lib/stripe';

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature') ?? '';

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new Response('Bad signature', { status: 400 });
  }

  if (
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.async_payment_succeeded'
  ) {
    const session = event.data.object;
    const { coaches, bookings } = readDb();
    const booking = bookings[session.metadata?.bookingId ?? ''];

    // event.account tells us WHICH connected account the event is from.
    // Check it, because coaches control their own Stripe account.
    const sameCoach = booking && coaches[booking.coachId]?.accountId === event.account;

    if (sameCoach && session.payment_status !== 'unpaid') {
      saveBooking({ ...booking, status: 'paid' }); // safe to run twice
    }
  }

  return new Response('ok');
}
