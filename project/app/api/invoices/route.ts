// Invoices API — GET returns invoices for a user or order.
// GET /api/invoices?userId=xxx
// GET /api/invoices?orderId=xxx

import { NextRequest } from "next/server";
import { getInvoicesForOrder, getInvoicesForUser } from "@/lib/api/services/invoice-service";
import { requireRole } from "@/lib/api/middleware";
import { ok, validationError, serverError } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const orderId = searchParams.get("orderId");

    if (!userId && !orderId) return validationError("userId or orderId is required");

    if (userId) {
      const { error } = await requireRole("admin", "staff");
      if (error) return error;
      const invoices = await getInvoicesForUser(userId);
      return ok(invoices);
    }

    if (orderId) {
      const invoices = await getInvoicesForOrder(orderId);
      return ok(invoices);
    }

    return ok([]);
  } catch {
    return serverError();
  }
}
