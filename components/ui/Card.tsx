"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MOTION_TIMING } from "@/lib/motion";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Surface elevation level. */
  elevation?: "surface" | "elevated" | "glass";
  /** Enables hover lift (-4px), border glow, and press feedback. */
  interactive?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, elevation = "surface", interactive = false, children, ...props }, ref) => {
    const prefersReduced = useReducedMotion();

    const baseClass = cn(
      "relative rounded-2xl border border-border-subtle shadow-[var(--shadow-card)] transition-colors duration-200",
      elevation === "surface" && "bg-surface",
      elevation === "elevated" && "bg-elevated shadow-[var(--shadow-elevated)]",
      elevation === "glass" && "bg-[var(--bg-glass)] backdrop-blur-xl",
      interactive &&
        "group hover:border-indigo-500/40 hover:shadow-[0_16px_36px_-14px_rgba(99,102,241,0.28)]",
      className
    );

    if (interactive && !prefersReduced) {
      return (
        <motion.div
          ref={ref}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: MOTION_TIMING.micro, ease: MOTION_TIMING.easeOut }}
          className={baseClass}
          {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div ref={ref} className={baseClass} {...props}>
        {children}
      </div>
    );
  }
);
Card.displayName = "Card";

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-1.5 p-6 pb-3", className)} {...props} />
  );
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-lg font-semibold tracking-tight text-foreground", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-muted leading-relaxed", className)} {...props} />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pt-3", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between gap-3 p-6 pt-0", className)}
      {...props}
    />
  );
}
