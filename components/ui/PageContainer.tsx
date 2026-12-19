import * as React from "react";
import { cn } from "@/lib/utils";

export interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional vertical padding rhythm: none, sm (py-8), md (py-12 lg:py-16). */
  padding?: "none" | "sm" | "md";
}

/**
 * Mandatory shared container used by the navbar, page headers, grids, and footer
 * so every section shares identical left and right edges.
 */
export function PageContainer({
  className,
  padding = "none",
  children,
  ...props
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
        padding === "sm" && "py-8",
        padding === "md" && "py-12 lg:py-16",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
