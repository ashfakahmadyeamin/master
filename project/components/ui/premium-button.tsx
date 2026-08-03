"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "garnet";
type ButtonSize = "sm" | "md" | "lg";

export interface PremiumButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  glow?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground border border-primary hover:shadow-glow-md hover:bg-primary/90",
  secondary:
    "bg-transparent text-secondary border border-secondary/60 hover:border-secondary hover:bg-secondary/10 hover:shadow-glow-sm",
  ghost:
    "bg-transparent text-foreground border border-transparent hover:bg-muted hover:text-primary",
  garnet:
    "bg-destructive text-destructive-foreground border border-destructive hover:bg-destructive/90 hover:shadow-glow-md",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs rounded-md",
  md: "h-11 px-6 text-sm rounded-lg",
  lg: "h-14 px-8 text-base rounded-lg",
};

export const PremiumButton = forwardRef<HTMLButtonElement, PremiumButtonProps>(
  ({ className, variant = "primary", size = "md", glow = false, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        className={cn(
          "btn-base",
          variantClasses[variant],
          sizeClasses[size],
          glow && "shadow-glow-sm",
          className
        )}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {children}
      </motion.button>
    );
  }
);
PremiumButton.displayName = "PremiumButton";
