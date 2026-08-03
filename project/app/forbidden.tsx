"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldX, Home } from "lucide-react";

export default function Forbidden() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/20"
        >
          <ShieldX className="h-10 w-10 text-amber-600 dark:text-amber-400" />
        </motion.div>

        <h1 className="font-display text-display-lg font-bold text-primary">403</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          You do not have permission to access this page.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          If you believe this is an error, please contact us.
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
