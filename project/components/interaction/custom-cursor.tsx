"use client";

import { useEffect, useState, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

// Premium custom cursor — desktop only (pointer: fine). Two layers: an outer
// ring that follows the mouse with spring lag, and an inner dot that tracks
// precisely. Morphs on hover over interactive elements. Hidden on touch.
export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 300, damping: 30, mass: 0.5 });
  const ringY = useSpring(mouseY, { stiffness: 300, damping: 30, mass: 0.5 });

  useEffect(() => {
    // Only enable on devices with fine pointer (desktop)
    if (!window.matchMedia("(pointer: fine)").matches) return;

    setVisible(true);

    const move = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const checkHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const interactive = target.closest(
        "a, button, [role='button'], input, textarea, select, [data-cursor='hover']"
      );
      setHovering(!!interactive);
    };

    const down = () => setClicking(true);
    const up = () => setClicking(false);
    const leave = () => setVisible(false);
    const enter = () => setVisible(true);

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", checkHover);
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseenter", enter);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", checkHover);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseenter", enter);
    };
  }, [mouseX, mouseY]);

  if (!visible) return null;

  return (
    <>
      {/* Outer ring — lags behind with spring */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[200] hidden md:block"
        style={{ x: ringX, y: ringY }}
      >
        <motion.div
          className="flex items-center justify-center rounded-full border"
          animate={{
            width: hovering ? 48 : 32,
            height: hovering ? 48 : 32,
            borderColor: hovering
              ? "hsl(var(--secondary))"
              : "hsl(var(--foreground) / 0.3)",
            borderWidth: hovering ? 1.5 : 1,
            backgroundColor: hovering
              ? "hsl(var(--secondary) / 0.08)"
              : "transparent",
            scale: clicking ? 0.8 : 1,
          }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          style={{ translateX: "-50%", translateY: "-50%" }}
        />
      </motion.div>
      {/* Inner dot — tracks precisely */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[200] hidden md:block"
        style={{ x: mouseX, y: mouseY }}
      >
        <motion.div
          className="rounded-full bg-secondary"
          animate={{
            width: hovering ? 6 : 5,
            height: hovering ? 6 : 5,
            opacity: hovering ? 0.8 : 1,
          }}
          style={{ translateX: "-50%", translateY: "-50%" }}
        />
      </motion.div>
    </>
  );
}
