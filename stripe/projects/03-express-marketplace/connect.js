// Everything about sellers (connected accounts) is in this file.
import Stripe from 'stripe';
import { all, put } from './db.js';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const { APP_URL, SELLER_COUNTRY } = process.env;

// STEP 1: make a Stripe account for the seller.
export async function createSellerAccount(seller) {
  const account = await stripe.v2.core.accounts.create(
    {
      display_name: seller.shopName,
      contact_email: seller.email,
      identity: { country: SELLER_COUNTRY },
      // The seller gets the small "Express" dashboard to see payouts.
      dashboard: 'express',
      // Our platform pays the Stripe fees and covers negative balances.
      defaults: {
        responsibilities: {
          fees_collector: 'application',
          losses_collector: 'application',
        },
      },
      // "recipient" = this account can RECEIVE money from our platform.
      configuration: {
        recipient: {
          capabilities: { stripe_balance: { stripe_transfers: { requested: true } } },
        },
      },
    },
    { idempotencyKey: `seller_${seller.id}` }
  );
  return account.id; // acct_...
}

// STEP 2: make a link to Stripe's form (name, bank account, ID check).
// The link works once and expires soon, so make a new one each time.
export async function createOnboardingUrl(seller) {
  const link = await stripe.v2.core.accountLinks.create({
    account: seller.accountId,
    use_case: {
      type: 'account_onboarding',
      account_onboarding: {
        // Stripe sends the seller here if the link is old or already used.
        refresh_url: `${APP_URL}/sellers/${seller.id}/onboard`,
        // Stripe sends the seller here when they leave the form.
        return_url: `${APP_URL}/sellers/${seller.id}/return`,
      },
    },
  });
  return link.url;
}

// STEP 3: ask Stripe if the seller can receive money now.
export async function refreshSellerStatus(accountId) {
  const seller = all('sellers').find((s) => s.accountId === accountId);
  if (!seller) return;

  const account = await stripe.v2.core.accounts.retrieve(accountId, {
    include: ['configuration.recipient'],
  });
  const transfers =
    account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers;

  put('sellers', { id: seller.id, ready: transfers?.status === 'active' });
}
