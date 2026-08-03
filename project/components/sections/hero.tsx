"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Star, MapPin, Clock } from "lucide-react";
import { SITE } from "@/lib/constants/site";

// Hero section — animated headline reveal, gradient mesh background with
// parallax scroll, CTA buttons, and info badges. 60fps via transform-only
// animations. Reduced-motion safe (Framer respects prefers-reduced-motion).
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Parallax — mesh moves slower than scroll, content fades out
  const meshY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const meshOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const headlineWords = ["Ukrainian", "Soul,", "Cooked", "with", "Love"];

  return (
    <section
      ref={ref}
      className="relative flex min-h-screen items-center justify-center overflow-hidden"
    >
      {/* Gradient mesh background with parallax */}
      <motion.div
        style={{ y: meshY, opacity: meshOpacity }}
        className="absolute inset-0 z-0"
      >
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-muted/30" />
        {/* Radial gold glow — top left */}
        <div
          className="absolute -left-1/4 -top-1/4 h-[60vh] w-[60vh] rounded-full opacity-30 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, hsl(var(--secondary) / 0.4) 0%, transparent 70%)",
          }}
        />
        {/* Radial garnet glow — bottom right */}
        <div
          className="absolute -bottom-1/4 -right-1/4 h-[50vh] w-[50vh] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, hsl(var(--destructive) / 0.3) 0%, transparent 70%)",
          }}
        />
        {/* Subtle navy vignette */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 40%, hsl(var(--primary) / 0.08) 100%)",
          }}
        />
        {/* Animated floating orbs */}
        <motion.div
          className="absolute left-[10%] top-[20%] h-3 w-3 rounded-full bg-secondary/40"
          animate={{ y: [0, -30, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-[15%] top-[30%] h-2 w-2 rounded-full bg-accent/50"
          animate={{ y: [0, 20, 0], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        <motion.div
          className="absolute bottom-[25%] left-[20%] h-2.5 w-2.5 rounded-full bg-secondary/30"
          animate={{ y: [0, -25, 0], opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </motion.div>

      {/* Content with parallax fade */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto max-w-4xl px-6 text-center"
      >
        {/* Eyebrow — Ukrainian name */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-secondary"
        >
          {SITE.nameUk}
        </motion.p>

        {/* Animated headline — word-by-word reveal */}
        <h1 className="font-display text-display-xl font-bold text-primary">
          {headlineWords.map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{
                duration: 0.6,
                delay: 0.5 + i * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block"
            >
              {word === "Love" ? (
                <span className="text-gradient-gold">{word}</span>
              ) : (
                word
              )}
              {i < headlineWords.length - 1 ? "\u00A0" : ""}
            </motion.span>
          ))}
        </h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="mx-auto mt-8 max-w-xl text-base text-muted-foreground sm:text-lg"
        >
          {SITE.meaning}. A church-basement kitchen in the East Village serving
          homemade Ukrainian food, cooked by community volunteers.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.4 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link
            href="/menu"
            className="btn-base group bg-primary text-primary-foreground border border-primary hover:bg-primary/90 hover:shadow-glow-md h-12 px-8 text-sm rounded-lg sm:h-14 sm:px-10 sm:text-base"
          >
            Explore the Menu
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/story"
            className="btn-base border border-secondary/60 text-secondary hover:border-secondary hover:bg-secondary/10 hover:shadow-glow-sm h-12 px-8 text-sm rounded-lg sm:h-14 sm:px-10 sm:text-base"
          >
            Our Story
          </Link>
        </motion.div>

        {/* Info badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.6 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground"
        >
          <span className="flex items-center gap-1.5">
            <Star className="h-4 w-4 fill-secondary text-secondary" />
            {SITE.rating} ({SITE.reviewCount}+ reviews)
          </span>
          <span className="hidden h-4 w-px bg-border sm:block" />
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-secondary" />
            East Village, NYC
          </span>
          <span className="hidden h-4 w-px bg-border sm:block" />
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-secondary" />
            {SITE.hours}
          </span>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.5 }}
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
            Scroll
          </span>
          <div className="h-10 w-px bg-gradient-to-b from-secondary/50 to-transparent" />
        </motion.div>
      </motion.div>
    </section>
  );
}
