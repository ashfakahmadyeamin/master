// Stripe webhook handler — receives events from Stripe.
// POST /api/webhooks/stripe

import { NextRequest } from "next/server";
import Stripe from "stripe";
import { getStripe, isStripeConfigured } from "@/lib/api/services/stripe-service";
import { createInvoiceForOrder } from "@/lib/api/services/invoice-service";
import { prisma } from "@/lib/prisma";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

export async function POST(request: NextRequest) {
  if (!isStripeConfigured()) {
    return Response.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const stripe = getStripe()!;
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  let event: Stripe.Event;
  try {
    event = webhookSecret
      ? stripe.webhooks.constructEvent(body, signature, webhookSecret)
      : JSON.parse(body);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return Response.json({ error: { message } }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId;
        if (orderId) {
          // Update order status
          await prisma.order.update({
            where: { id: orderId },
            data: { status: "confirmed" },
          });

          // Update payment intent
          await prisma.$executeRaw`
            UPDATE payment_intents
            SET status = 'succeeded', "stripePaymentIntentId" = ${session.payment_intent ?? null}
            WHERE "orderId" = ${orderId}
          `;

          // Generate invoice
          await createInvoiceForOrder(orderId);
        }
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const orderId = charge.metadata?.orderId;
        if (orderId) {
          await prisma.order.update({
            where: { id: orderId },
            data: { status: "cancelled" },
          });
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const intent = event.data.object as Stripe.PaymentIntent;
        const orderId = intent.metadata?.orderId;
        if (orderId) {
          await prisma.$executeRaw`
            UPDATE payment_intents SET status = 'failed' WHERE "orderId" = ${orderId}
          `;
        }
        break;
      }
    }

    return Response.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook handler failed";
    return Response.json({ error: { message } }, { status: 500 });
  }
}
