"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Home, AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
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
              className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10"
            >
              <AlertTriangle className="h-10 w-10 text-destructive" />
            </motion.div>

            <h1 className="font-display text-display-lg font-bold text-primary">500</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Something went wrong in the kitchen.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Our team has been notified. Please try again.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="btn-base group mt-8 bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-glow-sm h-12 px-8 text-sm rounded-lg"
            >
              Try Again
            </button>

            <div className="mt-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-secondary hover:underline"
              >
                <Home className="h-4 w-4" /> Back to Home
              </Link>
            </div>
          </motion.div>
        </div>
      </body>
    </html>
  );
}
