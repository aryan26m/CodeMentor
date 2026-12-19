"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Lightbulb,
  Loader2,
  Play,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/components/ThemeProvider";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  MotionPage,
  Skeleton,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <Skeleton className="h-[420px] w-full rounded-xl" />,
});

type PracticeLanguage = "PYTHON" | "CPP" | "JAVASCRIPT";
type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type ErrorType =
  | "NONE"
  | "SYNTAX"
  | "RUNTIME_ERROR"
  | "TLE_COMPLEXITY"
  | "LOGIC_EDGE_CASE"
  | "WRONG_APPROACH";

interface QuestionPayload {
  question: {
    slug: string;
    title: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    topic: string;
    pattern: string;
    sheetTags: string[];
    companyTags: string[];
    referenceSolutions?: { python?: string; cpp?: string; js?: string };
  };
  problem: {
    description: string;
    constraints: string[];
    examples: Array<{ input: string; output: string; explanation?: string }>;
    testCases: Array<{ input: string; expectedOutput: string; isHidden: boolean }>;
    starterCode: { python: string; cpp: string; javascript: string };
  };
  notes: Array<{
    slug: string;
    title: string;
    language: string;
    summary: string;
    markdown: string;
  }>;
}

interface EvaluationResult {
  verdict: string;
  stderr: string;
  feedbackSummary: string;
  timeComplexity: string;
  spaceComplexity: string;
  evaluatedBy: string;
  passedTests: number;
  totalTests: number;
  testResults: Array<{
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    isHidden: boolean;
    note?: string;
  }>;
  telemetry: {
    detectedErrorType: ErrorType;
    repeatedErrorType: ErrorType;
    errorRepeatCount: number;
    consecutiveFailures: number;
    actualTimeMinutes: number;
    expectedMinutes: number;
    timeRatio: number;
    nextRecentErrors: ErrorType[];
  };
  suggestion: {
    prediction: {
      action: string;
      confidence: number;
      decisionPath: string[];
    };
    headline: string;
    explanation: string;
    recommendedQuestion: { slug: string; title: string; difficulty: string; topic: string } | null;
    targetedHint: string;
    remedialDetourPack: Array<{ kind: string; refSlug: string; title: string; reason: string }>;
  };
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function DsaWorkspacePage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { resolvedTheme } = useTheme();

  const [payload, setPayload] = React.useState<QuestionPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [leftTab, setLeftTab] = React.useState<"problem" | "notes" | "solution">("problem");
  const [language, setLanguage] = React.useState<PracticeLanguage>("PYTHON");
  const [skillLevel, setSkillLevel] = React.useState<SkillLevel>("BEGINNER");
  const [codeByLang, setCodeByLang] = React.useState<Record<PracticeLanguage, string>>({
    PYTHON: "",
    CPP: "",
    JAVASCRIPT: "",
  });

  // Real live tracking sent to the Decision Tree ML model
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [consecutiveFailures, setConsecutiveFailures] = React.useState(0);
  const [recentErrors, setRecentErrors] = React.useState<ErrorType[]>([]);
  const [hintsUsed, setHintsUsed] = React.useState(0);
  const [showHint, setShowHint] = React.useState(false);

  const [running, setRunning] = React.useState<"RUN" | "SUBMIT" | null>(null);
  const [result, setResult] = React.useState<EvaluationResult | null>(null);

  React.useEffect(() => {
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  React.useEffect(() => {
    fetch("/api/profile/onboarding")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        if (d.skillLevel) setSkillLevel(d.skillLevel as SkillLevel);
        if (d.preferredLanguage === "cpp") setLanguage("CPP");
        else if (d.preferredLanguage === "javascript") setLanguage("JAVASCRIPT");
        else setLanguage("PYTHON");
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setResult(null);
    setElapsedSeconds(0);
    fetch(`/api/dsa/question/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: QuestionPayload | null) => {
        if (!data) {
          toast.error("Problem not found");
          return;
        }
        setPayload(data);
        setCodeByLang({
          PYTHON: data.problem.starterCode.python,
          CPP: data.problem.starterCode.cpp,
          JAVASCRIPT: data.problem.starterCode.javascript,
        });
      })
      .catch(() => toast.error("Failed to load problem"))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleEvaluate(mode: "RUN" | "SUBMIT") {
    if (!payload) return;
    setRunning(mode);
    try {
      const res = await fetch("/api/dsa/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: payload.question.slug,
          mode,
          language,
          skillLevel,
          code: codeByLang[language],
          elapsedSeconds: Math.max(1, elapsedSeconds),
          hintsUsed,
          consecutiveFailures,
          recentErrors,
          testCases:
            mode === "RUN"
              ? payload.problem.testCases.filter((t) => !t.isHidden)
              : payload.problem.testCases,
          problemDescription: payload.problem.description,
        }),
      });
      const data = (await res.json()) as EvaluationResult;
      if (!res.ok) {
        toast.error("Could not evaluate code");
        return;
      }
      setResult(data);
      setConsecutiveFailures(data.telemetry.consecutiveFailures);
      setRecentErrors(data.telemetry.nextRecentErrors);

      if (data.verdict === "ACCEPTED") {
        toast.success(`Accepted! (${data.passedTests}/${data.totalTests} passed)`);
      } else {
        toast.warning(`${data.verdict} — detected ${data.telemetry.detectedErrorType}`);
      }
    } catch {
      toast.error("Network error while evaluating code");
    } finally {
      setRunning(null);
    }
  }

  const monacoLang =
    language === "PYTHON" ? "python" : language === "CPP" ? "cpp" : "javascript";

  const activeLangNote =
    payload?.notes.find((n) => n.language === language) ??
    payload?.notes.find((n) => n.language === "ALL") ??
    payload?.notes[0];

  const refSolution =
    language === "CPP"
      ? payload?.question.referenceSolutions?.cpp
      : language === "PYTHON"
        ? payload?.question.referenceSolutions?.python
        : payload?.question.referenceSolutions?.js;

  if (loading) {
    return (
      <MotionPage className="p-6 max-w-[1500px] mx-auto space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-[580px] w-full" />
          <Skeleton className="h-[580px] w-full" />
        </div>
      </MotionPage>
    );
  }

  if (!payload) {
    return (
      <MotionPage className="p-10 text-center space-y-4">
        <p className="text-lg font-semibold">Problem not found.</p>
        <Link href="/dsa-practice">
          <Button>Back to DSA Practice</Button>
        </Link>
      </MotionPage>
    );
  }

  return (
    <MotionPage className="px-4 sm:px-6 py-4 max-w-[1600px] mx-auto space-y-3">
      {/* Compact Workspace Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dsa-practice">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Sheets
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] truncate">
              {payload.question.title}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] truncate">
              {payload.question.topic} · {payload.question.pattern}
            </p>
          </div>
          <Badge
            variant={
              payload.question.difficulty === "EASY"
                ? "success"
                : payload.question.difficulty === "HARD"
                  ? "error"
                  : "warning"
            }
          >
            {payload.question.difficulty}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-subtle px-2.5 py-1 text-xs font-mono text-foreground">
            <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            {formatTimer(elapsedSeconds)}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setShowHint(true);
              setHintsUsed((h) => h + 1);
            }}
          >
            <Lightbulb className="h-3.5 w-3.5 mr-1" />
            Hint ({hintsUsed})
          </Button>
          {consecutiveFailures > 0 && (
            <Badge variant="error">Fails: {consecutiveFailures}</Badge>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Pane: Problem Statement, Notes, Reference Solution & Live ML Banner */}
        <Card className="lg:col-span-5 overflow-hidden">
          <div className="flex border-b border-border-subtle bg-subtle/60">
            {(
              [
                { id: "problem", label: "Problem", icon: Code2 },
                { id: "notes", label: `${language} Notes`, icon: BookOpen },
                { id: "solution", label: "Reference", icon: Sparkles },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={cn(
                    "flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition border-b-2 cursor-pointer",
                    active
                      ? "border-[var(--accent-primary)] text-[var(--accent-primary)] bg-surface"
                      : "border-transparent text-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <CardContent className="p-5 max-h-[640px] overflow-y-auto space-y-4 text-sm">
            {leftTab === "problem" && (
              <>
                <div className="prose prose-sm max-w-none text-[var(--text-secondary)] leading-relaxed">
                  <MarkdownRenderer content={payload.problem.description} />
                </div>

                {showHint && (
                  <div className="rounded-xl border border-[var(--status-warning)]/30 bg-[var(--status-warning-bg)] p-3 text-xs text-foreground space-y-1">
                    <p className="font-semibold text-[var(--status-warning)] flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5" />
                      Targeted Hint
                    </p>
                    <p>
                      {result?.suggestion.targetedHint ??
                        `Identify the ${payload.question.pattern} invariant for ${payload.question.topic} before writing loops.`}
                    </p>
                  </div>
                )}

                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Examples
                  </h3>
                  {payload.problem.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border-subtle bg-subtle p-3 space-y-1 text-xs font-mono"
                    >
                      <p>
                        <span className="text-muted">Input:</span>{" "}
                        <span className="text-foreground">{ex.input}</span>
                      </p>
                      <p>
                        <span className="text-muted">Output:</span>{" "}
                        <span className="text-foreground">{ex.output}</span>
                      </p>
                      {ex.explanation && (
                        <p className="text-secondary font-sans pt-0.5">{ex.explanation}</p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Constraints
                  </h3>
                  <ul className="list-disc pl-5 text-xs text-secondary space-y-1">
                    {payload.problem.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                {payload.question.companyTags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {payload.question.companyTags.slice(0, 8).map((c) => (
                      <Badge key={c} className="capitalize text-[11px]">
                        {c}
                      </Badge>
                    ))}
                  </div>
                )}
              </>
            )}

            {leftTab === "notes" && (
              <div className="space-y-3">
                {activeLangNote ? (
                  <>
                    <h3 className="font-semibold text-base text-foreground">
                      {activeLangNote.title}
                    </h3>
                    <p className="text-xs text-secondary whitespace-pre-line leading-relaxed">
                      {activeLangNote.summary}
                    </p>
                    <div className="rounded-xl border border-border-subtle bg-subtle p-3 text-xs whitespace-pre-line text-foreground">
                      {activeLangNote.markdown}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-muted">No notes found for this topic yet.</p>
                )}
              </div>
            )}

            {leftTab === "solution" && (
              <div className="space-y-2">
                {refSolution ? (
                  <>
                    <p className="text-xs text-muted">
                      Reference code from your curated sheet (.agent/DSA-SHEETS):
                    </p>
                    <pre className="rounded-xl border border-border-subtle bg-subtle p-3 text-xs font-mono overflow-x-auto text-foreground">
                      {refSolution}
                    </pre>
                  </>
                ) : (
                  <p className="text-xs text-muted">
                    No local {language} reference file is stored for this problem yet. Switch
                    language or review the concept notes tab.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Pane: Monaco Code Editor + Test Cases + Live ML Mentor */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="overflow-hidden">
            <CardHeader className="py-2.5 px-4 border-b border-border-subtle flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as PracticeLanguage)}
                  className="h-8 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs font-medium text-foreground focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value="PYTHON">Python 3</option>
                  <option value="CPP">C++ 17</option>
                  <option value="JAVASCRIPT">JavaScript</option>
                </select>
                <span className="text-xs text-muted hidden sm:inline">
                  Auto-tracks time & errors for ML suggestions
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={Boolean(running)}
                  onClick={() => handleEvaluate("RUN")}
                >
                  {running === "RUN" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                  ) : (
                    <Play className="h-3.5 w-3.5 mr-1" />
                  )}
                  Run
                </Button>
                <Button
                  size="sm"
                  disabled={Boolean(running)}
                  onClick={() => handleEvaluate("SUBMIT")}
                >
                  {running === "SUBMIT" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                  ) : (
                    <Send className="h-3.5 w-3.5 mr-1" />
                  )}
                  Submit
                </Button>
              </div>
            </CardHeader>

            <MonacoEditor
              height="380px"
              language={monacoLang}
              theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
              value={codeByLang[language]}
              onChange={(val) =>
                setCodeByLang((prev) => ({ ...prev, [language]: val ?? "" }))
              }
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12 },
              }}
            />
          </Card>

          {/* Test Cases & Real-Time Evaluation Panel */}
          <Card>
            <CardHeader className="py-3 px-4 border-b border-border-subtle">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-sm">
                  {result ? `Result: ${result.verdict}` : "Sample Test Cases"}
                </CardTitle>
                {result && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <Badge variant={result.verdict === "ACCEPTED" ? "success" : "error"}>
                      {result.passedTests}/{result.totalTests} passed
                    </Badge>
                    {result.telemetry.detectedErrorType !== "NONE" && (
                      <Badge variant="warning">
                        Error: {result.telemetry.detectedErrorType}
                      </Badge>
                    )}
                    <Badge>
                      Time: {result.telemetry.timeRatio.toFixed(1)}x ({result.telemetry.actualTimeMinutes}m / {result.telemetry.expectedMinutes}m)
                    </Badge>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              {!result ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {payload.problem.testCases
                    .filter((t) => !t.isHidden)
                    .map((t, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-border-subtle bg-subtle p-2.5 font-mono space-y-1"
                      >
                        <p className="text-muted">Case {i + 1}</p>
                        <p className="text-foreground">In: {t.input}</p>
                        <p className="text-foreground">Exp: {t.expectedOutput}</p>
                      </div>
                    ))}
                </div>
              ) : (
                <>
                  {result.feedbackSummary && (
                    <p className="text-secondary">{result.feedbackSummary}</p>
                  )}
                  {result.stderr && (
                    <pre className="rounded-lg border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] p-2.5 text-[var(--status-error)] overflow-x-auto font-mono">
                      {result.stderr}
                    </pre>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.testResults.map((t, i) => (
                      <div
                        key={i}
                        className={cn(
                          "rounded-lg border p-2.5 space-y-1 font-mono",
                          t.passed
                            ? "border-[var(--status-success)]/30 bg-[var(--status-success-bg)]"
                            : "border-[var(--status-error)]/30 bg-[var(--status-error-bg)]"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground">
                            {t.isHidden ? `Hidden #${i + 1}` : `Case ${i + 1}`}
                          </span>
                          {t.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-[var(--status-error)]" />
                          )}
                        </div>
                        {!t.isHidden && (
                          <>
                            <p className="text-foreground">Exp: {t.expectedOutput}</p>
                            <p className="text-foreground">Got: {t.actualOutput}</p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Live Decision Tree Next-Step Suggestion */}
                  <div className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-glow)] p-3.5 space-y-2 mt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                        <AlertTriangle className="h-4 w-4 text-[var(--accent-primary)]" />
                        ML Mentor Next Step: {result.suggestion.headline}
                      </p>
                      <Badge variant="primary">
                        {result.suggestion.prediction.action.replaceAll("_", " ")} (
                        {Math.round(result.suggestion.prediction.confidence * 100)}%)
                      </Badge>
                    </div>
                    <p className="text-secondary">{result.suggestion.explanation}</p>
                    {result.suggestion.recommendedQuestion && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Link
                          href={`/dsa-practice/${result.suggestion.recommendedQuestion.slug}`}
                        >
                          <Button size="sm">
                            Next: {result.suggestion.recommendedQuestion.title}
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setLeftTab("notes")}
                        >
                          <BookOpen className="h-3.5 w-3.5 mr-1" />
                          Read {language} Notes
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MotionPage>
  );
}
