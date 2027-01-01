import 'server-only'; // the build fails if browser code imports this file
import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
