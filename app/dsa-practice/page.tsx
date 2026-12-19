"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  FileText,
  GitBranch,
  GraduationCap,
  Lightbulb,
  Loader2,
  Map as MapIcon,
  PanelLeft,
  PanelLeftClose,
  Play,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/components/ThemeProvider";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { Badge, Button, Skeleton } from "@/components/ui";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <Skeleton className="h-full min-h-[260px] w-full rounded-none" />,
});

type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type LearningStage = "ALL" | "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";
type PracticeMode = "PRACTICE" | "REVISION" | "INTERVIEW_PREP";
type DsaTrack = "DSA" | "LANGUAGE";
type PracticeLanguage = "PYTHON" | "CPP" | "JAVASCRIPT";
type ErrorType =
  | "NONE"
  | "SYNTAX"
  | "RUNTIME_ERROR"
  | "TLE_COMPLEXITY"
  | "LOGIC_EDGE_CASE"
  | "WRONG_APPROACH";

interface SheetOption {
  id: string;
  label: string;
}

interface PatternOption {
  name: string;
  count: number;
}

interface QuestionItem {
  slug: string;
  title: string;
  url?: string;
  track: DsaTrack;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  learningStage?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";
  orderRank?: number;
  isStarter?: boolean;
  topic: string;
  pattern: string;
  patterns?: string[];
  acceptanceRate?: number;
  sheetTags: string[];
  companyTags: string[];
  referenceSolutions?: { python?: string; cpp?: string; js?: string };
}

interface NoteItem {
  slug: string;
  title: string;
  topic: string;
  language: string;
  summary: string;
  markdown: string;
}

interface QuestionDetailPayload {
  question: QuestionItem;
  problem: {
    description: string;
    constraints: string[];
    examples: Array<{ input: string; output: string; explanation?: string }>;
    testCases: Array<{ input: string; expectedOutput: string; isHidden: boolean }>;
    starterCode: { python: string; cpp: string; javascript: string };
  };
  notes: NoteItem[];
}

interface DetourItem {
  kind: "QUESTION" | "NOTE" | "HINT" | "COURSE";
  refSlug: string;
  title: string;
  url?: string;
  reason: string;
}

interface SuggestionData {
  prediction: {
    action: string;
    confidence: number;
    decisionPath: string[];
  };
  headline: string;
  explanation: string;
  recommendedQuestion: QuestionItem | null;
  targetedHint: string;
  remedialDetourPack: DetourItem[];
}

interface EvaluationResult {
  verdict: string;
  stderr: string;
  feedbackSummary: string;
  passedTests: number;
  totalTests: number;
  testResults: Array<{
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    isHidden: boolean;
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
  suggestion: SuggestionData;
}

const DIFFICULTY_PILL: Record<string, string> = {
  EASY: "text-[var(--status-success)] bg-[var(--status-success-bg)] border-[var(--status-success)]/25",
  MEDIUM: "text-[var(--status-warning)] bg-[var(--status-warning-bg)] border-[var(--status-warning)]/25",
  HARD: "text-[var(--status-error)] bg-[var(--status-error-bg)] border-[var(--status-error)]/25",
};

const STAGE_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  PROFESSIONAL: "Pro",
};

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function DsaPracticeInner() {
  const { resolvedTheme } = useTheme();
  const searchParams = useSearchParams();

  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  // Filters initialized from URL query params (used by /roadmap links!)
  const [track, setTrack] = React.useState<DsaTrack>(
    searchParams.get("track")?.toUpperCase() === "LANGUAGE" ? "LANGUAGE" : "DSA"
  );
  const [language, setLanguage] = React.useState<PracticeLanguage>("PYTHON");
  const [skillLevel, setSkillLevel] = React.useState<SkillLevel>("BEGINNER");
  const [stageFilter, setStageFilter] = React.useState<LearningStage>(
    (searchParams.get("stage")?.toUpperCase() as LearningStage) || "ALL"
  );
  const [mode, setMode] = React.useState<PracticeMode>("PRACTICE");
  const [sheet, setSheet] = React.useState<string>(searchParams.get("sheet")?.toUpperCase() || "ALL");
  const [topic, setTopic] = React.useState<string>(searchParams.get("topic") || "Arrays");
  const [patternFilter, setPatternFilter] = React.useState<string>(
    searchParams.get("pattern") || "all"
  );
  const [difficultyFilter, setDifficultyFilter] = React.useState<string>("ALL");
  const [searchQuery, setSearchQuery] = React.useState<string>("");

  const [questions, setQuestions] = React.useState<QuestionItem[]>([]);
  const [topics, setTopics] = React.useState<string[]>([]);
  const [sheets, setSheets] = React.useState<SheetOption[]>([]);
  const [availablePatterns, setAvailablePatterns] = React.useState<PatternOption[]>([]);
  const [totalMatched, setTotalMatched] = React.useState<number>(0);
  const [loadingList, setLoadingList] = React.useState<boolean>(true);
  const [solvedSlugs, setSolvedSlugs] = React.useState<string[]>([]);

  const [selectedSlug, setSelectedSlug] = React.useState<string>(
    searchParams.get("slug") || ""
  );
  const [detail, setDetail] = React.useState<QuestionDetailPayload | null>(null);
  const [loadingDetail, setLoadingDetail] = React.useState<boolean>(false);

  const [leftTab, setLeftTab] = React.useState<"description" | "notes" | "reference" | "mentor">(
    "description"
  );
  const [bottomTab, setBottomTab] = React.useState<"testcase" | "result">("testcase");
  const [activeCaseIdx, setActiveCaseIdx] = React.useState<number>(0);

  const [codeByLang, setCodeByLang] = React.useState<Record<PracticeLanguage, string>>({
    PYTHON: "",
    CPP: "",
    JAVASCRIPT: "",
  });

  // Live ML telemetry
  const [elapsedSeconds, setElapsedSeconds] = React.useState<number>(0);
  const [consecutiveFailures, setConsecutiveFailures] = React.useState<number>(0);
  const [recentErrors, setRecentErrors] = React.useState<ErrorType[]>([]);
  const [hintsUsed, setHintsUsed] = React.useState<number>(0);
  const [showHintBox, setShowHintBox] = React.useState<boolean>(false);

  const [running, setRunning] = React.useState<"RUN" | "SUBMIT" | null>(null);
  const [result, setResult] = React.useState<EvaluationResult | null>(null);
  const [mentorData, setMentorData] = React.useState<SuggestionData | null>(null);
  const [loadingMentor, setLoadingMentor] = React.useState<boolean>(false);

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
    if (!selectedSlug) return;
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [selectedSlug]);

  const fetchQuestions = React.useCallback(async () => {
    setLoadingList(true);
    try {
      const params = new URLSearchParams({
        track,
        sheet: track === "LANGUAGE" ? "LANGUAGE_CORE" : sheet,
        topic: track === "LANGUAGE" ? "all" : topic,
        limit: "200",
      });
      if (patternFilter !== "all") params.set("pattern", patternFilter);
      if (stageFilter !== "ALL") params.set("stage", stageFilter);
      if (difficultyFilter !== "ALL") params.set("difficulty", difficultyFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const res = await fetch(`/api/dsa/questions?${params.toString()}`);
      const data = await res.json();
      const sorted = (data.questions ?? []) as QuestionItem[];
      setQuestions(sorted);
      setTopics(data.topics ?? []);
      setSheets(data.sheets ?? []);
      setAvailablePatterns(data.availablePatterns ?? []);
      setTotalMatched(data.totalMatched ?? sorted.length);
      if (sorted.length > 0) {
        setSelectedSlug((prev) =>
          prev && sorted.some((q) => q.slug === prev) ? prev : sorted[0].slug
        );
      }
    } catch {
      toast.error("Failed to load question list");
    } finally {
      setLoadingList(false);
    }
  }, [track, sheet, topic, patternFilter, stageFilter, difficultyFilter, searchQuery]);

  React.useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  React.useEffect(() => {
    if (!selectedSlug) return;
    let active = true;
    setLoadingDetail(true);
    setResult(null);
    setMentorData(null);
    setShowHintBox(false);
    setElapsedSeconds(0);
    setActiveCaseIdx(0);
    setBottomTab("testcase");
    setLeftTab("description");

    fetch(`/api/dsa/question/${encodeURIComponent(selectedSlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: QuestionDetailPayload | null) => {
        if (!active || !data) return;
        setDetail(data);
        setCodeByLang({
          PYTHON: data.problem.starterCode.python,
          CPP: data.problem.starterCode.cpp,
          JAVASCRIPT: data.problem.starterCode.javascript,
        });
      })
      .catch(() => {
        if (active) toast.error("Failed to load problem details");
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSlug]);

  const requestMentorSuggestion = React.useCallback(
    async (overrides?: { gaveUpOrSkipped?: boolean; openTab?: boolean }) => {
      if (!detail) return;
      setLoadingMentor(true);
      if (overrides?.openTab) setLeftTab("mentor");
      try {
        const res = await fetch("/api/dsa/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skillLevel,
            mode,
            track: detail.question.track,
            language,
            topic: detail.question.topic,
            pattern: detail.question.pattern,
            learningStage: detail.question.learningStage,
            sheetTag: detail.question.sheetTags[0],
            currentQuestionSlug: detail.question.slug,
            currentDifficulty: detail.question.difficulty,
            actualTimeMinutes: Math.max(0.5, Number((elapsedSeconds / 60).toFixed(2))),
            topicMasteryScore: overrides?.gaveUpOrSkipped ? 28 : 48,
            recentPassRate: consecutiveFailures >= 2 ? 0.3 : 0.7,
            sheetProgressRatio: Math.min(1, solvedSlugs.length / Math.max(1, questions.length)),
            gaveUpOrSkipped: Boolean(overrides?.gaveUpOrSkipped),
            consecutiveFailures,
            repeatedErrorType: recentErrors[recentErrors.length - 1] ?? "NONE",
            errorRepeatCount: recentErrors.filter((e) => e !== "NONE").length,
            hintsUsedOnCurrent: hintsUsed,
            daysSinceLastSolved: 0,
            solvedWithHeavyHints: hintsUsed >= 2,
            solvedSlugs,
          }),
        });
        const data = (await res.json()) as SuggestionData;
        setMentorData(data);
      } catch {
        toast.error("Could not load ML mentor guidance");
      } finally {
        setLoadingMentor(false);
      }
    },
    [
      detail,
      skillLevel,
      mode,
      language,
      elapsedSeconds,
      consecutiveFailures,
      solvedSlugs,
      questions.length,
      recentErrors,
      hintsUsed,
    ]
  );

  async function handleEvaluate(evalMode: "RUN" | "SUBMIT") {
    if (!detail) return;
    setRunning(evalMode);
    setBottomTab("result");
    try {
      const res = await fetch("/api/dsa/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: detail.question.slug,
          mode: evalMode,
          practiceMode: mode,
          language,
          skillLevel,
          code: codeByLang[language],
          elapsedSeconds: Math.max(1, elapsedSeconds),
          hintsUsed,
          consecutiveFailures,
          recentErrors,
          testCases:
            evalMode === "RUN"
              ? detail.problem.testCases.filter((t) => !t.isHidden)
              : detail.problem.testCases,
          problemDescription: detail.problem.description,
          solvedSlugs,
        }),
      });
      const data = (await res.json()) as EvaluationResult;
      if (!res.ok) {
        toast.error("Could not evaluate code");
        return;
      }
      setResult(data);
      setMentorData(data.suggestion);
      setConsecutiveFailures(data.telemetry.consecutiveFailures);
      setRecentErrors(data.telemetry.nextRecentErrors);
      if (data.verdict === "ACCEPTED") {
        setSolvedSlugs((prev) =>
          prev.includes(detail.question.slug) ? prev : [...prev, detail.question.slug]
        );
        toast.success(`Accepted! ${data.passedTests}/${data.totalTests} passed`);
      } else {
        toast.warning(`${data.verdict} (${data.telemetry.detectedErrorType})`);
      }
    } catch {
      toast.error("Network error while evaluating code");
    } finally {
      setRunning(null);
    }
  }

  const currentIdx = questions.findIndex((q) => q.slug === selectedSlug);
  const handlePrev = () => {
    if (currentIdx > 0) setSelectedSlug(questions[currentIdx - 1].slug);
  };
  const handleNext = () => {
    if (currentIdx >= 0 && currentIdx < questions.length - 1) {
      setSelectedSlug(questions[currentIdx + 1].slug);
    }
  };

  const monacoLang =
    language === "PYTHON" ? "python" : language === "CPP" ? "cpp" : "javascript";
  const activeNote =
    detail?.notes.find((n) => n.language === language) ??
    detail?.notes.find((n) => n.language === "ALL") ??
    detail?.notes[0];
  const refSolution =
    language === "CPP"
      ? detail?.question.referenceSolutions?.cpp
      : language === "PYTHON"
        ? detail?.question.referenceSolutions?.python
        : detail?.question.referenceSolutions?.js;

  const sampleCases = detail?.problem.testCases.filter((t) => !t.isHidden) ?? [];
  const activeCase = sampleCases[activeCaseIdx] ?? sampleCases[0];

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Compact Upper Toolbar */}
      <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition cursor-pointer",
              sidebarOpen
                ? "border-[var(--accent-primary)]/40 bg-[var(--accent-glow)] text-[var(--accent-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
            )}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-3.5 w-3.5" />
            ) : (
              <PanelLeft className="h-3.5 w-3.5" />
            )}
            <span>Problems</span>
            <span className="opacity-75">({totalMatched})</span>
          </button>

          {/* Prev / Next quick stepper */}
          <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] overflow-hidden">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={handlePrev}
              className="h-8 px-1.5 hover:bg-[var(--bg-surface)] disabled:opacity-40 cursor-pointer"
              title="Previous problem"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono text-[var(--text-secondary)]">
              {currentIdx >= 0 ? `${currentIdx + 1}/${questions.length}` : `0/${questions.length}`}
            </span>
            <button
              type="button"
              disabled={currentIdx < 0 || currentIdx >= questions.length - 1}
              onClick={handleNext}
              className="h-8 px-1.5 hover:bg-[var(--bg-surface)] disabled:opacity-40 cursor-pointer"
              title="Next problem"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <select
            aria-label="Track"
            value={track}
            onChange={(e) => {
              const next = e.target.value as DsaTrack;
              setTrack(next);
              setPatternFilter("all");
              if (next === "LANGUAGE") setTopic("all");
            }}
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="DSA">DSA</option>
            <option value="LANGUAGE">Language Ladder (24)</option>
          </select>

          <select
            aria-label="Stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as LearningStage)}
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="ALL">All Stages</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
            <option value="PROFESSIONAL">Professional</option>
          </select>

          <select
            aria-label="Curated Sheet"
            value={sheet}
            disabled={track === "LANGUAGE"}
            onChange={(e) => setSheet(e.target.value)}
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 text-xs font-medium text-[var(--text-primary)] disabled:opacity-50"
          >
            <option value="ALL">All Pool</option>
            {sheets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <Link
            href="/roadmap"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <MapIcon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Roadmap
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as PracticeMode)}
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="PRACTICE">Practice</option>
            <option value="REVISION">Revision</option>
            <option value="INTERVIEW_PREP">Interview Prep</option>
          </select>
          <span className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-mono">
            <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            {formatTimer(elapsedSeconds)}
          </span>
          <button
            type="button"
            onClick={() => {
              setShowHintBox((v) => !v);
              setHintsUsed((h) => h + 1);
            }}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5 text-[var(--status-warning)]" />
            Hint ({hintsUsed})
          </button>
          <button
            type="button"
            onClick={() => requestMentorSuggestion({ gaveUpOrSkipped: true, openTab: true })}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-glow)] text-xs font-medium text-[var(--accent-primary)] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            I&apos;m Stuck
          </button>
        </div>
      </div>

      {/* Main Split Shell */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Collapsible Left Sidebar with Visible Scrollbar */}
        {sidebarOpen && (
          <aside className="w-[320px] xl:w-[350px] shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col min-h-0">
            <div className="shrink-0 p-2.5 border-b border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {track === "LANGUAGE" ? "Simple → Pro Ladder" : "Ordered Question Path"}
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <PanelLeftClose className="h-3 w-3" />
                  Hide
                </button>
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-[var(--text-muted)]" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title or pattern..."
                  className="w-full h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              {/* Topic Selector + Difficulty Pills */}
              <div className="flex gap-1.5">
                {track === "DSA" && (
                  <select
                    aria-label="Topic"
                    value={topic}
                    onChange={(e) => {
                      setTopic(e.target.value);
                      setPatternFilter("all");
                    }}
                    className="flex-1 h-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value="all">All Topics</option>
                    {topics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                )}
                <select
                  aria-label="Difficulty"
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  className="h-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 text-xs font-medium text-[var(--text-primary)]"
                >
                  <option value="ALL">All Diff</option>
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>

              {/* Dynamic Pattern-Wise Filter Chips */}
              {availablePatterns.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Filter by Pattern ({availablePatterns.length})
                  </p>
                  <div className="flex gap-1 overflow-x-auto workspace-scroll pb-1">
                    <button
                      type="button"
                      onClick={() => setPatternFilter("all")}
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap border shrink-0 cursor-pointer",
                        patternFilter === "all"
                          ? "bg-[var(--accent-primary)] text-[#fdfaf5] border-[var(--accent-primary)]"
                          : "bg-[var(--bg-base)] text-[var(--text-secondary)] border-[var(--border-subtle)]"
                      )}
                    >
                      All
                    </button>
                    {availablePatterns.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() =>
                          setPatternFilter(patternFilter === p.name ? "all" : p.name)
                        }
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap border shrink-0 cursor-pointer",
                          patternFilter === p.name
                            ? "bg-[var(--accent-primary)] text-[#fdfaf5] border-[var(--accent-primary)]"
                            : "bg-[var(--bg-base)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        )}
                      >
                        {p.name} ({p.count})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Guaranteed Scrollable Question List */}
            <div className="flex-1 min-h-0 overflow-y-scroll workspace-scroll divide-y divide-[var(--border-subtle)]">
              {loadingList ? (
                <div className="p-3 space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : questions.length === 0 ? (
                <p className="p-6 text-xs text-[var(--text-secondary)] text-center">
                  No questions match these filters.
                </p>
              ) : (
                questions.map((q, idx) => {
                  const isActive = selectedSlug === q.slug;
                  const isSolved = solvedSlugs.includes(q.slug);
                  return (
                    <button
                      key={q.slug}
                      type="button"
                      onClick={() => {
                        setSelectedSlug(q.slug);
                        setLeftTab("description");
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2.5 transition flex items-start justify-between gap-2 cursor-pointer",
                        isActive
                          ? "bg-[var(--accent-glow)] border-l-2 border-l-[var(--accent-primary)]"
                          : "hover:bg-[var(--bg-subtle)]"
                      )}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                            {idx + 1}.
                          </span>
                          {isSolved && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)] shrink-0" />
                          )}
                          <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {q.title}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1 pl-4">
                          {q.isStarter && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent-glow)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/30">
                              Start Here
                            </span>
                          )}
                          {q.learningStage && (
                            <span className="text-[10px] text-[var(--text-muted)]">
                              {STAGE_LABELS[q.learningStage]}
                            </span>
                          )}
                          <span className="text-[10px] text-[var(--text-secondary)] truncate">
                            · {q.pattern}
                          </span>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0",
                          DIFFICULTY_PILL[q.difficulty]
                        )}
                      >
                        {q.difficulty}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {/* Right 3-Pane LeetCode-Style Split Workspace */}
        <main className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 p-2.5 min-h-0 overflow-hidden">
          {/* Description | Notes | Reference | ML Mentor */}
          <section className="lg:col-span-5 flex flex-col min-h-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="shrink-0 flex items-center border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 overflow-x-auto">
              {(
                [
                  { id: "description", label: "Description", icon: FileText },
                  { id: "notes", label: "Notes", icon: BookOpen },
                  { id: "reference", label: "Reference", icon: Code2 },
                  { id: "mentor", label: "ML Mentor", icon: Sparkles },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setLeftTab(tab.id);
                      if (tab.id === "mentor" && !mentorData && detail) {
                        requestMentorSuggestion({ openTab: true });
                      }
                    }}
                    className={cn(
                      "px-3 py-2.5 text-xs font-medium inline-flex items-center gap-1.5 border-b-2 transition whitespace-nowrap cursor-pointer",
                      active
                        ? "border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-surface)]"
                        : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto workspace-scroll p-4 sm:p-5 space-y-4 text-sm">
              {loadingDetail || !detail ? (
                <div className="space-y-3">
                  <Skeleton className="h-7 w-2/3" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-28 w-full" />
                </div>
              ) : leftTab === "description" ? (
                <>
                  <div className="space-y-2">
                    <h1 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug">
                      {detail.question.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "text-[11px] font-semibold px-2.5 py-0.5 rounded-full border",
                          DIFFICULTY_PILL[detail.question.difficulty]
                        )}
                      >
                        {detail.question.difficulty}
                      </span>
                      {detail.question.learningStage && (
                        <Badge variant="primary">
                          {STAGE_LABELS[detail.question.learningStage]}
                        </Badge>
                      )}
                      <Badge>{detail.question.topic}</Badge>
                      {(detail.question.patterns ?? [detail.question.pattern]).slice(0, 3).map((p) => (
                        <Badge key={p}>{p}</Badge>
                      ))}
                    </div>
                  </div>

                  {showHintBox && (
                    <div className="rounded-xl border border-[var(--status-warning)]/35 bg-[var(--status-warning-bg)] p-3 text-xs space-y-1">
                      <p className="font-semibold text-[var(--status-warning)] flex items-center gap-1.5">
                        <Lightbulb className="h-3.5 w-3.5" />
                        Hint
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        {mentorData?.targetedHint ??
                          `Use the ${detail.question.pattern} pattern for ${detail.question.topic} and trace a tiny example on paper first.`}
                      </p>
                    </div>
                  )}

                  <div className="text-[var(--text-primary)] leading-relaxed text-[13.5px]">
                    <MarkdownRenderer content={detail.problem.description} />
                  </div>

                  <div className="space-y-3 pt-1">
                    {detail.problem.examples.map((ex, i) => (
                      <div key={i} className="space-y-1">
                        <p className="text-xs font-bold text-[var(--text-primary)]">
                          Example {i + 1}:
                        </p>
                        <div className="border-l-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] rounded-r-lg px-3 py-2 text-xs font-mono space-y-1 text-[var(--text-primary)]">
                          <p>
                            <span className="font-semibold">Input:</span> {ex.input}
                          </p>
                          <p>
                            <span className="font-semibold">Output:</span> {ex.output}
                          </p>
                          {ex.explanation && (
                            <p className="font-sans text-[var(--text-secondary)] pt-0.5">
                              <span className="font-semibold text-[var(--text-primary)]">
                                Explanation:
                              </span>{" "}
                              {ex.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-bold text-[var(--text-primary)]">Constraints:</p>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-secondary)] font-mono">
                      {detail.problem.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  {detail.question.companyTags?.length > 0 && (
                    <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
                      <p className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                        Frequently Asked By
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {detail.question.companyTags.slice(0, 8).map((c) => (
                          <span
                            key={c}
                            className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] capitalize"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : leftTab === "notes" ? (
                <div className="space-y-3">
                  {activeNote ? (
                    <>
                      <h2 className="text-base font-bold text-[var(--text-primary)]">
                        {activeNote.title}
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {activeNote.summary}
                      </p>
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-xs text-[var(--text-primary)]">
                        <MarkdownRenderer content={activeNote.markdown} />
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-[var(--text-secondary)]">No notes found.</p>
                  )}
                </div>
              ) : leftTab === "reference" ? (
                refSolution ? (
                  <pre className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs font-mono overflow-x-auto text-[var(--text-primary)] leading-relaxed">
                    {refSolution}
                  </pre>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)]">
                    No local {language} reference file stored for this problem yet.
                  </p>
                )
              ) : (
                <div className="space-y-3">
                  {loadingMentor ? (
                    <Skeleton className="h-24 w-full" />
                  ) : mentorData ? (
                    <>
                      <div className="rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--accent-glow)] p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            {mentorData.headline}
                          </p>
                          <Badge variant="primary">
                            {mentorData.prediction.action.replaceAll("_", " ")} (
                            {Math.round(mentorData.prediction.confidence * 100)}%)
                          </Badge>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {mentorData.explanation}
                        </p>
                      </div>

                      {mentorData.recommendedQuestion && (
                        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                              Next In Same Pattern
                            </p>
                            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                              {mentorData.recommendedQuestion.title}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedSlug(mentorData.recommendedQuestion!.slug);
                              setLeftTab("description");
                            }}
                          >
                            Load
                          </Button>
                        </div>
                      )}

                      {mentorData.remedialDetourPack.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[var(--status-warning)] flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Remedial Detour Pack
                          </p>
                          {mentorData.remedialDetourPack.map((item, idx) => (
                            <div
                              key={`${item.kind}-${idx}`}
                              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 flex items-start justify-between gap-2 text-xs"
                            >
                              <div className="flex items-start gap-2">
                                {item.kind === "COURSE" ? (
                                  <GraduationCap className="h-3.5 w-3.5 mt-0.5 text-[var(--accent-primary)] shrink-0" />
                                ) : item.kind === "NOTE" ? (
                                  <BookOpen className="h-3.5 w-3.5 mt-0.5 text-[var(--status-info)] shrink-0" />
                                ) : item.kind === "HINT" ? (
                                  <Lightbulb className="h-3.5 w-3.5 mt-0.5 text-[var(--status-warning)] shrink-0" />
                                ) : (
                                  <Code2 className="h-3.5 w-3.5 mt-0.5 text-[var(--status-success)] shrink-0" />
                                )}
                                <div>
                                  <p className="font-medium text-[var(--text-primary)]">{item.title}</p>
                                  <p className="text-[var(--text-secondary)]">{item.reason}</p>
                                </div>
                              </div>
                              {item.kind === "QUESTION" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSlug(item.refSlug);
                                    setLeftTab("description");
                                  }}
                                  className="text-[var(--accent-primary)] font-semibold underline shrink-0 cursor-pointer"
                                >
                                  Open
                                </button>
                              )}
                              {item.kind === "COURSE" && item.url && (
                                <Link href={item.url} className="text-[var(--accent-primary)] font-semibold underline shrink-0">
                                  View
                                </Link>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold text-[var(--text-muted)] flex items-center gap-1">
                          <GitBranch className="h-3 w-3" />
                          Decision Tree Path
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {mentorData.prediction.decisionPath.map((step, i) => (
                            <span
                              key={i}
                              className="text-[11px] rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[var(--text-primary)]"
                            >
                              {step}
                            </span>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-6 space-y-2">
                      <p className="text-xs text-[var(--text-secondary)]">
                        Run/Submit code or click below to see your personalized Decision Tree next step.
                      </p>
                      <Button size="sm" onClick={() => requestMentorSuggestion({ openTab: true })}>
                        Get Mentor Suggestion
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Code Editor (top) + Testcase / Test Result (bottom) */}
          <section className="lg:col-span-7 flex flex-col gap-2.5 min-h-0">
            <div className="flex-[1.35] min-h-0 flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Code2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                    Code
                  </span>
                  <select
                    aria-label="Language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as PracticeLanguage)}
                    className="h-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value="PYTHON">Python 3</option>
                    <option value="CPP">C++ 17</option>
                    <option value="JAVASCRIPT">JavaScript</option>
                  </select>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Reset starter code"
                    onClick={() => {
                      if (!detail) return;
                      const starter =
                        language === "PYTHON"
                          ? detail.problem.starterCode.python
                          : language === "CPP"
                            ? detail.problem.starterCode.cpp
                            : detail.problem.starterCode.javascript;
                      setCodeByLang((prev) => ({ ...prev, [language]: starter }));
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={Boolean(running) || !detail}
                    onClick={() => handleEvaluate("RUN")}
                  >
                    {running === "RUN" ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Play className="h-3.5 w-3.5 mr-1" />}
                    Run
                  </Button>
                  <Button
                    size="sm"
                    disabled={Boolean(running) || !detail}
                    onClick={() => handleEvaluate("SUBMIT")}
                  >
                    {running === "SUBMIT" ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Send className="h-3.5 w-3.5 mr-1" />}
                    Submit
                  </Button>
                </div>
              </div>

              <div className="flex-1 min-h-0">
                <MonacoEditor
                  height="100%"
                  language={monacoLang}
                  theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
                  value={codeByLang[language]}
                  onChange={(val) =>
                    setCodeByLang((prev) => ({ ...prev, [language]: val ?? "" }))
                  }
                  options={{
                    fontSize: 13.5,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 10, bottom: 10 },
                  }}
                />
              </div>
            </div>

            <div className="flex-1 min-h-[180px] flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="shrink-0 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-2">
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setBottomTab("testcase")}
                    className={cn(
                      "px-3 py-2 text-xs font-medium border-b-2 transition cursor-pointer",
                      bottomTab === "testcase"
                        ? "border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-surface)]"
                        : "border-transparent text-[var(--text-secondary)]"
                    )}
                  >
                    Testcase
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab("result")}
                    className={cn(
                      "px-3 py-2 text-xs font-medium border-b-2 transition cursor-pointer",
                      bottomTab === "result"
                        ? "border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-surface)]"
                        : "border-transparent text-[var(--text-secondary)]"
                    )}
                  >
                    Test Result
                  </button>
                </div>
                {result && (
                  <div className="flex items-center gap-1.5 pr-1">
                    <Badge variant={result.verdict === "ACCEPTED" ? "success" : "error"}>
                      {result.verdict} ({result.passedTests}/{result.totalTests})
                    </Badge>
                    {result.telemetry.detectedErrorType !== "NONE" && (
                      <Badge variant="warning">{result.telemetry.detectedErrorType}</Badge>
                    )}
                  </div>
                )}
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto workspace-scroll p-3 text-xs space-y-2.5">
                {bottomTab === "testcase" ? (
                  sampleCases.length > 0 ? (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {sampleCases.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveCaseIdx(idx)}
                            className={cn(
                              "px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer",
                              activeCaseIdx === idx
                                ? "bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]"
                                : "border-transparent text-[var(--text-secondary)]"
                            )}
                          >
                            Case {idx + 1}
                          </button>
                        ))}
                      </div>
                      {activeCase && (
                        <div className="space-y-2 font-mono">
                          <div>
                            <p className="font-sans text-[11px] text-[var(--text-muted)] mb-0.5">Input =</p>
                            <div className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-1.5">
                              {activeCase.input}
                            </div>
                          </div>
                          <div>
                            <p className="font-sans text-[11px] text-[var(--text-muted)] mb-0.5">Expected Output =</p>
                            <div className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-1.5">
                              {activeCase.expectedOutput}
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-[var(--text-secondary)]">Select a problem to view test cases.</p>
                  )
                ) : running ? (
                  <div className="flex items-center justify-center h-full gap-2 text-[var(--text-secondary)]">
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" />
                    Evaluating code & updating ML mentor...
                  </div>
                ) : !result ? (
                  <p className="text-[var(--text-secondary)] text-center py-6">You must run your code first.</p>
                ) : (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[var(--text-secondary)]">{result.feedbackSummary}</p>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {result.telemetry.actualTimeMinutes}m / {result.telemetry.expectedMinutes}m ({result.telemetry.timeRatio.toFixed(1)}x)
                      </span>
                    </div>
                    {result.stderr && (
                      <pre className="rounded-lg border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] p-2 text-[var(--status-error)] font-mono overflow-x-auto">
                        {result.stderr}
                      </pre>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {result.testResults.map((t, i) => (
                        <div
                          key={i}
                          className={cn(
                            "rounded-lg border p-2 font-mono",
                            t.passed
                              ? "border-[var(--status-success)]/30 bg-[var(--status-success-bg)]"
                              : "border-[var(--status-error)]/30 bg-[var(--status-error-bg)]"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">{t.isHidden ? `Hidden #${i + 1}` : `Case ${i + 1}`}</span>
                            {t.passed ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--status-error)]" />}
                          </div>
                          {!t.isHidden && (
                            <p className="text-[11px]">Exp: {t.expectedOutput} · Got: {t.actualOutput}</p>
                          )}
                        </div>
                      ))}
                    </div>
                    {result.suggestion.recommendedQuestion && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--accent-primary)]/30 bg-[var(--accent-glow)] px-3 py-1.5">
                        <span className="font-medium">ML Next: {result.suggestion.headline}</span>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedSlug(result.suggestion.recommendedQuestion!.slug);
                            setLeftTab("description");
                          }}
                        >
                          Load: {result.suggestion.recommendedQuestion.title}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default function DsaPracticePage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-sm text-[var(--text-secondary)]">Loading practice workspace...</div>}>
      <DsaPracticeInner />
    </React.Suspense>
  );
}
