"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "sonner";

/**
 * Wraps the app in next-themes (dark-first, system-aware, zero-flash)
 * and mounts the global Sonner toast container tuned to our design tokens.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange={false}
    >
      {children}
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{
          classNames: {
            toast:
              "!bg-elevated !text-foreground !border !border-border-subtle !shadow-[var(--shadow-elevated)] !rounded-xl",
            description: "!text-muted",
          },
        }}
      />
    </NextThemesProvider>
  );
}
