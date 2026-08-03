"use client";

import { motion } from "framer-motion";

// Streecha monogram — a wheat-sheaf "S" inside a circle, evoking Ukrainian
// bread culture. Scalable SVG, inherits currentColor.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer ring */}
      <circle
        cx="24"
        cy="24"
        r="22"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.25"
      />
      {/* Inner ring */}
      <circle
        cx="24"
        cy="24"
        r="18"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.15"
      />
      {/* Wheat sheaf — two curved stalks forming an "S" shape */}
      <path
        d="M24 10 C 20 14, 18 18, 18 24 C 18 30, 20 34, 24 38"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M24 10 C 28 14, 30 18, 30 24 C 30 30, 28 34, 24 38"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Grain ears — small strokes along the stalks */}
      {[14, 18, 22, 26, 30, 34].map((y, i) => {
        const offset = i % 2 === 0 ? -5 : 5;
        const cx = 24 + (i % 2 === 0 ? -2 : 2);
        return (
          <line
            key={i}
            x1={cx}
            y1={y}
            x2={cx + offset}
            y2={y - 3}
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.7"
          />
        );
      })}
      {/* Center grain dot */}
      <circle cx="24" cy="24" r="1.5" fill="currentColor" />
    </svg>
  );
}

// Full logo — monogram + wordmark. Used in navbar, footer, splash.
export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <LogoMark className="h-9 w-9 text-secondary" />
      <div className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-primary">
          Streecha
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          Ukrainian Kitchen
        </span>
      </div>
    </div>
  );
}

// Animated logo for splash screen — draws the wheat sheaf with SVG path
// animation, then fades out.
export function AnimatedLogo({ className }: { className?: string }) {
  const drawDuration = 1.2;
  const drawVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: drawDuration, delay: i * 0.15, ease: "easeInOut" as const },
        opacity: { duration: 0.3, delay: i * 0.15 },
      },
    }),
  };

  return (
    <div className={`flex flex-col items-center gap-4 ${className ?? ""}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-20 w-20 text-secondary"
        aria-hidden="true"
      >
        <motion.circle
          cx="24"
          cy="24"
          r="22"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.25"
          custom={0}
          variants={drawVariants}
          initial="hidden"
          animate="visible"
        />
        <motion.circle
          cx="24"
          cy="24"
          r="18"
          stroke="currentColor"
          strokeWidth="0.75"
          opacity="0.15"
          custom={1}
          variants={drawVariants}
          initial="hidden"
          animate="visible"
        />
        <motion.path
          d="M24 10 C 20 14, 18 18, 18 24 C 18 30, 20 34, 24 38"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          custom={2}
          variants={drawVariants}
          initial="hidden"
          animate="visible"
        />
        <motion.path
          d="M24 10 C 28 14, 30 18, 30 24 C 30 30, 28 34, 24 38"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          custom={3}
          variants={drawVariants}
          initial="hidden"
          animate="visible"
        />
        {[14, 18, 22, 26, 30, 34].map((y, i) => {
          const offset = i % 2 === 0 ? -5 : 5;
          const cx = 24 + (i % 2 === 0 ? -2 : 2);
          return (
            <motion.line
              key={i}
              x1={cx}
              y1={y}
              x2={cx + offset}
              y2={y - 3}
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              opacity="0.7"
              custom={4 + i * 0.1}
              variants={drawVariants}
              initial="hidden"
              animate="visible"
            />
          );
        })}
        <motion.circle
          cx="24"
          cy="24"
          r="1.5"
          fill="currentColor"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: drawDuration + 0.3, duration: 0.3 }}
        />
      </svg>
      <motion.div
        className="flex flex-col items-center gap-1"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
      >
        <span className="font-display text-2xl font-bold tracking-tight text-primary">
          Streecha
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          Ukrainian Kitchen
        </span>
      </motion.div>
    </div>
  );
}
