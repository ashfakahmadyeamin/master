// Refund API — admin only. Creates a Stripe refund for an order.
// POST /api/refunds { orderId, amount? }

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRefund, isStripeConfigured } from "@/lib/api/services/stripe-service";
import { requireRole } from "@/lib/api/middleware";
import { ok, validationError, notFound, serverError } from "@/lib/api/responses";

export async function POST(request: NextRequest) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;

    if (!isStripeConfigured()) {
      return Response.json(
        { error: { message: "Stripe is not configured", code: "STRIPE_NOT_CONFIGURED" } },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { orderId, amount } = body;

    if (!orderId) return validationError("Order ID is required");

    // Get the payment intent for this order
    const result = await prisma.$queryRaw`
      SELECT "stripePaymentIntentId" FROM payment_intents WHERE "orderId" = ${orderId} LIMIT 1
    ` as { stripePaymentIntentId: string | null }[];

    const paymentIntentId = result[0]?.stripePaymentIntentId;
    if (!paymentIntentId) return notFound("No payment intent found for this order");

    const refund = await createRefund(paymentIntentId, amount ? Number(amount) : undefined);

    // Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: { status: "cancelled" },
    });

    return ok({
      id: refund.id,
      amount: refund.amount / 100,
      status: refund.status,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Refund failed";
    return Response.json(
      { error: { message, code: "REFUND_ERROR" } },
      { status: 500 }
    );
  }
}
