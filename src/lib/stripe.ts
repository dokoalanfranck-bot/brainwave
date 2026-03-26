import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-03-25.dahlia",
      typescript: true,
    });
  }
  return _stripe;
}

// Keep backwards compat
export const stripe = {
  get instance() {
    return getStripe();
  },
};

export const PLANS = {
  free: {
    name: "Free",
    price: 0,
    conversations: 50,
    agents: 1,
    pages: 10,
    stripePriceId: null,
  },
  starter: {
    name: "Starter",
    price: 49,
    conversations: 500,
    agents: 1,
    pages: 50,
    stripePriceId: process.env.STRIPE_STARTER_PRICE_ID,
  },
  growth: {
    name: "Growth",
    price: 149,
    conversations: 2000,
    agents: 3,
    pages: 500,
    stripePriceId: process.env.STRIPE_GROWTH_PRICE_ID,
  },
  business: {
    name: "Business",
    price: 399,
    conversations: 10000,
    agents: 999,
    pages: 99999,
    stripePriceId: process.env.STRIPE_BUSINESS_PRICE_ID,
  },
} as const;

export type PlanKey = keyof typeof PLANS;
