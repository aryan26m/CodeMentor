"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import {
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  History,
  Maximize2,
  Minimize2,
  NotebookPen,
  Play,
  RotateCcw,
  Send,
  Timer,
  XCircle,
} from "lucide-react";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { TutorDrawer } from "@/components/TutorDrawer";
import {
  Badge,
  Button,
  EmptyState,
  Select,
  Skeleton,
  difficultyToBadgeVariant,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-subtle/40 text-xs text-muted">
      Loading editor...
    </div>
  ),
});

type Language = "python" | "javascript" | "cpp" | "java";

interface TestResult {
  testCaseIndex: number;
  isHidden: boolean;
  verdict: string;
  timeMs: number;
  stdout?: string;
  stderr?: string;
  expectedOutput?: string;
}

interface ExerciseData {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  conceptTags: string[];
  starterCode: Record<string, string>;
  visibleTestCases: { input: string; expectedOutput: string }[];
  totalTestCount: number;
  limits: { timeLimitMs: number; memoryLimitMb: number };
}

interface SubmissionHistoryItem {
  id: string;
  language: Language;
  code: string;
  verdict: string;
  score: number;
  timeMs: number;
  createdAt: string;
}

const DEFAULT_STARTER: Record<Language, string> = {
  python: "# Write your Python solution here\n",
  javascript: "// Write your Node.js solution here\n",
  cpp: "#include <iostream>\nusing namespace std;\nint main() {\n  return 0;\n}\n",
  java: "import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n  }\n}\n",
};

const MONACO_LANG: Record<Language, string> = {
  python: "python",
  javascript: "javascript",
  cpp: "cpp",
  java: "java",
};

export default function PracticeWorkspacePage() {
  const { exerciseId } = useParams<{ exerciseId: string }>();
  const { resolvedTheme } = useTheme();
  const prefersReduced = useReducedMotion();

  const [exercise, setExercise] = React.useState<ExerciseData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [language, setLanguage] = React.useState<Language>("python");
  const [code, setCode] = React.useState("");
  const [fontSize, setFontSize] = React.useState(14);
  const [draftStatus, setDraftStatus] = React.useState<"saved" | "saving" | "">("");
  const [fullscreen, setFullscreen] = React.useState(false);

  const [leftTab, setLeftTab] = React.useState<"problem" | "history" | "notes">("problem");
  const [history, setHistory] = React.useState<SubmissionHistoryItem[]>([]);
  const [notes, setNotes] = React.useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem(`cm_ex_notes_${exerciseId}`) || "";
    } catch {
      return "";
    }
  });

  const [customStdin, setCustomStdin] = React.useState("");
  const [useCustomStdin, setUseCustomStdin] = React.useState(false);

  const [running, setRunning] = React.useState(false);
  const [execError, setExecError] = React.useState("");
  const [verdict, setVerdict] = React.useState<string | null>(null);
  const [score, setScore] = React.useState<number | null>(null);
  const [results, setResults] = React.useState<TestResult[]>([]);
  const [attempts, setAttempts] = React.useState(0);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);

  const [showReport, setShowReport] = React.useState(false);
  const [reportText, setReportText] = React.useState("");
  const [reportMsg, setReportMsg] = React.useState("");

  const [showTutor, setShowTutor] = React.useState(false);
  const [autoExplainTrigger, setAutoExplainTrigger] = React.useState(0);

  const lastActivityRef = React.useRef<number>(0);

  React.useEffect(() => {
    lastActivityRef.current = Date.now();
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    fetch(`/api/exercises/${exerciseId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.exercise) {
          setExercise(data.exercise);
          const langs = Object.keys(data.exercise.starterCode || {});
          const initialLang = (langs[0] as Language) || "python";
          setLanguage(initialLang);
        }
      })
      .finally(() => setLoading(false));
  }, [exerciseId]);

  // Load draft or fallback to starter code when language/exercise changes
  React.useEffect(() => {
    if (!exercise) return;
    let active = true;
    fetch(`/api/drafts?exerciseId=${exercise.id}&language=${language}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        const starter =
          exercise.starterCode?.[language] ?? DEFAULT_STARTER[language];
        setCode(data?.code !== null && data?.code !== undefined ? data.code : starter);
      })
      .catch(() => {
        if (!active) return;
        setCode(exercise.starterCode?.[language] ?? DEFAULT_STARTER[language]);
      });
    return () => {
      active = false;
    };
  }, [exercise, language]);

  // Auto-save draft (debounced 1.2s)
  React.useEffect(() => {
    if (!exercise || !code) return;
    const timer = setTimeout(async () => {
      setDraftStatus("saving");
      const res = await fetch("/api/drafts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exerciseId: exercise.id, language, code }),
      }).catch(() => null);
      setDraftStatus(res?.ok ? "saved" : "");
    }, 1200);
    return () => clearTimeout(timer);
  }, [code, exercise, language]);

  // Active time tracking heartbeat
  React.useEffect(() => {
    if (!exercise) return;
    const interval = setInterval(() => {
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs < 120_000) {
        fetch("/api/sessions/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ exerciseId: exercise.id, deltaSeconds: 30 }),
        }).catch(() => {});
      }
    }, 30_000);
    return () => clearInterval(interval);
  }, [exercise]);

  const loadHistory = React.useCallback(async () => {
    if (!exercise) return;
    const res = await fetch(`/api/submissions?exerciseId=${exercise.id}`);
    if (res.ok) {
      const data = await res.json();
      setHistory(data.submissions ?? []);
    }
  }, [exercise]);

  const handleRun = React.useCallback(async () => {
    if (!exercise || running) return;
    setRunning(true);
    setExecError("");
    setVerdict(null);

    const res = await fetch("/api/submissions/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId: exercise.id,
        language,
        code,
        ...(useCustomStdin ? { customStdin } : {}),
      }),
    });
    const data = await res.json().catch(() => null);
    setRunning(false);

    if (!res.ok) {
      setExecError(data?.error?.message || "Run failed");
      return;
    }
    setVerdict(data.verdict);
    setScore(data.score);
    setResults(data.results ?? []);
  }, [exercise, running, language, code, useCustomStdin, customStdin]);

  const handleSubmit = React.useCallback(async () => {
    if (!exercise || running) return;
    setRunning(true);
    setExecError("");
    setVerdict(null);
    setAttempts((a) => a + 1);

    const res = await fetch("/api/submissions/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exerciseId: exercise.id, language, code }),
    });
    const data = await res.json().catch(() => null);
    setRunning(false);

    if (!res.ok) {
      setExecError(data?.error?.message || "Submission failed");
      return;
    }
    setVerdict(data.verdict);
    setScore(data.score);
    setResults(data.results ?? []);
    loadHistory();

    if (data.verdict === "PASSED") {
      toast.success("All tests passed!", {
        description: `Score: ${data.score ?? 100}% · Great job!`,
      });
      if (!prefersReduced) {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.7 } });
      }
    }
  }, [exercise, running, language, code, loadHistory, prefersReduced]);

  // Workspace keyboard shortcuts: Ctrl+Enter = Run, Ctrl+Shift+Enter = Submit
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (e.shiftKey) {
          handleSubmit();
        } else {
          handleRun();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleRun, handleSubmit]);

  async function handleReportSubmit() {
    if (!exercise || reportText.trim().length < 5) return;
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId: exercise.id,
        category: "OTHER",
        text: reportText,
      }),
    });
    if (res.ok) {
      setReportText("");
      setReportMsg("Thank you! Your report has been logged.");
      toast.success("Report submitted");
    }
  }

  function formatTimer(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-65px)]">
        <Skeleton className="lg:col-span-5 h-full" />
        <Skeleton className="lg:col-span-7 h-full" />
      </div>
    );
  }

  if (!exercise) {
    return (
      <div className="p-8">
        <EmptyState
          icon={<XCircle className="h-6 w-6 text-rose-500" />}
          title="Exercise not found"
          description="This exercise may be unpublished or removed."
        />
      </div>
    );
  }

  return (
    <main
      className={cn(
        "flex-1 flex flex-col lg:flex-row overflow-hidden bg-base",
        fullscreen
          ? "fixed inset-0 z-50 h-screen"
          : "h-[calc(100vh-65px)]"
      )}
      onMouseMove={() => {
        lastActivityRef.current = Date.now();
      }}
      onKeyDown={() => {
        lastActivityRef.current = Date.now();
      }}
    >
      {/* Left Pane: Problem, Submissions, Notes */}
      {!fullscreen && (
        <section className="lg:w-5/12 border-r border-border-subtle flex flex-col overflow-hidden bg-surface">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5 bg-subtle/40">
            <div className="flex gap-1.5">
              {[
                { id: "problem" as const, label: "Problem", icon: null },
                { id: "history" as const, label: "Submissions", icon: History },
                { id: "notes" as const, label: "Notes", icon: NotebookPen },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setLeftTab(t.id);
                      if (t.id === "history") loadHistory();
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                      leftTab === t.id
                        ? "bg-indigo-500/15 text-indigo-400"
                        : "text-muted hover:text-foreground"
                    )}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowReport(!showReport)}
              className="inline-flex items-center gap-1 text-xs text-muted hover:text-amber-500 transition-colors cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" />
              Report
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {showReport && (
              <div className="p-4 rounded-xl bg-subtle border border-border-subtle space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  Report an issue with this exercise
                </p>
                <textarea
                  rows={2}
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Describe the issue..."
                  className="w-full p-2.5 rounded-lg bg-surface border border-border-subtle text-xs text-foreground focus:outline-none focus:border-indigo-500"
                />
                <div className="flex items-center justify-between">
                  <Button size="sm" variant="secondary" onClick={handleReportSubmit}>
                    Send Report
                  </Button>
                  {reportMsg && (
                    <span className="text-xs text-emerald-500">{reportMsg}</span>
                  )}
                </div>
              </div>
            )}

            {leftTab === "problem" && (
              <>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={difficultyToBadgeVariant(exercise.difficulty)}>
                      {exercise.difficulty}
                    </Badge>
                    <Badge variant="outline" className="font-mono">
                      <Clock className="h-3 w-3" /> {exercise.limits.timeLimitMs}ms
                    </Badge>
                    <Badge variant="outline" className="font-mono">
                      {exercise.limits.memoryLimitMb}MB
                    </Badge>
                  </div>
                  <h1 className="text-xl font-bold text-foreground">
                    {exercise.title}
                  </h1>
                </div>

                <MarkdownRenderer content={exercise.description} />

                {exercise.visibleTestCases.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Sample Test Cases ({exercise.visibleTestCases.length} of{" "}
                      {exercise.totalTestCount})
                    </h2>
                    {exercise.visibleTestCases.map((tc, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-border-subtle bg-subtle/50 p-3.5 font-mono text-xs space-y-1.5"
                      >
                        <div>
                          <span className="text-muted">Input: </span>
                          <span className="text-foreground whitespace-pre-wrap">
                            {tc.input || "(empty)"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted">Expected: </span>
                          <span className="text-emerald-500 whitespace-pre-wrap">
                            {tc.expectedOutput}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {leftTab === "history" && (
              <div className="space-y-3">
                {history.length === 0 ? (
                  <p className="text-sm text-muted">
                    No submissions yet. Click Submit to evaluate your code!
                  </p>
                ) : (
                  history.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-border-subtle bg-subtle/40 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={sub.verdict === "PASSED" ? "success" : "error"}
                          >
                            {sub.verdict}
                          </Badge>
                          <span className="text-xs font-mono text-muted">
                            {sub.score}% · {sub.timeMs}ms · {sub.language}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted">
                          {new Date(sub.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setLanguage(sub.language);
                          setCode(sub.code);
                          toast.info("Loaded previous submission into editor");
                        }}
                      >
                        Load
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}

            {leftTab === "notes" && (
              <div className="space-y-3">
                <p className="text-xs text-muted">
                  Personal scratchpad for this exercise (auto-saved locally).
                </p>
                <textarea
                  rows={12}
                  value={notes}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNotes(val);
                    try {
                      localStorage.setItem(`cm_ex_notes_${exerciseId}`, val);
                    } catch {}
                  }}
                  placeholder="Jot down edge cases, time complexity, or approach notes..."
                  className="w-full rounded-xl border border-border-subtle bg-subtle/50 p-3.5 text-sm text-foreground placeholder:text-muted focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Right Pane: Editor + Console */}
      <section className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-surface px-4 py-2">
          <div className="flex items-center gap-2">
            <Select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="Programming language"
              className="h-8 text-xs"
            >
              <option value="python">Python 3</option>
              <option value="javascript">JavaScript (Node)</option>
              <option value="cpp">C++ 17</option>
              <option value="java">Java 21</option>
            </Select>

            <Select
              value={String(fontSize)}
              onChange={(e) => setFontSize(Number(e.target.value))}
              aria-label="Editor font size"
              className="h-8 text-xs"
            >
              <option value="12">12px</option>
              <option value="14">14px</option>
              <option value="16">16px</option>
              <option value="18">18px</option>
            </Select>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCode(
                  exercise.starterCode?.[language] ?? DEFAULT_STARTER[language]
                );
                toast("Reset to starter code");
              }}
              title="Reset to starter code"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>

            {draftStatus && (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                {draftStatus === "saved" && (
                  <Check className="h-3 w-3 text-emerald-500" />
                )}
                {draftStatus === "saving" ? "Saving..." : "Saved"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-muted mr-1">
              <Timer className="h-3.5 w-3.5" />
              {formatTimer(elapsedSeconds)}
              {attempts > 0 && ` · #${attempts}`}
            </span>

            <Button
              variant="secondary"
              size="sm"
              loading={running}
              onClick={handleRun}
              title="Ctrl + Enter"
            >
              <Play className="h-3.5 w-3.5" />
              Run
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={running}
              onClick={handleSubmit}
              title="Ctrl + Shift + Enter"
            >
              <Send className="h-3.5 w-3.5" />
              Submit
            </Button>
            <Button
              variant={showTutor ? "primary" : "outline"}
              size="sm"
              onClick={() => setShowTutor((s) => !s)}
            >
              <Bot className="h-3.5 w-3.5" />
              AI Tutor
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFullscreen((f) => !f)}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="h-8 w-8"
            >
              {fullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Monaco Editor */}
        <div className="flex-1 min-h-0">
          <MonacoEditor
            height="100%"
            language={MONACO_LANG[language]}
            theme={resolvedTheme === "light" ? "light" : "vs-dark"}
            value={code}
            onChange={(val) => setCode(val ?? "")}
            options={{
              fontSize,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              fontFamily: "var(--font-jetbrains-mono), monospace",
            }}
          />
        </div>

        {/* Bottom Results / Console */}
        <div className="h-60 border-t border-border-subtle bg-surface flex flex-col overflow-hidden">
          <div className="px-4 py-2 border-b border-border-subtle flex items-center justify-between text-xs bg-subtle/40">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-foreground">Test Results</span>
              {verdict && (
                <Badge variant={verdict === "PASSED" ? "success" : "error"}>
                  {verdict} ({score ?? 0}%)
                </Badge>
              )}
              {verdict && verdict !== "PASSED" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowTutor(true);
                    setAutoExplainTrigger((c) => c + 1);
                  }}
                  className="h-6 px-2 text-xs text-indigo-400"
                >
                  <Bot className="h-3 w-3" />
                  Why did this fail?
                </Button>
              )}
            </div>

            <label className="flex items-center gap-1.5 text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomStdin}
                onChange={(e) => setUseCustomStdin(e.target.checked)}
                className="accent-indigo-500"
              />
              Custom stdin
            </label>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2 text-xs font-mono">
            {useCustomStdin && (
              <textarea
                rows={2}
                value={customStdin}
                onChange={(e) => setCustomStdin(e.target.value)}
                placeholder="Enter custom stdin..."
                className="w-full p-2.5 rounded-lg bg-subtle border border-border-subtle text-foreground mb-2 focus:outline-none focus:border-indigo-500"
              />
            )}

            {execError && (
              <motion.div
                initial={prefersReduced ? false : { x: -6 }}
                animate={{ x: [0, -6, 6, -4, 4, 0] }}
                transition={{ duration: 0.35 }}
                className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500"
              >
                {execError}
              </motion.div>
            )}

            {results.map((r, idx) => (
              <motion.div
                key={r.testCaseIndex}
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.2 }}
                className="p-3 rounded-xl bg-subtle/60 border border-border-subtle space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-foreground">
                    {r.verdict === "PASSED" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-500" />
                    )}
                    <span>
                      Test #{r.testCaseIndex + 1}{" "}
                      {r.isHidden ? "(Hidden)" : ""} — {r.verdict}
                    </span>
                  </span>
                  <span className="text-muted">{r.timeMs}ms</span>
                </div>

                {!r.isHidden && r.verdict !== "PASSED" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6 pt-1">
                    {r.stdout !== undefined && (
                      <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-2 text-rose-400">
                        <span className="block text-[10px] uppercase text-muted">
                          Actual
                        </span>
                        {r.stdout || "(empty)"}
                      </div>
                    )}
                    {r.expectedOutput !== undefined && (
                      <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2 text-emerald-400">
                        <span className="block text-[10px] uppercase text-muted">
                          Expected
                        </span>
                        {r.expectedOutput}
                      </div>
                    )}
                    {r.stderr && (
                      <div className="sm:col-span-2 text-rose-400">
                        Error: {r.stderr}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))}

            {!execError && results.length === 0 && (
              <p className="text-muted">
                Press <kbd className="px-1 py-0.5 rounded bg-subtle border border-border-subtle">Ctrl+Enter</kbd> to Run sample tests, or{" "}
                <kbd className="px-1 py-0.5 rounded bg-subtle border border-border-subtle">Ctrl+Shift+Enter</kbd> to Submit.
              </p>
            )}
          </div>
        </div>
      </section>

      {showTutor && (
        <aside className="lg:w-96 h-96 lg:h-auto shrink-0 border-l border-border-subtle">
          <TutorDrawer
            exerciseId={exercise.id}
            language={language}
            code={code}
            onClose={() => setShowTutor(false)}
            autoExplainTrigger={autoExplainTrigger}
          />
        </aside>
      )}
    </main>
  );
}
