"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";
import Link from "next/link";

const CONSENT_KEY = "streecha-cookie-consent";

type Consent = "accepted" | "rejected" | null;

export function CookieConsent() {
  const [consent, setConsent] = useState<Consent>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY) as Consent;
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
    setConsent(stored);
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setConsent("accepted");
    setVisible(false);
    window.dispatchEvent(new Event("cookie-consent-accepted"));
  };

  const handleReject = () => {
    localStorage.setItem(CONSENT_KEY, "rejected");
    setConsent("rejected");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 left-4 right-4 z-[999] mx-auto max-w-2xl"
        >
          <div className="flex items-start gap-4 rounded-lg border border-border bg-card p-5 shadow-premium-lg">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary/15">
              <Cookie className="h-5 w-5 text-secondary" />
            </div>
            <div className="flex-1">
              <h3 className="font-display text-sm font-semibold text-primary">
                We use cookies
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                We use essential cookies to make our site work, and analytics cookies to
                understand how you use it. You can control your preferences anytime. Read our{" "}
                <Link href="/legal/cookie-policy" className="text-secondary hover:underline">
                  Cookie Policy
                </Link>
                .
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleAccept}
                  className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-5 text-xs rounded-md"
                >
                  Accept all
                </button>
                <button
                  onClick={handleReject}
                  className="btn-base border border-border text-muted-foreground hover:border-secondary hover:text-foreground h-9 px-5 text-xs rounded-md"
                >
                  Essential only
                </button>
              </div>
            </div>
            <button
              onClick={handleReject}
              className="text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
