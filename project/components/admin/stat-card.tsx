"use client";

import { motion } from "framer-motion";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Stat card — displays a metric with label, icon, and optional trend.
export function StatCard({
  label,
  value,
  icon,
  trend,
  delay = 0,
  accent = "primary",
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: string; positive: boolean };
  delay?: number;
  accent?: "primary" | "secondary" | "success" | "warning";
}) {
  const accentClasses = {
    primary: "text-primary",
    secondary: "text-secondary",
    success: "text-green-600 dark:text-green-400",
    warning: "text-amber-600 dark:text-amber-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-lg border border-border bg-card p-5 shadow-premium"
    >
      <div className="flex items-center justify-between">
        <div className={cn("mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-muted/40", accentClasses[accent])}>
          {icon}
        </div>
        {trend && (
          <span
            className={cn(
              "font-mono text-xs",
              trend.positive ? "text-green-600 dark:text-green-400" : "text-destructive"
            )}
          >
            {trend.positive ? "↑" : "↓"} {trend.value}
          </span>
        )}
      </div>
      <p className="font-display text-2xl font-bold text-primary">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </motion.div>
  );
}
