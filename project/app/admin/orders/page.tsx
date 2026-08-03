"use client";

import { useEffect, useState, useCallback } from "react";
import { DataTable } from "@/components/admin/data-table";

type Order = {
  id: string;
  status: string;
  totalAmount: number;
  orderType: string;
  guestName: string | null;
  guestEmail: string | null;
  notes: string | null;
  createdAt: string;
  items: { id: string; quantity: number; unitPrice: string; notes: string | null }[];
};

const STATUSES = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const fetchOrders = useCallback(async () => {
    try {
      const url = filter === "all" ? "/api/orders" : `/api/orders?status=${filter}`;
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data.data ?? []);
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/orders?id=${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchOrders();
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">{orders.length} orders</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none"
        >
          <option value="all">All Orders</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "Order ID" },
          { key: "customer", label: "Customer" },
          { key: "items", label: "Items" },
          { key: "total", label: "Total" },
          { key: "type", label: "Type" },
          { key: "status", label: "Status" },
          { key: "date", label: "Date" },
          { key: "actions", label: "Update" },
        ]}
        rows={orders.map((order) => ({
          id: <span className="font-mono text-xs text-muted-foreground">{order.id.slice(0, 8)}</span>,
          customer: (
            <div>
              <span className="text-foreground">{order.guestName ?? "—"}</span>
              {order.guestEmail && <p className="text-xs text-muted-foreground">{order.guestEmail}</p>}
            </div>
          ),
          items: <span className="text-sm">{order.items.length} item(s)</span>,
          total: <span className="font-mono text-secondary">${Number(order.totalAmount).toFixed(2)}</span>,
          type: <span className="text-sm text-muted-foreground">{order.orderType}</span>,
          status: (
            <span className={"inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium " +
              (order.status === "completed" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : order.status === "cancelled" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400")}>
              {order.status}
            </span>
          ),
          date: <span className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</span>,
          actions: (
            <select
              value={order.status}
              onChange={(e) => updateStatus(order.id, e.target.value)}
              className="h-8 rounded-md border border-border bg-background px-2 text-xs focus:border-secondary focus:outline-none"
            >
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          ),
        }))}
        emptyMessage="No orders found"
      />
    </div>
  );
}
