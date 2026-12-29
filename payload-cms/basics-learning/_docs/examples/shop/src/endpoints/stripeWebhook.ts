import type { Endpoint } from 'payload'
import type Stripe from 'stripe'

import { requireEnv } from '../lib/env'
import { fulfilOrder } from '../lib/fulfilOrder'
import { getStripe } from '../lib/stripe'

export const stripeWebhook: Endpoint = {
  path: '/stripe/webhook',
  method: 'post',
  handler: async (req) => {
    let event: Stripe.Event
    try {
      // The signature covers the exact bytes Stripe sent. Never parse the JSON first.
      event = getStripe().webhooks.constructEvent(
        await req.text!(),
        req.headers.get('stripe-signature') ?? '',
        requireEnv('STRIPE_WEBHOOK_SECRET'),
      )
    } catch (error) {
      req.payload.logger.warn({ err: error, msg: 'Rejected Stripe webhook' })
      return new Response('Invalid signature', { status: 400 })
    }

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object
        const orderId = session.metadata?.orderId
        // Bank payments can complete checkout first and pay later, so check the status.
        if (orderId && session.payment_status === 'paid') {
          await fulfilOrder(req, {
            orderId: Number(orderId),
            amount: session.amount_total,
            currency: session.currency,
          })
        }
        break
      }
      case 'checkout.session.expired':
      case 'checkout.session.async_payment_failed': {
        const orderId = event.data.object.metadata?.orderId
        if (orderId) {
          // Only a pending order can be cancelled. A paid one is left alone.
          await req.payload.db.updateOne({
            collection: 'orders',
            where: {
              and: [{ id: { equals: Number(orderId) } }, { status: { equals: 'pending' } }],
            },
            data: { status: 'cancelled' },
            options: { atomic: true },
            req,
          })
        }
        break
      }
    }
    // An error thrown above becomes a 5xx response, and Stripe sends the event again.
    return Response.json({ received: true })
  },
}
