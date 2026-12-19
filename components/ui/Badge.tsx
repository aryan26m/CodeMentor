import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-subtle text-secondary border-border-subtle",
        primary:
          "bg-[var(--accent-glow)] text-[var(--accent-primary)] border-[var(--accent-primary)]/30",
        success:
          "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success)]/25",
        warning:
          "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[var(--status-warning)]/25",
        error:
          "bg-[var(--status-error-bg)] text-[var(--status-error)] border-[var(--status-error)]/25",
        info:
          "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[var(--status-info)]/25",
        outline: "bg-transparent text-muted border-border-strong",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

/** Map course/exercise difficulty to semantic Badge variant. */
export function difficultyToBadgeVariant(
  difficulty: string
): "success" | "warning" | "error" | "default" {
  switch (difficulty.toUpperCase()) {
    case "BEGINNER":
    case "EASY":
      return "success";
    case "INTERMEDIATE":
    case "MEDIUM":
      return "warning";
    case "ADVANCED":
    case "HARD":
      return "error";
    default:
      return "default";
  }
}
