"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Clock, Layers, Map as MapIcon } from "lucide-react";
import { ROADMAPS } from "@/lib/roadmaps-data";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  MotionPage,
  PageContainer,
  ProgressBar,
  SectionHeader,
} from "@/components/ui";
import { cn } from "@/lib/utils";

export default function RoadmapGalleryPage() {
  const [category, setCategory] = React.useState<"ALL" | "DSA" | "Role" | "Skill">("ALL");
  const [progressMap, setProgressMap] = React.useState<Record<string, Record<string, string>>>({});

  React.useEffect(() => {
    fetch("/api/roadmaps/progress")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.progress) setProgressMap(d.progress);
      })
      .catch(() => {});
  }, []);

  const filtered = ROADMAPS.filter((r) => category === "ALL" || r.category === category);

  return (
    <MotionPage className="flex-1 py-8">
      <PageContainer className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader
            title="Learning Roadmaps"
            subtitle="Step-by-step interactive roadmaps inspired by roadmap.sh — click any topic node for concept notes, ordered practice problems, and progress tracking."
          />
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "DSA", "Role", "Skill"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer",
                  category === cat
                    ? "bg-[var(--accent-primary)] text-[#fdfaf5] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                )}
              >
                {cat === "ALL" ? "All Tracks" : `${cat}-based`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((rm) => {
            const statuses = progressMap[rm.slug] ?? {};
            const completedCount = rm.nodes.filter(
              (n) => statuses[n.id] === "COMPLETED"
            ).length;
            const pct =
              rm.nodes.length > 0 ? Math.round((completedCount / rm.nodes.length) * 100) : 0;

            return (
              <Link key={rm.slug} href={`/roadmap/${rm.slug}`} className="group">
                <Card interactive className="h-full flex flex-col justify-between">
                  <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary">{rm.category}</Badge>
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">
                        {rm.level}
                      </span>
                    </div>
                    <CardTitle className="flex items-center gap-2 text-lg group-hover:text-[var(--accent-primary)] transition-colors">
                      <MapIcon className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                      {rm.title}
                    </CardTitle>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {rm.subtitle}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" />
                        {rm.nodes.length} steps
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />~{rm.estimatedWeeks} weeks
                      </span>
                    </div>
                    <ProgressBar value={pct} label={`${completedCount}/${rm.nodes.length} done`} showValue />
                    <div className="flex items-center text-xs font-semibold text-[var(--accent-primary)] pt-1">
                      Open Interactive Roadmap
                      <ArrowRight className="h-3.5 w-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </PageContainer>
    </MotionPage>
  );
}
