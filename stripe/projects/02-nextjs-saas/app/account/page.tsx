import Link from 'next/link';
import { getCurrentUser, isPro } from '@/lib/db';
import { openPortal } from '../actions';

// Read fresh data on every visit. Do not cache this page.
export const dynamic = 'force-dynamic';

const day = (seconds: number) => new Date(seconds * 1000).toDateString();

export default function AccountPage() {
  const user = getCurrentUser();

  return (
    <main>
      <h1>My account</h1>
      <p>{user.email}</p>

      {isPro(user) ? (
        <p>You are on the <b>Pro</b> plan.</p>
      ) : (
        <p>You are on the free plan. Just paid? Refresh in a few seconds.</p>
      )}

      {user.status === 'past_due' && (
        <p className="error">Your last payment failed. Please update your card.</p>
      )}
      {isPro(user) && user.endsAt && <p>Your plan ends on {day(user.endsAt)}.</p>}
      {isPro(user) && !user.endsAt && user.periodEnd && (
        <p>Next payment: {day(user.periodEnd)}.</p>
      )}

      {user.stripeCustomerId && (
        <form action={openPortal}>
          <button>Manage billing</button>
        </form>
      )}
      <p><Link href="/">Back</Link></p>
    </main>
  );
}
