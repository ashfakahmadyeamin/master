"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Users, Eye, ShoppingCart } from "lucide-react";

type AnalyticsData = {
  pageViews: number;
  uniqueVisitors: number;
  conversions: number;
  conversionRate: string;
};

export function AnalyticsWidget() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/stats?detail=analytics");
        const json = await res.json();
        if (json.data) setData(json.data);
      } catch {
        // Silent — show empty state
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg border border-border/40 bg-card" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const cards = [
    { label: "Page Views", value: data.pageViews, icon: Eye, accent: "default" as const },
    { label: "Unique Visitors", value: data.uniqueVisitors, icon: Users, accent: "secondary" as const },
    { label: "Conversions", value: data.conversions, icon: ShoppingCart, accent: "success" as const },
    { label: "Conversion Rate", value: data.conversionRate, icon: TrendingUp, accent: "warning" as const },
  ];

  return (
    <div>
      <h2 className="mb-4 font-display text-lg font-semibold text-primary">Analytics Overview</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-lg border border-border/40 bg-card p-4 shadow-premium"
            >
              <div className="mb-2 flex items-center justify-between">
                <Icon className={
                  "h-4 w-4 " +
                  (card.accent === "secondary" ? "text-secondary" :
                   card.accent === "success" ? "text-green-600 dark:text-green-400" :
                   card.accent === "warning" ? "text-amber-600 dark:text-amber-400" :
                   "text-muted-foreground")
                } />
              </div>
              <p className="font-display text-xl font-bold text-primary">{card.value}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{card.label}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
