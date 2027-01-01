import { stripe } from '@/lib/stripe';

// The browser sends a choice. The server decides the real amount.
const amounts = new Map([['small', 500], ['big', 2000]]);

export async function POST(request: Request) {
  const { size } = await request.json();
  const amount = amounts.get(size);
  if (!amount) return Response.json({ error: 'Unknown size' }, { status: 400 });

  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'usd',
    automatic_payment_methods: { enabled: true },
    metadata: { type: 'donation' },
  });

  // The client secret lets the browser finish THIS payment only.
  return Response.json({ clientSecret: paymentIntent.client_secret });
}
