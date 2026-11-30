"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MOTION_TIMING } from "@/lib/motion";

export interface ProgressBarProps {
  value: number; // 0..100
  label?: string;
  showValue?: boolean;
  tone?: "brand" | "success" | "warning" | "error";
  size?: "sm" | "md";
  className?: string;
}

export function ProgressBar({
  value,
  label,
  showValue = false,
  tone = "brand",
  size = "sm",
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const prefersReduced = useReducedMotion();

  const barClass =
    tone === "success"
      ? "bg-emerald-500"
      : tone === "warning"
      ? "bg-amber-500"
      : tone === "error"
      ? "bg-rose-500"
      : "bg-brand-gradient";

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          {label && <span className="text-secondary font-medium">{label}</span>}
          {showValue && (
            <span className="font-mono text-muted">{Math.round(clamped)}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          "w-full overflow-hidden rounded-full bg-subtle border border-border-subtle",
          size === "sm" ? "h-2" : "h-3"
        )}
      >
        <motion.div
          initial={prefersReduced ? false : { width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.6, ease: MOTION_TIMING.easeOut }}
          className={cn("h-full rounded-full", barClass)}
        />
      </div>
    </div>
  );
}
