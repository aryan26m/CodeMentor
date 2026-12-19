"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MOTION_TIMING } from "@/lib/motion";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--accent-primary)] text-[#fdfaf5] shadow-sm hover:bg-[var(--accent-primary-hover)] hover:shadow-md",
        secondary:
          "bg-subtle text-foreground border border-border-subtle hover:bg-elevated hover:border-border-strong",
        outline:
          "bg-transparent text-foreground border border-border-strong hover:bg-subtle",
        ghost:
          "bg-transparent text-secondary hover:text-foreground hover:bg-subtle",
        destructive:
          "bg-[var(--status-error)] text-[#fdfaf5] hover:opacity-90 shadow-sm",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-lg",
        md: "h-10 px-4 text-sm rounded-xl",
        lg: "h-11 px-6 text-sm rounded-xl",
        icon: "h-9 w-9 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  success?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      loading = false,
      success = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const prefersReduced = useReducedMotion();

    return (
      <motion.button
        ref={ref}
        whileTap={prefersReduced || disabled || loading ? undefined : { scale: 0.98 }}
        transition={{ duration: MOTION_TIMING.micro }}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size }), className)}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : success ? (
          <Check className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
        ) : null}
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
