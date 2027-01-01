'use server';

import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { createCoachAccount, createOnboardingUrl } from '@/lib/connect';
import { readDb, saveBooking, saveCoach } from '@/lib/db';
import { stripe } from '@/lib/stripe';

const PLATFORM_FEE = 200; // we keep $2.00 of each booking

export async function joinAsCoach(form: FormData) {
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim();
  const price = Math.round(Number(form.get('price')) * 100);
  if (!name || !email || !(price >= 500)) {
    throw new Error('Fill all fields. The price must be $5 or more.');
  }

  const id = randomUUID();
  const accountId = await createCoachAccount(id, name, email);
  const coach = { id, name, email, price, accountId, ready: false };
  saveCoach(coach);

  redirect(await createOnboardingUrl(coach));
}

export async function bookCoach(coachId: string) {
  const coach = readDb().coaches[coachId];
  if (!coach?.ready) throw new Error('This coach cannot take payments yet');

  const bookingId = randomUUID();
  saveBooking({ id: bookingId, coachId, status: 'pending' });

  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: coach.price,
            product_data: { name: `1 hour with ${coach.name}` },
          },
        },
      ],
      payment_intent_data: { application_fee_amount: PLATFORM_FEE },
      metadata: { bookingId },
      success_url: `${process.env.APP_URL}/?booked=1`,
      cancel_url: process.env.APP_URL,
    },
    // This one option makes it a DIRECT charge:
    // the payment is created inside the coach's account.
    { stripeAccount: coach.accountId, idempotencyKey: `booking_${bookingId}` }
  );

  redirect(session.url!);
}
