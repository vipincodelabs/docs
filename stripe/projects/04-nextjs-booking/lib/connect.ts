import 'server-only';
import { saveCoach, type Coach } from './db';
import { stripe } from './stripe';

export async function createCoachAccount(id: string, name: string, email: string) {
  const account = await stripe.v2.core.accounts.create(
    {
      display_name: name,
      contact_email: email,
      identity: { country: process.env.COACH_COUNTRY },
      // The coach gets the full Stripe dashboard. It is their own business.
      dashboard: 'full',
      // Stripe takes its fees from the coach, and Stripe covers losses.
      defaults: {
        responsibilities: { fees_collector: 'stripe', losses_collector: 'stripe' },
      },
      // "merchant" = this account can TAKE card payments itself.
      configuration: {
        merchant: { capabilities: { card_payments: { requested: true } } },
      },
    },
    { idempotencyKey: `coach_${id}` }
  );
  return account.id;
}

export async function createOnboardingUrl(coach: Coach) {
  const link = await stripe.v2.core.accountLinks.create({
    account: coach.accountId,
    use_case: {
      type: 'account_onboarding',
      account_onboarding: {
        refresh_url: `${process.env.APP_URL}/coach/onboard?id=${coach.id}`,
        return_url: `${process.env.APP_URL}/coach/return?id=${coach.id}`,
      },
    },
  });
  return link.url;
}

export async function refreshCoach(coach: Coach) {
  const account = await stripe.v2.core.accounts.retrieve(coach.accountId, {
    include: ['configuration.merchant'],
  });
  const cards = account.configuration?.merchant?.capabilities?.card_payments;
  saveCoach({ ...coach, ready: cards?.status === 'active' });
}
