'use client';

import { useState, type FormEvent } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';

export function DonateForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return; // Stripe.js is still loading

    setBusy(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.origin },
      redirect: 'if_required', // cards stay on this page
    });
    setBusy(false);

    if (error) setMessage(error.message ?? 'Payment failed');
    else if (paymentIntent?.status === 'succeeded') setMessage('Thank you!');
    else setMessage('Your payment is processing.');
  }

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <p><button disabled={!stripe || busy}>{busy ? 'Paying...' : 'Donate'}</button></p>
      <p role="alert">{message}</p>
    </form>
  );
}
