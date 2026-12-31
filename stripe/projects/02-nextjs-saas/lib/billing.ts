import 'server-only';
import { findUserByCustomer, updateUser, type User } from './db';
import { stripe } from './stripe';

// One user in our app = one customer in Stripe.
export async function getOrCreateCustomer(user: User) {
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const customer = await stripe.customers.create(
    { email: user.email, metadata: { userId: user.id } },
    { idempotencyKey: `customer_${user.id}` }
  );
  updateUser(user.id, { stripeCustomerId: customer.id });
  return customer.id;
}

// Copy the newest subscription data from Stripe to our database.
// Events can arrive in the wrong order. That is fine, because we
// always ask Stripe for the current state. It is also safe to run twice.
export async function syncSubscription(customerId: string) {
  const user = findUserByCustomer(customerId);
  if (!user) return;

  const { data } = await stripe.subscriptions.list({
    customer: customerId,
    status: 'all',
    limit: 1, // the newest one
  });
  const subscription = data[0];
  if (!subscription) return;

  const periodEnd = subscription.items.data[0]?.current_period_end;

  updateUser(user.id, {
    status: subscription.status,
    periodEnd,
    endsAt: subscription.cancel_at ?? (subscription.cancel_at_period_end ? periodEnd : null),
  });
}
