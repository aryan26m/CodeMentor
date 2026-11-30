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
          "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30",
        success:
          "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        warning:
          "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
        error:
          "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
        info: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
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
