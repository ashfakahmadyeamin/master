// Order service — handles order creation, status updates, and retrieval.
// Order creation validates that menu items exist and snapshots prices.

import { prisma } from "@/lib/prisma";
import type { Order, OrderItem } from "@prisma/client";

type OrderWithItems = Order & { items: OrderItem[] };

export async function getOrders(filters?: {
  userId?: string;
  status?: string;
}) {
  const where: Record<string, unknown> = {};
  if (filters?.userId) where.userId = filters.userId;
  if (filters?.status) where.status = filters.status;

  return prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  return prisma.order.findUnique({
    where: { id },
    include: { items: true, invoice: true },
  });
}

export async function createOrder(data: {
  items: { menuItemId: string; quantity: number; notes?: string }[];
  userId?: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  notes?: string;
  orderType?: string;
  tableNumber?: string;
}): Promise<OrderWithItems> {
  // Fetch all menu items to validate + snapshot prices
  const menuItemIds = data.items.map((i) => i.menuItemId);
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: menuItemIds } },
  });

  const itemMap = new Map(menuItems.map((m) => [m.id, m]));

  // Validate all items exist and are available
  for (const item of data.items) {
    const mi = itemMap.get(item.menuItemId);
    if (!mi || !mi.available) {
      throw new Error(`Menu item ${item.menuItemId} not found or unavailable`);
    }
  }

  // Calculate total from menu item prices (parse numeric from price string)
  let totalAmount = 0;
  const orderItemsData = data.items.map((item) => {
    const mi = itemMap.get(item.menuItemId)!;
    // Extract first numeric price from strings like "6/$10 · 12/$18" or "$6"
    const match = mi.price.match(/\$(\d+(?:\.\d+)?)/);
    const unitPrice = match ? parseFloat(match[1]) : 0;
    totalAmount += unitPrice * item.quantity;
    return {
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      unitPrice: mi.price,
      notes: item.notes,
    };
  });

  return prisma.order.create({
    data: {
      userId: data.userId,
      guestName: data.guestName,
      guestEmail: data.guestEmail,
      guestPhone: data.guestPhone,
      notes: data.notes,
      orderType: data.orderType ?? "pickup",
      tableNumber: data.tableNumber,
      totalAmount,
      items: {
        create: orderItemsData,
      },
    },
    include: { items: true },
  });
}

export async function updateOrderStatus(
  id: string,
  status: string
): Promise<Order | null> {
  try {
    return await prisma.order.update({
      where: { id },
      data: { status },
    });
  } catch {
    return null;
  }
}
