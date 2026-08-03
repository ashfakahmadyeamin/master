// Stats service — aggregates data for the admin dashboard analytics widgets.

import { prisma } from "@/lib/prisma";

export async function getDashboardStats() {
  const [
    totalOrders,
    pendingOrders,
    totalRevenue,
    totalUsers,
    totalMenuItems,
    pendingReviews,
    totalReviews,
    publishedPosts,
    pendingPosts,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "pending" } }),
    prisma.order.aggregate({ _sum: { totalAmount: true } }),
    prisma.user.count(),
    prisma.menuItem.count(),
    prisma.review.count({ where: { approved: false } }),
    prisma.review.count(),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.blogPost.count({ where: { published: false } }),
  ]);

  return {
    orders: {
      total: totalOrders,
      pending: pendingOrders,
      revenue: totalRevenue._sum.totalAmount ?? 0,
    },
    users: {
      total: totalUsers,
    },
    menu: {
      total: totalMenuItems,
    },
    reviews: {
      total: totalReviews,
      pending: pendingReviews,
    },
    blog: {
      published: publishedPosts,
      pending: pendingPosts,
    },
  };
}

export async function getRecentOrders(limit = 5) {
  return prisma.order.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
}

export async function getOrdersByStatus() {
  const statuses = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"];
  const counts = await Promise.all(
    statuses.map(async (status) => ({
      status,
      count: await prisma.order.count({ where: { status } }),
    }))
  );
  return counts;
}

export async function getRevenueLast7Days() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: sevenDaysAgo },
      status: { not: "cancelled" },
    },
    select: { totalAmount: true, createdAt: true },
  });

  // Group by day
  const byDay: Record<string, number> = {};
  for (const order of orders) {
    const day = order.createdAt.toISOString().split("T")[0];
    byDay[day] = (byDay[day] ?? 0) + Number(order.totalAmount);
  }

  return Object.entries(byDay)
    .map(([date, revenue]) => ({ date, revenue }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
