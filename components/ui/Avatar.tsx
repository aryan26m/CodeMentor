import * as React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(name?: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  const sizeClass =
    size === "sm"
      ? "h-7 w-7 text-xs"
      : size === "lg"
      ? "h-12 w-12 text-base"
      : "h-9 w-9 text-xs";

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name || "User avatar"}
        className={cn(
          "rounded-full object-cover border border-border-strong shrink-0",
          sizeClass,
          className
        )}
      />
    );
  }

  return (
    <span
      aria-label={name || "User avatar"}
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-brand-gradient font-semibold text-white shrink-0 select-none shadow-sm",
        sizeClass,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
