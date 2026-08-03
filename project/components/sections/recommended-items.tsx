"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UtensilsCrossed, ArrowRight } from "lucide-react";
import Link from "next/link";

type MenuItem = {
  id: string;
  name: string;
  nameUk: string | null;
  price: string;
  category: string;
};

export function RecommendedItems() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const sessionId = `sess_${sessionStorage.getItem("sessionId") ?? ""}`;
        const res = await fetch(`/api/recommendations?sessionId=${encodeURIComponent(sessionId)}`);
        const data = await res.json();
        setItems(data.data ?? []);
      } catch {
        // Silent
      } finally {
        setLoading(false);
      }
    }
    fetchRecommendations();
  }, []);

  if (loading || items.length === 0) return null;

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        <UtensilsCrossed className="h-4 w-4 text-secondary" />
        <h3 className="font-display text-lg font-semibold text-primary">Recommended for You</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="group rounded-lg border border-border/40 bg-card p-4 shadow-premium transition-all hover:border-secondary/40 hover:shadow-premium-lg"
          >
            <h4 className="font-display text-sm font-semibold text-primary">{item.name}</h4>
            {item.nameUk && <p className="font-mono text-xs text-muted-foreground">{item.nameUk}</p>}
            <p className="mt-2 text-sm text-secondary">{item.price}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-4">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1 text-xs font-medium text-secondary hover:underline"
        >
          View Full Menu <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
