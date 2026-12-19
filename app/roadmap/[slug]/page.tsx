"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { getRoadmapBySlug, type RoadmapNodeItem } from "@/lib/roadmaps-data";
import {
  Badge,
  Button,
  Card,
  CardContent,
  MotionPage,
  PageContainer,
  ProgressBar,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type NodeStatus = "NOT_STARTED" | "LEARNING" | "COMPLETED";

const STATUS_CARD_CLASSES: Record<NodeStatus, string> = {
  NOT_STARTED: "border-[var(--border-strong)] bg-[var(--bg-surface)]",
  LEARNING: "border-[var(--status-warning)] bg-[var(--status-warning-bg)]",
  COMPLETED: "border-[var(--status-success)] bg-[var(--status-success-bg)]",
};

const STAGE_BADGE_CLASSES: Record<string, string> = {
  BEGINNER: "text-[var(--status-success)] bg-[var(--status-success-bg)] border-[var(--status-success)]/30",
  INTERMEDIATE: "text-[var(--accent-primary)] bg-[var(--accent-glow)] border-[var(--accent-primary)]/30",
  ADVANCED: "text-[var(--status-warning)] bg-[var(--status-warning-bg)] border-[var(--status-warning)]/30",
  PROFESSIONAL: "text-[var(--status-error)] bg-[var(--status-error-bg)] border-[var(--status-error)]/30",
};

export default function RoadmapDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const roadmap = getRoadmapBySlug(slug);

  const [statuses, setStatuses] = React.useState<Record<string, NodeStatus>>({});
  const [checkedConcepts, setCheckedConcepts] = React.useState<Record<string, boolean>>({});
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | NodeStatus>("ALL");
  const [activeNode, setActiveNode] = React.useState<RoadmapNodeItem | null>(null);

  React.useEffect(() => {
    if (!slug) return;
    fetch(`/api/roadmaps/progress?slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.nodeStatuses) setStatuses(d.nodeStatuses as Record<string, NodeStatus>);
      })
      .catch(() => {});
  }, [slug]);

  if (!roadmap) {
    return (
      <MotionPage className="flex-1 py-16 text-center space-y-4">
        <p className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
          Roadmap not found.
        </p>
        <Link href="/roadmap">
          <Button>Back to Roadmaps</Button>
        </Link>
      </MotionPage>
    );
  }

  const completedCount = roadmap.nodes.filter((n) => statuses[n.id] === "COMPLETED").length;
  const learningCount = roadmap.nodes.filter((n) => statuses[n.id] === "LEARNING").length;
  const totalHours = roadmap.nodes.reduce((sum, n) => sum + n.estimatedHours, 0);
  const pct = Math.round((completedCount / roadmap.nodes.length) * 100);

  const visibleNodes = roadmap.nodes.filter((n) => {
    if (statusFilter === "ALL") return true;
    return (statuses[n.id] ?? "NOT_STARTED") === statusFilter;
  });

  async function updateNodeStatus(nodeId: string, status: NodeStatus) {
    setStatuses((prev) => ({ ...prev, [nodeId]: status }));
    try {
      await fetch("/api/roadmaps/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roadmapSlug: roadmap!.slug, nodeId, status }),
      });
      toast.success(
        status === "COMPLETED"
          ? "Topic completed!"
          : status === "LEARNING"
            ? "Marked as Learning."
            : "Reset to Not Started."
      );
    } catch {
      toast.error("Could not save progress");
    }
  }

  return (
    <MotionPage className="flex-1 py-6">
      <PageContainer className="space-y-6">
        {/* Top Hero Header */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
              style={{ color: "var(--accent-primary)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Roadmaps
            </Link>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              {roadmap.title}
            </h1>
            <p className="text-sm max-w-2xl leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {roadmap.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <Badge variant="primary">{roadmap.level}</Badge>
              <Badge>{roadmap.nodes.length} Milestones</Badge>
              <Badge>~{totalHours} hrs total</Badge>
              <Badge>~{roadmap.estimatedWeeks} weeks</Badge>
            </div>
          </div>

          <div className="w-full lg:w-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 space-y-2.5">
            <ProgressBar value={pct} label={`${completedCount} / ${roadmap.nodes.length} Done`} showValue />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--status-success)]" /> {completedCount} Done
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--status-warning)]" /> {learningCount} Learning
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--border-strong)]" /> {roadmap.nodes.length - completedCount - learningCount} Pending
              </span>
            </div>
          </div>
        </div>

        {/* Status Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "NOT_STARTED", "LEARNING", "COMPLETED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer",
                  statusFilter === st
                    ? "bg-[var(--accent-primary)] text-[#fdfaf5] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                )}
                style={statusFilter === st ? undefined : { color: "var(--text-secondary)" }}
              >
                {st === "ALL" ? "All Steps" : st === "NOT_STARTED" ? "Pending" : st === "LEARNING" ? "Learning" : "Completed"}
              </button>
            ))}
          </div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Click any milestone node to view concepts, checklists &amp; practice problems
          </p>
        </div>

        {/* roadmap.sh-Style Connected Tree Flowchart */}
        <div className="relative py-6 max-w-5xl mx-auto">
          {/* Central Vertical Spine */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full bg-[var(--accent-primary)]/35"
          />

          <div className="space-y-8">
            {visibleNodes.map((node, idx) => {
              const status: NodeStatus = statuses[node.id] ?? "NOT_STARTED";
              const leftTags = node.leftBranches ?? [];
              const rightTags = node.rightBranches ?? [];
              return (
                <div key={node.id} className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-0">
                  {/* Left Side Sub-Topic Branches */}
                  <div className="hidden md:flex md:col-span-3 flex-col items-end gap-2 pr-5 relative">
                    {leftTags.map((b) => (
                      <div key={b} className="relative flex items-center">
                        <span
                          className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium shadow-xs"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {b}
                        </span>
                        <span
                          aria-hidden="true"
                          className="w-5 border-t-2 border-dashed border-[var(--accent-primary)]/45"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Center Main Milestone Node */}
                  <div className="md:col-span-6 relative z-10 px-0 md:px-2">
                    <button
                      type="button"
                      onClick={() => setActiveNode(node)}
                      className={cn(
                        "w-full text-left rounded-2xl border-2 p-4 sm:p-5 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg cursor-pointer",
                        STATUS_CARD_CLASSES[status]
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold"
                              style={{
                                backgroundColor: "var(--accent-primary)",
                                color: "#fdfaf5",
                              }}
                            >
                              {idx + 1}
                            </span>
                            <span
                              className={cn(
                                "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                                STAGE_BADGE_CLASSES[node.stage]
                              )}
                            >
                              {node.stage}
                            </span>
                            <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                              ~{node.estimatedHours}h
                            </span>
                          </div>
                          <h2
                            className="text-base sm:text-lg font-bold leading-snug"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {node.title}
                          </h2>
                        </div>
                        {status === "COMPLETED" ? (
                          <CheckCircle2 className="h-6 w-6 shrink-0" style={{ color: "var(--status-success)" }} />
                        ) : status === "LEARNING" ? (
                          <Clock className="h-6 w-6 shrink-0" style={{ color: "var(--status-warning)" }} />
                        ) : (
                          <Circle className="h-6 w-6 shrink-0" style={{ color: "var(--text-muted)" }} />
                        )}
                      </div>

                      <p
                        className="text-xs sm:text-[13px] mt-2 leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {node.summary}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[var(--border-subtle)]">
                        <div className="flex flex-wrap gap-1">
                          {node.keyConcepts.slice(0, 3).map((kc) => (
                            <span
                              key={kc}
                              className="text-[10px] font-medium px-2 py-0.5 rounded bg-[var(--bg-base)] border border-[var(--border-subtle)]"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {kc}
                            </span>
                          ))}
                          {node.keyConcepts.length > 3 && (
                            <span className="text-[10px] px-1.5 py-0.5" style={{ color: "var(--text-muted)" }}>
                              +{node.keyConcepts.length - 3} more
                            </span>
                          )}
                        </div>
                        <span
                          className="text-xs font-semibold inline-flex items-center gap-1"
                          style={{ color: "var(--accent-primary)" }}
                        >
                          Open <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Right Side Sub-Topic Branches */}
                  <div className="hidden md:flex md:col-span-3 flex-col items-start gap-2 pl-5 relative">
                    {rightTags.map((b) => (
                      <div key={b} className="relative flex items-center">
                        <span
                          aria-hidden="true"
                          className="w-5 border-t-2 border-dashed border-[var(--accent-primary)]/45"
                        />
                        <span
                          className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium shadow-xs"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {b}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Slide-Over Topic Drawer */}
        {activeNode && (
          <div
            className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveNode(null);
            }}
          >
            <div className="w-full max-w-md h-full bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col overflow-hidden">
              <div className="p-5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                        STAGE_BADGE_CLASSES[activeNode.stage]
                      )}
                    >
                      {activeNode.stage}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      ~{activeNode.estimatedHours} hrs
                    </span>
                  </div>
                  <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
                    {activeNode.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNode(null)}
                  className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto workspace-scroll p-5 space-y-5 text-sm">
                <p className="leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {activeNode.summary}
                </p>

                {/* Status Toggle */}
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Milestone Status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(["NOT_STARTED", "LEARNING", "COMPLETED"] as const).map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant={(statuses[activeNode.id] ?? "NOT_STARTED") === st ? "primary" : "outline"}
                        onClick={() => updateNodeStatus(activeNode.id, st)}
                      >
                        {st === "NOT_STARTED" ? (
                          <><RotateCcw className="h-3.5 w-3.5 mr-1" />Pending</>
                        ) : st === "LEARNING" ? (
                          <><Clock className="h-3.5 w-3.5 mr-1" />Learning</>
                        ) : (
                          <><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Done</>
                        )}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Interactive Sub-Topic Checklist */}
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Sub-Topic Checklist
                  </p>
                  <div className="space-y-1.5">
                    {activeNode.keyConcepts.map((kc) => {
                      const key = `${activeNode.id}:${kc}`;
                      const checked = Boolean(checkedConcepts[key]);
                      return (
                        <label
                          key={kc}
                          className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-xs cursor-pointer hover:border-[var(--border-strong)]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setCheckedConcepts((prev) => ({ ...prev, [key]: e.target.checked }))
                            }
                          />
                          <span
                            className={checked ? "line-through opacity-60" : "font-medium"}
                            style={{ color: "var(--text-primary)" }}
                          >
                            {kc}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {activeNode.resourceTip && (
                  <div className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-glow)] p-3.5 text-xs space-y-1">
                    <p className="font-bold flex items-center gap-1.5" style={{ color: "var(--accent-primary)" }}>
                      <Lightbulb className="h-3.5 w-3.5" />
                      Pro Tip
                    </p>
                    <p style={{ color: "var(--text-primary)" }}>{activeNode.resourceTip}</p>
                  </div>
                )}

                {activeNode.miniProject && (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-xs space-y-1">
                    <p className="font-bold flex items-center gap-1.5" style={{ color: "var(--text-primary)" }}>
                      <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--accent-primary)" }} />
                      Mini Project / Practice Goal
                    </p>
                    <p style={{ color: "var(--text-secondary)" }}>{activeNode.miniProject}</p>
                  </div>
                )}

                {activeNode.starterSlugs && activeNode.starterSlugs.length > 0 && (
                  <Card>
                    <CardContent className="p-3.5 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                        <BookOpen className="h-3.5 w-3.5" />
                        Starter Problems
                      </p>
                      {activeNode.starterSlugs.map((s) => (
                        <Link
                          key={s}
                          href={`/dsa-practice?slug=${encodeURIComponent(s)}`}
                          className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-xs font-medium hover:border-[var(--accent-primary)] transition"
                          style={{ color: "var(--text-primary)" }}
                        >
                          <span className="inline-flex items-center gap-1.5 capitalize">
                            <Code2 className="h-3.5 w-3.5" style={{ color: "var(--accent-primary)" }} />
                            {s.replaceAll("-", " ")}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
                        </Link>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {activeNode.practiceLink && (
                  <Link href={activeNode.practiceLink} className="block pt-1">
                    <Button className="w-full">
                      {activeNode.practiceLabel ?? "Practice This Topic"}
                      <ArrowRight className="h-4 w-4 ml-1.5" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </MotionPage>
  );
}
