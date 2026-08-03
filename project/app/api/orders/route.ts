// Orders API — public POST (create order), authenticated GET (own orders),
// staff PATCH (update status).
// GET /api/orders?status=pending (auth: own orders or staff all)
// POST /api/orders (public — guest or user)
// PATCH /api/orders?id=xxx (staff/admin — update status)

import { NextRequest } from "next/server";
import { getOrders, createOrder, updateOrderStatus, getOrderById } from "@/lib/api/services/order-service";
import { createOrderSchema, updateOrderStatusSchema } from "@/lib/api/validation";
import { requireAuth, requireRole, rateLimit, getClientIP } from "@/lib/api/middleware";
import { ok, created, validationError, notFound, serverError } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const id = searchParams.get("id");

    // If id is provided, get single order
    if (id) {
      const order = await getOrderById(id);
      if (!order) return notFound("Order not found");
      // Customers can only see their own orders
      const userRole = (user as { role?: string }).role ?? "customer";
      if (userRole === "customer" && order.userId !== (user as { id?: string }).id) {
        return notFound("Order not found");
      }
      return ok(order);
    }

    // List orders — staff see all, customers see only their own
    const userRole = (user as { role?: string }).role ?? "customer";
    const userId = (user as { id?: string }).id;
    const filters = userRole === "customer" ? { userId, status } : { status };
    const orders = await getOrders(filters);
    return ok(orders);
  } catch {
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit order creation — 10 per minute per IP
    const ip = getClientIP(request);
    const { allowed } = rateLimit(`order:${ip}`, 10, 60_000);
    if (!allowed) {
      return Response.json(
        { error: { message: "Too many requests. Please slow down.", code: "RATE_LIMIT" } },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    // Attach userId if authenticated
    const { user } = await requireAuth();
    const userId = (user as { id?: string })?.id;

    const order = await createOrder({
      ...parsed.data,
      userId,
    });
    return created(order);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create order";
    if (message.includes("not found") || message.includes("unavailable")) {
      return validationError(message);
    }
    return serverError();
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return validationError("Order ID is required");

    const body = await request.json();
    const parsed = updateOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const order = await updateOrderStatus(id, parsed.data.status);
    if (!order) return notFound("Order not found");
    return ok(order);
  } catch {
    return serverError();
  }
}
