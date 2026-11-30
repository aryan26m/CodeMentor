"use client";

import * as React from "react";
import { Keyboard } from "lucide-react";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";

interface KeyboardShortcutsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHORTCUTS = [
  { keys: ["Ctrl / ⌘", "K"], desc: "Open Command Palette" },
  { keys: ["?"], desc: "Show Keyboard Shortcuts" },
  { keys: ["Ctrl", "Enter"], desc: "Run Code in Workspace" },
  { keys: ["Ctrl", "Shift", "Enter"], desc: "Submit Solution in Workspace" },
  { keys: ["Esc"], desc: "Close active modal or palette" },
];

export function KeyboardShortcutsModal({
  open,
  onOpenChange,
}: KeyboardShortcutsModalProps) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (!isInput && e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Keyboard className="h-5 w-5 text-indigo-400" />
          Keyboard Shortcuts
        </DialogTitle>
        <DialogDescription>
          Navigate CodeMentor AI and the coding workspace faster.
        </DialogDescription>
      </DialogHeader>
      <div className="divide-y divide-border-subtle">
        {SHORTCUTS.map((item) => (
          <div
            key={item.desc}
            className="flex items-center justify-between py-3 text-sm"
          >
            <span className="text-secondary">{item.desc}</span>
            <div className="flex items-center gap-1">
              {item.keys.map((k) => (
                <kbd
                  key={k}
                  className="rounded-md border border-border-subtle bg-subtle px-2 py-0.5 text-xs font-mono text-foreground"
                >
                  {k}
                </kbd>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Dialog>
  );
}
