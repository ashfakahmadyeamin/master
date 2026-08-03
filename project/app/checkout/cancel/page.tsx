"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { XCircle, Home, UtensilsCrossed } from "lucide-react";

function CancelContent() {
  const params = useSearchParams();
  const orderId = params.get("order");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10"
        >
          <XCircle className="h-8 w-8 text-destructive" />
        </motion.div>

        <h1 className="font-display text-2xl font-bold text-primary">Payment Cancelled</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your payment was not completed. No charges were made.
        </p>
        {orderId && (
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Order #{orderId.slice(0, 8)}
          </p>
        )}

        <div className="mt-6 flex flex-col items-center gap-3">
          <Link
            href="/menu"
            className="btn-base group bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-6 text-sm rounded-lg"
          >
            <UtensilsCrossed className="h-4 w-4" />
            Back to Menu
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-secondary"
          >
            <Home className="h-4 w-4" /> Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function CheckoutCancelPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>}>
      <CancelContent />
    </Suspense>
  );
}
