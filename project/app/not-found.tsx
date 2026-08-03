"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Home, UtensilsCrossed } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mb-8 flex justify-center"
        >
          <div className="relative">
            <UtensilsCrossed className="h-20 w-20 text-secondary/30" />
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: [0, -10, 10, -10, 0] }}
              transition={{ delay: 0.5, duration: 1, repeat: Infinity, repeatDelay: 3 }}
            >
              <UtensilsCrossed className="absolute inset-0 h-20 w-20 text-secondary" />
            </motion.div>
          </div>
        </motion.div>

        <h1 className="font-display text-display-lg font-bold text-primary">404</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          This page seems to have been eaten.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Let us help you find something delicious instead.
        </p>

        <Link
          href="/"
          className="btn-base group mt-8 bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-glow-sm h-12 px-8 text-sm rounded-lg"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
