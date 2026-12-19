"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Lightbulb,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  MotionPage,
  PageContainer,
  SectionHeader,
  Skeleton,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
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

interface QuestionItem {
  slug: string;
  title: string;
  url?: string;
  track: DsaTrack;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  topic: string;
  pattern: string;
  acceptanceRate?: number;
  sheetTags: string[];
  companyTags: string[];
}

interface NoteItem {
  slug: string;
  title: string;
  topic: string;
  language: string;
  summary: string;
  markdown: string;
}

interface DetourItem {
  kind: "QUESTION" | "NOTE" | "HINT" | "COURSE";
  refSlug: string;
  title: string;
  url?: string;
  reason: string;
}

interface SuggestionResponse {
  prediction: {
    action: string;
    confidence: number;
    decisionPath: string[];
    modelInfo: {
      algorithm: string;
      version: string;
      accuracy: number;
      macroF1: number;
      datasetSize: number;
    };
  };
  headline: string;
  explanation: string;
  expectedMinutes: number;
  timeRatio: number;
  masteryGateStatus: "MASTERED" | "NEEDS_REVISION" | "IN_PROGRESS";
  recommendedQuestion: QuestionItem | null;
  alternativeQuestions: QuestionItem[];
  recommendedNote: NoteItem | null;
  languageNote: NoteItem | null;
  targetedHint: string;
  remedialDetourPack: DetourItem[];
}

const ACTION_BADGE_COLORS: Record<string, string> = {
  READ_CONCEPT_NOTES: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[var(--status-info)]/30",
  SOLVE_EASIER_FOUNDATION: "bg-[var(--status-error-bg)] text-[var(--status-error)] border-[var(--status-error)]/30",
  SOLVE_SIMILAR_PATTERN: "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[var(--status-warning)]/30",
  PRACTICE_OPTIMIZATION_VARIANT: "bg-[var(--accent-glow)] text-[var(--accent-primary)] border-[var(--accent-primary)]/30",
  SPACED_REVISION_RECALL: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[var(--status-info)]/30",
  STEP_UP_CHALLENGE: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success)]/30",
};

const DIFFICULTY_STYLES: Record<string, string> = {
  EASY: "text-[var(--status-success)] bg-[var(--status-success-bg)]",
  MEDIUM: "text-[var(--status-warning)] bg-[var(--status-warning-bg)]",
  HARD: "text-[var(--status-error)] bg-[var(--status-error-bg)]",
};

export default function DsaPracticePage() {
  const [track, setTrack] = React.useState<DsaTrack>("DSA");
  const [language, setLanguage] = React.useState<PracticeLanguage>("PYTHON");
  const [mode, setMode] = React.useState<PracticeMode>("PRACTICE");
  const [skillLevel, setSkillLevel] = React.useState<SkillLevel>("BEGINNER");
  const [sheet, setSheet] = React.useState<string>("ALL");
  const [topic, setTopic] = React.useState<string>("Arrays");
  const [difficultyFilter, setDifficultyFilter] = React.useState<string>("ALL");
  const [searchQuery, setSearchQuery] = React.useState<string>("");

  const [questions, setQuestions] = React.useState<QuestionItem[]>([]);
  const [topics, setTopics] = React.useState<string[]>(["Arrays"]);
  const [sheets, setSheets] = React.useState<SheetOption[]>([]);
  const [source, setSource] = React.useState<string>("local-json");
  const [totalMatched, setTotalMatched] = React.useState<number>(0);
  const [loadingList, setLoadingList] = React.useState<boolean>(true);

  const [selectedQuestion, setSelectedQuestion] = React.useState<QuestionItem | null>(null);
  const [solvedSlugs, setSolvedSlugs] = React.useState<string[]>([]);

  // Live learner-state controls feeding the Decision Tree
  const [topicMasteryScore, setTopicMasteryScore] = React.useState<number>(40);
  const [consecutiveFailures, setConsecutiveFailures] = React.useState<number>(0);
  const [repeatedErrorType, setRepeatedErrorType] = React.useState<ErrorType>("NONE");
  const [errorRepeatCount, setErrorRepeatCount] = React.useState<number>(0);
  const [actualTimeMinutes, setActualTimeMinutes] = React.useState<number>(35);
  const [hintsUsedOnCurrent, setHintsUsedOnCurrent] = React.useState<number>(0);
  const [daysSinceLastSolved, setDaysSinceLastSolved] = React.useState<number>(0);
  const [gaveUpOrSkipped, setGaveUpOrSkipped] = React.useState<boolean>(false);

  const [suggestion, setSuggestion] = React.useState<SuggestionResponse | null>(null);
  const [loadingSuggest, setLoadingSuggest] = React.useState<boolean>(false);
  const [showNoteModal, setShowNoteModal] = React.useState<boolean>(false);

  const fetchQuestions = React.useCallback(async () => {
    setLoadingList(true);
    try {
      const params = new URLSearchParams({
        track,
        sheet: track === "LANGUAGE" ? "LANGUAGE_CORE" : sheet,
        topic: track === "LANGUAGE" ? "all" : topic,
        limit: "100",
      });
      if (difficultyFilter !== "ALL") params.set("difficulty", difficultyFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      const res = await fetch(`/api/dsa/questions?${params.toString()}`);
      const data = await res.json();
      const rawQuestions = (data.questions ?? []) as QuestionItem[];
      // Sort EASY first for beginners so learning starts smoothly
      const rank = (d: string) => (d === "EASY" ? 0 : d === "MEDIUM" ? 1 : 2);
      const sorted =
        skillLevel === "BEGINNER"
          ? [...rawQuestions].sort((a, b) => rank(a.difficulty) - rank(b.difficulty))
          : rawQuestions;
      setQuestions(sorted);
      setTopics(data.topics ?? ["Arrays"]);
      setSheets(data.sheets ?? []);
      setSource(data.source ?? "local-json");
      setTotalMatched(data.totalMatched ?? 0);
      if (sorted.length > 0) {
        setSelectedQuestion((prev) =>
          prev && sorted.some((q: QuestionItem) => q.slug === prev.slug)
            ? prev
            : sorted[0]
        );
      }
    } catch {
      toast.error("Failed to load DSA questions");
    } finally {
      setLoadingList(false);
    }
  }, [track, sheet, topic, difficultyFilter, skillLevel, searchQuery]);

  React.useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const requestSuggestion = React.useCallback(
    async (overrides?: { gaveUpOrSkipped?: boolean; passedFirstTry?: boolean }) => {
      setLoadingSuggest(true);
      try {
        const current = selectedQuestion;
        const res = await fetch("/api/dsa/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skillLevel,
            mode,
            track,
            language,
            topic: current?.topic ?? topic,
            sheetTag: track === "LANGUAGE" ? "LANGUAGE_CORE" : sheet,
            currentQuestionSlug: current?.slug,
            currentDifficulty: current?.difficulty ?? "MEDIUM",
            actualTimeMinutes,
            topicMasteryScore,
            recentPassRate: consecutiveFailures >= 2 ? 0.3 : 0.72,
            sheetProgressRatio:
              questions.length > 0
                ? Math.min(1, solvedSlugs.length / Math.max(1, questions.length))
                : 0.1,
            gaveUpOrSkipped: overrides?.gaveUpOrSkipped ?? gaveUpOrSkipped,
            consecutiveFailures,
            repeatedErrorType,
            errorRepeatCount,
            hintsUsedOnCurrent,
            daysSinceLastSolved,
            solvedWithHeavyHints: hintsUsedOnCurrent >= 2,
            passedFirstTry: overrides?.passedFirstTry,
            solvedSlugs,
          }),
        });
        const data = (await res.json()) as SuggestionResponse;
        setSuggestion(data);
      } catch {
        toast.error("Could not generate Decision Tree suggestion");
      } finally {
        setLoadingSuggest(false);
      }
    },
    [
      selectedQuestion,
      skillLevel,
      mode,
      track,
      language,
      topic,
      sheet,
      actualTimeMinutes,
      topicMasteryScore,
      consecutiveFailures,
      questions.length,
      solvedSlugs,
      gaveUpOrSkipped,
      repeatedErrorType,
      errorRepeatCount,
      hintsUsedOnCurrent,
      daysSinceLastSolved,
    ]
  );

  React.useEffect(() => {
    requestSuggestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, language, mode, skillLevel, sheet, topic, selectedQuestion?.slug]);

  const handleFeedback = async (accepted: boolean, solved: boolean) => {
    if (!suggestion) return;
    if (solved && selectedQuestion && !solvedSlugs.includes(selectedQuestion.slug)) {
      setSolvedSlugs((prev) => [...prev, selectedQuestion.slug]);
    }
    try {
      const res = await fetch("/api/dsa/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionSlug: selectedQuestion?.slug,
          recommendedSlug: suggestion.recommendedQuestion?.slug,
          recommendedAction: suggestion.prediction.action,
          decisionPath: suggestion.prediction.decisionPath,
          featuresSnapshot: {
            skillLevel,
            mode,
            track,
            language,
            topicMasteryScore,
            consecutiveFailures,
            repeatedErrorType,
            errorRepeatCount,
            actualTimeMinutes,
          },
          accepted,
          solved,
          errorType: repeatedErrorType,
          actualTimeMinutes,
          skillLevel,
          difficulty: selectedQuestion?.difficulty ?? "MEDIUM",
          hintsUsed: hintsUsedOnCurrent,
          passedFirstTry: solved && consecutiveFailures === 0,
        }),
      });
      const data = await res.json();
      if (solved) {
        toast.success(
          data.mastered
            ? "Marked MASTERED! (First try, fast, 0 hints)"
            : "Solved! Scheduled for revision if slow or hinted."
        );
      } else {
        toast.info("Feedback recorded for Decision Tree improvement.");
      }
    } catch {
      toast.error("Failed to record feedback");
    }
  };

  return (
    <MotionPage>
      <PageContainer className="py-8 space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            title="DSA & Language Practice"
            subtitle="Practice Striver SDE, Love Babbar, DP & A2Z sheets with an explainable Decision Tree mentor that reacts to repeated errors, skill level, and solve speed."
          />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Data: {source === "mongodb" ? "MongoDB" : "Local Catalog"} ({totalMatched} matched)
            </Badge>
            <Button variant="outline" size="sm" onClick={() => requestSuggestion()}>
              <RefreshCw className={cn("h-3.5 w-3.5 mr-1.5", loadingSuggest && "animate-spin")} />
              Re-evaluate Tree
            </Button>
          </div>
        </div>

        {/* Mode / Track / Language / Skill Bar */}
        <Card>
          <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Track</label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as DsaTrack)}
                className="w-full h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-sm text-foreground focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="DSA">DSA</option>
                <option value="LANGUAGE">Programming Language</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as PracticeLanguage)}
                className="w-full h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-sm text-foreground focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="PYTHON">Python</option>
                <option value="CPP">C++</option>
                <option value="JAVASCRIPT">JavaScript</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Skill Level</label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                className="w-full h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-sm text-foreground focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="BEGINNER">Beginner (40/65/90m)</option>
                <option value="INTERMEDIATE">Intermediate (25/40/60m)</option>
                <option value="ADVANCED">Advanced (15/25/45m)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as PracticeMode)}
                className="w-full h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-sm text-foreground focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="PRACTICE">Practice</option>
                <option value="REVISION">Revision</option>
                <option value="INTERVIEW_PREP">Interview Prep</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Curated Sheet</label>
              <select
                value={sheet}
                disabled={track === "LANGUAGE"}
                onChange={(e) => setSheet(e.target.value)}
                className="w-full h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-sm text-foreground focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50"
              >
                <option value="ALL">All Questions Pool</option>
                {sheets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Sheet & Topic Explorer */}
          <div className="lg:col-span-5 space-y-4">
            <Card>
              <CardHeader className="pb-3 space-y-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-primary" />
                  Sheet & Topic Explorer
                </CardTitle>
                {/* Difficulty Quick Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["ALL", "EASY", "MEDIUM", "HARD"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficultyFilter(lvl)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer",
                        difficultyFilter === lvl
                          ? "bg-[var(--accent-primary)] text-[#fdfaf5] border-[var(--accent-primary)]"
                          : "bg-subtle text-secondary border-border-subtle hover:border-border-strong"
                      )}
                    >
                      {lvl === "ALL" ? "All Levels" : lvl}
                    </button>
                  ))}
                </div>

                {/* Quick Topic Filter Pills */}
                {track === "DSA" && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {["all", "Arrays", "Strings", "Hashing", "Binary Search", "Stack & Queue", "Linked List", "Trees", "Graphs", "Dynamic Programming"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic(t)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap border transition cursor-pointer shrink-0",
                          topic.toLowerCase() === t.toLowerCase()
                            ? "bg-[var(--accent-glow)] text-[var(--accent-primary)] border-[var(--accent-primary)]/40"
                            : "bg-surface text-muted border-border-subtle hover:text-foreground"
                        )}
                      >
                        {t === "all" ? "All Topics" : t}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search question or pattern..."
                      className="w-full h-8 rounded-lg border border-border-subtle bg-surface pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                  {track === "DSA" && (
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="h-8 rounded-lg border border-border-subtle bg-surface px-2 text-xs text-foreground focus:border-[var(--accent-primary)] focus:outline-none"
                    >
                      <option value="all">All Topics</option>
                      {topics.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-0 max-h-[540px] overflow-y-auto divide-y divide-border-subtle">
                {loadingList ? (
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : questions.length === 0 ? (
                  <p className="p-6 text-sm text-muted-foreground text-center">
                    No matching questions found. Try switching sheet to &ldquo;All Questions Pool&rdquo;.
                  </p>
                ) : (
                  questions.map((q) => {
                    const isSelected = selectedQuestion?.slug === q.slug;
                    const isSolved = solvedSlugs.includes(q.slug);
                    return (
                      <button
                        key={q.slug}
                        type="button"
                        onClick={() => setSelectedQuestion(q)}
                        className={cn(
                          "w-full text-left px-4 py-3 hover:bg-subtle transition flex items-start justify-between gap-2",
                          isSelected && "bg-[var(--accent-glow)] border-l-2 border-l-[var(--accent-primary)]"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {isSolved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />}
                            <p className="text-sm font-medium truncate">{q.title}</p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {q.topic} · {q.pattern}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded shrink-0",
                            DIFFICULTY_STYLES[q.difficulty]
                          )}
                        >
                          {q.difficulty}
                        </span>
                      </button>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Decision Tree Suggestion + Live State Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* AI Decision Tree Suggestion Card */}
            <Card className="border-[var(--accent-primary)]/30">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Decision Tree Suggestion Engine
                  </CardTitle>
                  {suggestion && (
                    <Badge
                      className={cn(
                        "border text-xs font-semibold",
                        ACTION_BADGE_COLORS[suggestion.prediction.action]
                      )}
                    >
                      {suggestion.prediction.action.replaceAll("_", " ")} (
                      {Math.round(suggestion.prediction.confidence * 100)}%)
                    </Badge>
                  )}
                </div>
                {suggestion && (
                  <p className="text-xs text-muted-foreground">
                    {suggestion.prediction.modelInfo.algorithm} ·{" "}
                    {Math.round(suggestion.prediction.modelInfo.accuracy * 100)}% test accuracy ·{" "}
                    {suggestion.prediction.modelInfo.datasetSize} samples
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingSuggest && !suggestion ? (
                  <Skeleton className="h-32 w-full" />
                ) : suggestion ? (
                  <>
                    <div className="rounded-xl bg-subtle border border-border-subtle p-3.5 space-y-2">
                      <p className="font-semibold text-sm text-foreground">{suggestion.headline}</p>
                      <p className="text-xs text-secondary">{suggestion.explanation}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-md bg-surface text-foreground px-2.5 py-0.5 border border-border-subtle">
                          <Clock className="h-3 w-3 text-muted" />
                          Expected ({skillLevel}): {suggestion.expectedMinutes}m
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 border font-medium",
                            suggestion.timeRatio >= 3
                              ? "border-[var(--status-warning)]/40 bg-[var(--status-warning-bg)] text-[var(--status-warning)]"
                              : "bg-surface text-foreground border-border-subtle"
                          )}
                        >
                          Time Ratio: {suggestion.timeRatio.toFixed(1)}x
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-surface text-foreground px-2.5 py-0.5 border border-border-subtle">
                          Gate: {suggestion.masteryGateStatus}
                        </span>
                      </div>
                    </div>

                    {/* Recommended Next Question */}
                    {suggestion.recommendedQuestion && (
                      <div className="rounded-xl border border-border-subtle bg-elevated p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                            Recommended Next Question
                          </p>
                          <p className="text-sm font-semibold mt-0.5">
                            {suggestion.recommendedQuestion.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {suggestion.recommendedQuestion.topic} ·{" "}
                            {suggestion.recommendedQuestion.pattern} ·{" "}
                            {suggestion.recommendedQuestion.difficulty}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {suggestion.languageNote && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowNoteModal((v) => !v)}
                            >
                              <BookOpen className="h-3.5 w-3.5 mr-1" />
                              {language} Notes
                            </Button>
                          )}
                          <Link href={`/dsa-practice/${suggestion.recommendedQuestion.slug}`}>
                            <Button size="sm">
                              Solve Here
                              <Code2 className="h-3.5 w-3.5 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    )}

                    {/* Language-aware Note Panel */}
                    {showNoteModal && suggestion.languageNote && (
                      <div className="rounded-lg border border-[var(--border-strong)] bg-subtle p-3 space-y-1">
                        <p className="text-xs font-semibold text-foreground">
                          {suggestion.languageNote.title}
                        </p>
                        <p className="text-xs whitespace-pre-line text-secondary">
                          {suggestion.languageNote.summary}
                        </p>
                      </div>
                    )}

                    {/* Dynamic Remedial Detour Pack */}
                    {suggestion.remedialDetourPack.length > 0 && (
                      <div className="rounded-lg border border-[var(--status-warning)]/30 bg-[var(--status-warning-bg)] p-3 space-y-2">
                        <p className="text-xs font-semibold text-[var(--status-warning)] flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Dynamic Remedial Detour Pack (Added Above Stuck Question)
                        </p>
                        <div className="space-y-1.5">
                          {suggestion.remedialDetourPack.map((item, idx) => (
                            <div
                              key={`${item.kind}-${item.refSlug}-${idx}`}
                              className="flex items-start justify-between gap-2 rounded bg-background/80 p-2 border text-xs"
                            >
                              <div className="flex items-start gap-2">
                                {item.kind === "QUESTION" && (
                                  <Code2 className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                                )}
                                {item.kind === "NOTE" && (
                                  <BookOpen className="h-3.5 w-3.5 mt-0.5 text-blue-500 shrink-0" />
                                )}
                                {item.kind === "HINT" && (
                                  <Lightbulb className="h-3.5 w-3.5 mt-0.5 text-amber-500 shrink-0" />
                                )}
                                {item.kind === "COURSE" && (
                                  <GraduationCap className="h-3.5 w-3.5 mt-0.5 text-purple-500 shrink-0" />
                                )}
                                <div>
                                  <p className="font-medium">
                                    [{item.kind}] {item.title}
                                  </p>
                                  <p className="text-muted-foreground">{item.reason}</p>
                                </div>
                              </div>
                              {item.url && item.kind === "COURSE" && (
                                <Link href={item.url} className="text-primary underline shrink-0">
                                  Open
                                </Link>
                              )}
                              {item.kind === "QUESTION" && (
                                <Link
                                  href={`/dsa-practice/${item.refSlug}`}
                                  className="text-[var(--accent-primary)] underline shrink-0"
                                >
                                  Try Here
                                </Link>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Explainable Decision Path */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold flex items-center gap-1.5 text-muted">
                        <GitBranch className="h-3.5 w-3.5" />
                        Why? (Exact Decision Tree Path)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestion.prediction.decisionPath.map((step, i) => (
                          <span
                            key={i}
                            className="text-[11px] rounded-md bg-subtle text-foreground border border-border-subtle px-2 py-0.5 font-mono"
                          >
                            {step}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Feedback Actions */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button size="sm" onClick={() => handleFeedback(true, true)}>
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                        Mark Current Solved
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setGaveUpOrSkipped(true);
                          setConsecutiveFailures((c) => Math.max(2, c + 1));
                          requestSuggestion({ gaveUpOrSkipped: true });
                        }}
                      >
                        I&apos;m Stuck (Insert Detour)
                      </Button>
                    </div>
                  </>
                ) : null}
              </CardContent>
            </Card>

            {/* Clean Study Focus Card for the Selected Problem */}
            {selectedQuestion && (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Currently Studying
                      </p>
                      <CardTitle className="text-lg">
                        {selectedQuestion.title}
                      </CardTitle>
                      <p className="text-xs text-muted">
                        {selectedQuestion.topic} · {selectedQuestion.pattern}
                        {selectedQuestion.acceptanceRate
                          ? ` · ${selectedQuestion.acceptanceRate}% acceptance`
                          : ""}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "text-xs font-semibold px-2.5 py-1 rounded-full shrink-0",
                        DIFFICULTY_STYLES[selectedQuestion.difficulty]
                      )}
                    >
                      {selectedQuestion.difficulty}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedQuestion.companyTags?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-muted mr-1">Asked by:</span>
                      {selectedQuestion.companyTags.slice(0, 6).map((c) => (
                        <Badge key={c} variant="default" className="capitalize text-[11px]">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link href={`/dsa-practice/${selectedQuestion.slug}`}>
                      <Button size="sm">
                        Open Workspace
                        <Code2 className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleFeedback(true, true)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                      Mark Solved
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setGaveUpOrSkipped(true);
                        setConsecutiveFailures((c) => Math.max(2, c + 1));
                        setHintsUsedOnCurrent((h) => h + 1);
                        requestSuggestion({ gaveUpOrSkipped: true });
                      }}
                    >
                      <Lightbulb className="h-3.5 w-3.5 mr-1.5" />
                      Need Help / Stuck
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </PageContainer>
    </MotionPage>
  );
}
