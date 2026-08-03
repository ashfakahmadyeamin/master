"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle, Download, Home } from "lucide-react";

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("order");
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    async function fetchInvoice() {
      try {
        // Wait a moment for webhook to process
        await new Promise((r) => setTimeout(r, 2000));
        const res = await fetch(`/api/invoices?orderId=${orderId}`);
        const data = await res.json();
        if (data.data && data.data.length > 0) {
          setInvoiceUrl(data.data[0].pdfUrl);
        }
      } catch {
        // Invoice may not be ready yet
      } finally {
        setLoading(false);
      }
    }
    fetchInvoice();
  }, [orderId]);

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
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20"
        >
          <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
        </motion.div>

        <h1 className="font-display text-2xl font-bold text-primary">Order Confirmed!</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Thank you for your order. We&apos;ve started preparing your food with love.
        </p>
        {orderId && (
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Order #{orderId.slice(0, 8)}
          </p>
        )}

        {loading && (
          <p className="mt-4 text-xs text-muted-foreground">Preparing your invoice...</p>
        )}

        {invoiceUrl && (
          <a
            href={invoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-base group mt-6 border border-secondary/60 text-secondary hover:border-secondary hover:bg-secondary/10 h-11 px-6 text-sm rounded-lg"
          >
            <Download className="h-4 w-4" />
            Download Invoice
          </a>
        )}

        <div className="mt-4">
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

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>}>
      <SuccessContent />
    </Suspense>
  );
}
