// Checkout API — creates a Stripe Checkout session for an order.
// POST /api/checkout { orderId } -> { url }

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCheckoutSession, isStripeConfigured } from "@/lib/api/services/stripe-service";
import { ok, validationError, notFound, serverError } from "@/lib/api/responses";

export async function POST(request: NextRequest) {
  try {
    if (!isStripeConfigured()) {
      return Response.json(
        { error: { message: "Stripe is not configured. Add STRIPE_SECRET_KEY to your environment.", code: "STRIPE_NOT_CONFIGURED" } },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { orderId } = body;

    if (!orderId) return validationError("Order ID is required");

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) return notFound("Order not found");

    const origin = new URL(request.url).origin;
    const session = await createCheckoutSession({
      orderId: order.id,
      amount: Number(order.totalAmount),
      customerEmail: order.guestEmail ?? undefined,
      customerName: order.guestName ?? undefined,
      successUrl: `${origin}/checkout/success?order=${order.id}`,
      cancelUrl: `${origin}/checkout/cancel?order=${order.id}`,
    });

    // Save payment intent record
    await prisma.$executeRaw`
      INSERT INTO payment_intents (id, "orderId", "stripePaymentIntentId", amount, status)
      VALUES (${`pi_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`}, ${order.id}, ${session.payment_intent ?? null}, ${Number(order.totalAmount)}, 'pending')
      ON CONFLICT DO NOTHING
    `;

    return ok({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return Response.json(
      { error: { message, code: "CHECKOUT_ERROR" } },
      { status: 500 }
    );
  }
}
