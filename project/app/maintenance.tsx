"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Wrench, Home, Clock } from "lucide-react";
import { SITE } from "@/lib/constants/site";

export default function MaintenancePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
          className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-secondary/10"
        >
          <Wrench className="h-10 w-10 text-secondary" />
        </motion.div>

        <h1 className="font-display text-display-md font-bold text-primary">
          We&apos;ll be right back
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {SITE.name} is undergoing maintenance to serve you better.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Please check back soon — we&apos;re cooking up something good!
        </p>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4 text-secondary" />
          <span>Expected: Open Friday–Sunday</span>
        </div>

        <Link
          href="/"
          className="btn-base group mt-8 border border-secondary/60 text-secondary hover:border-secondary hover:bg-secondary/10 h-12 px-8 text-sm rounded-lg"
        >
          <Home className="h-4 w-4" />
          Try Again
        </Link>
      </motion.div>
    </div>
  );
}
