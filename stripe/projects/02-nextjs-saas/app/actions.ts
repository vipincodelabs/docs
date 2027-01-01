'use server';

import { redirect } from 'next/navigation';
import { getOrCreateCustomer } from '@/lib/billing';
import { getCurrentUser, isPro } from '@/lib/db';
import { stripe } from '@/lib/stripe';

const APP_URL = process.env.APP_URL;

export async function startSubscription() {
  const user = getCurrentUser();
  if (isPro(user)) redirect('/account'); // do not let users pay twice

  const customer = await getOrCreateCustomer(user);
  const prices = await stripe.prices.list({ lookup_keys: ['pro_monthly'] });
  if (!prices.data[0]) throw new Error('No price found. Run: npm run setup');

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer,
    line_items: [{ price: prices.data[0].id, quantity: 1 }],
    success_url: `${APP_URL}/account`,
    cancel_url: APP_URL,
  });

  redirect(session.url!);
}

// The customer portal is a page made by Stripe. There the user can
// change the card, see invoices, or cancel. We do not build any of it.
export async function openPortal() {
  const user = getCurrentUser();
  if (!user.stripeCustomerId) redirect('/');

  const portal = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${APP_URL}/account`,
  });

  redirect(portal.url);
}
