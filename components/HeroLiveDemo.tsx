"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Bot, CheckCircle2, Play, Sparkles, Terminal } from "lucide-react";
import { Badge, Card } from "@/components/ui";

const CODE_LINES = [
  "def two_sum(nums, target):",
  "    seen = {}",
  "    for i, x in enumerate(nums):",
  "        if target - x in seen:",
  "            return [seen[target - x], i]",
  "        seen[x] = i",
];

export function HeroLiveDemo() {
  const prefersReduced = useReducedMotion();
  const [visibleLines, setVisibleLines] = React.useState(
    prefersReduced ? CODE_LINES.length : 1
  );

  React.useEffect(() => {
    if (prefersReduced) return;
    const interval = setInterval(() => {
      setVisibleLines((prev) => (prev >= CODE_LINES.length ? 1 : prev + 1));
    }, 900);
    return () => clearInterval(interval);
  }, [prefersReduced]);

  return (
    <Card
      elevation="elevated"
      className="overflow-hidden border-border-strong text-left"
    >
      {/* Window Header */}
      <div className="flex items-center justify-between border-b border-border-subtle bg-subtle/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-2 text-xs font-mono text-muted">
            two_sum.py · Python 3
          </span>
        </div>
        <Badge variant="success" className="text-[10px]">
          <Play className="h-2.5 w-2.5" />
          Docker Sandbox
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-border-subtle">
        {/* Code Editor Mock */}
        <div className="md:col-span-7 p-4 font-mono text-xs space-y-1.5 bg-base/70 min-h-[180px]">
          {CODE_LINES.slice(0, visibleLines).map((line, i) => (
            <motion.div
              key={`${i}-${line}`}
              initial={prefersReduced ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3"
            >
              <span className="w-4 text-right text-muted/60 select-none">
                {i + 1}
              </span>
              <span className="text-foreground whitespace-pre">{line}</span>
            </motion.div>
          ))}
        </div>

        {/* AI Tutor + Judge Output Mock */}
        <div className="md:col-span-5 p-4 space-y-3 bg-surface/90">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Terminal className="h-3.5 w-3.5 text-emerald-500" />
            <span>Judge Verdict</span>
            <Badge variant="success" className="ml-auto text-[10px]">
              <CheckCircle2 className="h-3 w-3" />
              4/4 Passed
            </Badge>
          </div>

          <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-400">
              <Bot className="h-3.5 w-3.5" />
              Socratic AI Tutor · L1 Nudge
            </div>
            <p className="text-xs text-secondary leading-relaxed">
              Nice O(n) hash map lookup! Have you checked what happens if the
              same element appears twice?
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-muted">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>+50 XP · Mastery +6%</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
