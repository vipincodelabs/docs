import Stripe from 'stripe'

import { requireEnv } from './env'

let client: Stripe | undefined

// Created on first use, so the app still starts when Stripe is not set up yet.
export const getStripe = () => (client ??= new Stripe(requireEnv('STRIPE_SECRET_KEY')))
