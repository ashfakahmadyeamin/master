"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, DollarSign, Users, Star, FileText, UtensilsCrossed, Clock } from "lucide-react";
import { StatCard } from "@/components/admin/stat-card";
import { DataTable } from "@/components/admin/data-table";
import { ThemeToggle } from "@/components/interaction/theme-toggle";
import { AnalyticsWidget } from "@/components/admin/analytics-widget";

type Stats = {
  orders: { total: number; pending: number; revenue: number };
  users: { total: number };
  menu: { total: number };
  reviews: { total: number; pending: number };
  blog: { published: number; pending: number };
};

type RecentOrder = {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  guestName: string | null;
  items: { id: string; quantity: number }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          fetch("/api/stats"),
          fetch("/api/stats?detail=recent-orders"),
        ]);
        const statsData = await statsRes.json();
        const ordersData = await ordersRes.json();
        if (statsData.data) setStats(statsData.data);
        if (ordersData.data) setRecentOrders(ordersData.data);
      } catch {
        // Handle silently — dashboard shows empty state
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Welcome back to Streecha Admin</p>
        </div>
        <ThemeToggle />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={stats?.orders.total ?? 0}
          icon={<ShoppingCart className="h-5 w-5" />}
          delay={0}
        />
        <StatCard
          label="Revenue"
          value={`$${Number(stats?.orders.revenue ?? 0).toFixed(2)}`}
          icon={<DollarSign className="h-5 w-5" />}
          delay={0.1}
          accent="success"
        />
        <StatCard
          label="Total Users"
          value={stats?.users.total ?? 0}
          icon={<Users className="h-5 w-5" />}
          delay={0.2}
          accent="secondary"
        />
        <StatCard
          label="Pending Reviews"
          value={stats?.reviews.pending ?? 0}
          icon={<Star className="h-5 w-5" />}
          delay={0.3}
          accent="warning"
        />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Menu Items"
          value={stats?.menu.total ?? 0}
          icon={<UtensilsCrossed className="h-5 w-5" />}
          delay={0.4}
        />
        <StatCard
          label="Published Posts"
          value={stats?.blog.published ?? 0}
          icon={<FileText className="h-5 w-5" />}
          delay={0.5}
          accent="secondary"
        />
        <StatCard
          label="Pending Orders"
          value={stats?.orders.pending ?? 0}
          icon={<Clock className="h-5 w-5" />}
          delay={0.6}
          accent="warning"
        />
      </div>

      {/* Analytics Overview */}
      <AnalyticsWidget />

      {/* Recent orders table */}
      <div>
        <h2 className="mb-4 font-display text-lg font-semibold text-primary">Recent Orders</h2>
        <DataTable
          columns={[
            { key: "id", label: "Order ID" },
            { key: "customer", label: "Customer" },
            { key: "items", label: "Items" },
            { key: "total", label: "Total" },
            { key: "status", label: "Status" },
            { key: "date", label: "Date" },
          ]}
          rows={recentOrders.map((order) => ({
            id: <span className="font-mono text-xs text-muted-foreground">{order.id.slice(0, 8)}</span>,
            customer: <span className="text-foreground">{order.guestName ?? "—"}</span>,
            items: <span>{order.items.length} item(s)</span>,
            total: <span className="font-mono text-secondary">${Number(order.totalAmount).toFixed(2)}</span>,
            status: (
              <span
                className={
                  "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium " +
                  (order.status === "completed"
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : order.status === "cancelled"
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400")
                }
              >
                {order.status}
              </span>
            ),
            date: (
              <span className="text-xs text-muted-foreground">
                {new Date(order.createdAt).toLocaleDateString()}
              </span>
            ),
          }))}
          emptyMessage="No orders yet"
        />
      </div>
    </div>
  );
}
