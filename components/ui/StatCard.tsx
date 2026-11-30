"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "./Card";

export interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  icon?: React.ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("h-full", className)}>
      <CardContent className="p-6 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">
            {label}
          </p>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono">
            {value}
          </p>
          {delta && (
            <p
              className={cn(
                "text-xs font-medium",
                deltaTone === "positive" && "text-emerald-500",
                deltaTone === "negative" && "text-rose-500",
                deltaTone === "neutral" && "text-muted"
              )}
            >
              {delta}
            </p>
          )}
        </div>
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20">
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
