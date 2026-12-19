import * as React from "react";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
}

/**
 * Symmetric page/section header pattern: title + subtitle on the left,
 * primary action vertically centred on the right; stacks cleanly on mobile.
 */
export function SectionHeader({
  title,
  subtitle,
  action,
  badge,
  as = "h1",
  className,
}: SectionHeaderProps) {
  const Heading = as;
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-3 flex-wrap">
          <Heading
            className={cn(
              "font-bold tracking-tight text-[var(--text-primary)]",
              as === "h1" ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
            )}
          >
            {title}
          </Heading>
          {badge}
        </div>
        {subtitle && (
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
