'use client';

import { useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { DonateForm } from './donate-form';

// Outside the component, so Stripe.js loads only once.
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function DonatePage() {
  const [clientSecret, setClientSecret] = useState('');
  const [error, setError] = useState('');

  async function choose(size: 'small' | 'big') {
    const res = await fetch('/api/donate', {
      method: 'POST',
      body: JSON.stringify({ size }),
    });
    if (!res.ok) return setError('Something went wrong. Please try again.');
    setClientSecret((await res.json()).clientSecret);
  }

  return (
    <main>
      <h1>Donate</h1>
      {!clientSecret ? (
        <p>
          <button onClick={() => choose('small')}>$5</button>{' '}
          <button onClick={() => choose('big')}>$20</button>
        </p>
      ) : (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <DonateForm />
        </Elements>
      )}
      <p className="error" role="alert">{error}</p>
    </main>
  );
}
