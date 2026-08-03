// Stripe service — creates checkout sessions, handles payment intents, refunds.
// Uses Stripe secret key from environment. Falls back gracefully if not configured.

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY ?? "";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (!secretKey) return null;
  if (!stripeInstance) {
    stripeInstance = new Stripe(secretKey, {
      apiVersion: "2024-06-20" as Stripe.LatestApiVersion,
    });
  }
  return stripeInstance;
}

export function isStripeConfigured(): boolean {
  return !!secretKey;
}

export async function createCheckoutSession(params: {
  orderId: string;
  amount: number;
  customerEmail?: string;
  customerName?: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe is not configured");

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `Streecha Order #${params.orderId.slice(0, 8)}`,
            description: `Order for ${params.customerName ?? "Guest"}`,
          },
          unit_amount: Math.round(params.amount * 100),
        },
        quantity: 1,
      },
    ],
    customer_email: params.customerEmail,
    metadata: {
      orderId: params.orderId,
    },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
  });

  return session;
}

export async function createRefund(paymentIntentId: string, amount?: number) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe is not configured");

  const refund = await stripe.refunds.create({
    payment_intent: paymentIntentId,
    amount: amount ? Math.round(amount * 100) : undefined,
  });

  return refund;
}

export async function retrievePaymentIntent(paymentIntentId: string) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe is not configured");
  return stripe.paymentIntents.retrieve(paymentIntentId);
}
