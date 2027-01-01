import Link from 'next/link';
import { startSubscription } from './actions';

export default function PricingPage() {
  return (
    <main>
      <h1>Notes Pro</h1>
      <div className="card">
        <h2>Pro plan: $10 / month</h2>
        <p>Unlimited notes.</p>
        <form action={startSubscription}>
          <button>Subscribe</button>
        </form>
      </div>
      <p>
        <Link href="/account">My account</Link> | <Link href="/donate">Donate</Link>
      </p>
    </main>
  );
}
