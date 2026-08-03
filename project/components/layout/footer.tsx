"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Instagram, Facebook, Mail, ArrowRight, Check } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { SITE } from "@/lib/constants/site";

const FOOTER_LINKS = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/menu", label: "Menu" },
      { href: "/story", label: "Our Story" },
      { href: "/gallery", label: "Gallery" },
    ],
  },
  {
    title: "Visit",
    links: [
      { href: "/visit", label: "Visit Us" },
      { href: "/reviews", label: "Reviews" },
      { href: "/visit#hours", label: "Hours" },
      { href: "/visit#directions", label: "Directions" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/privacy-policy", label: "Privacy Policy" },
      { href: "/legal/terms-of-service", label: "Terms of Service" },
      { href: "/legal/refund-policy", label: "Refund Policy" },
      { href: "/legal/cookie-policy", label: "Cookie Policy" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-border/40 bg-background">
      {/* Top decorative line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-6 py-16">
        {/* Newsletter section */}
        <div className="mb-16 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="font-display text-display-md font-bold text-primary">
              Stay in the Loop
            </h3>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              Get notified about special events, new menu items, and seasonal
              dishes. No spam, just Ukrainian soul.
            </p>
          </motion.div>

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="h-12 w-full rounded-lg border border-border bg-card pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
            <button
              type="submit"
              className="btn-base group bg-primary text-primary-foreground border border-primary hover:bg-primary/90 hover:shadow-glow-sm h-12 px-6 text-sm rounded-lg"
            >
              {subscribed ? (
                <>
                  <Check className="h-4 w-4" />
                  Subscribed
                </>
              ) : (
                <>
                  Subscribe
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </motion.form>
        </div>

        {/* Divider */}
        <div className="mb-12 h-px bg-border/40" />

        {/* Sitemap + brand */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-10 w-10 text-secondary" />
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg font-bold tracking-tight text-primary">
                  Streecha
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                  Ukrainian Kitchen
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              {SITE.meaning}. Homemade Ukrainian food, cooked with love by
              church volunteers in the East Village.
            </p>
            {/* Social icons */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href={SITE.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-all hover:border-secondary hover:text-secondary hover:shadow-glow-sm"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={SITE.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-all hover:border-secondary hover:text-secondary hover:shadow-glow-sm"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-secondary">
                {col.title}
              </h4>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-8 sm:flex-row">
          <p className="font-mono text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/legal/privacy-policy"
              className="text-xs text-muted-foreground/60 transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/legal/terms-of-service"
              className="text-xs text-muted-foreground/60 transition-colors hover:text-foreground"
            >
              Terms
            </Link>
            <span className="font-mono text-xs text-muted-foreground/60">
              {SITE.payment}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
