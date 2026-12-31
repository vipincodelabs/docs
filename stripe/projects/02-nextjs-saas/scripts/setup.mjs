// Run once: npm run setup
// It creates the "Pro" product and its monthly price in your Stripe account.
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const existing = await stripe.prices.list({ lookup_keys: ['pro_monthly'] });

if (existing.data.length > 0) {
  console.log('Already done:', existing.data[0].id);
} else {
  const price = await stripe.prices.create({
    lookup_key: 'pro_monthly', // a name we choose, so we do not copy price ids
    currency: 'usd',
    unit_amount: 1000, // $10.00
    recurring: { interval: 'month' },
    product_data: { name: 'Pro plan' },
  });
  console.log('Created:', price.id);
}
