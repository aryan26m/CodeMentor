"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Code2,
  Cpu,
  HelpCircle,
  Layers,
  Loader2,
  RotateCw,
  Sparkles,
  Trash2,
  Trophy,
} from "lucide-react";
import { CURATED_VIDEO_LECTURES } from "@/lib/video-lectures";
import { LectureNotesPanel, type LectureNoteData } from "@/components/LectureNotesPanel";
import { QuizPanel } from "@/components/QuizPanel";
import type { GeneratedCodeAnalysis } from "@/services/study/study-service";

type StudyTab = "notes" | "quiz" | "flashcards" | "analyzer";

interface QuizHistoryItem {
  _id: string;
  title: string;
  difficulty: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  createdAt: string;
}

interface FlashcardItem {
  front: string;
  back: string;
  category: string;
}

interface StudyHubClientProps {
  initialTab?: StudyTab;
  initialVideoId?: string;
}

export function StudyHubClient({
  initialTab = "notes",
  initialVideoId,
}: StudyHubClientProps) {
  const [activeTab, setActiveTab] = useState<StudyTab>(initialTab);
  const [sourceMode, setSourceMode] = useState<"VIDEO" | "CUSTOM">("VIDEO");
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    initialVideoId && CURATED_VIDEO_LECTURES.some((v) => v.id === initialVideoId)
      ? initialVideoId
      : CURATED_VIDEO_LECTURES[0]?.id ?? ""
  );
  const [customTitle, setCustomTitle] = useState("Binary Search & Two Pointers");
  const [customContext, setCustomContext] = useState(
    "Sorted array searching, left/right pointers, O(log n) time complexity, and off-by-one boundary handling."
  );

  // Saved Notes
  const [savedNotes, setSavedNotes] = useState<LectureNoteData[]>([]);
  // Quiz History
  const [quizHistory, setQuizHistory] = useState<QuizHistoryItem[]>([]);
  const [quizStats, setQuizStats] = useState({
    totalAttempts: 0,
    averageScore: 0,
    bestScore: 0,
  });

  // Flashcards
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Record<number, boolean>>({});
  const [cardsLoading, setCardsLoading] = useState(false);
  const [cardsError, setCardsError] = useState<string | null>(null);

  // Code Analyzer
  const [codeLang, setCodeLang] = useState<"python" | "javascript" | "cpp" | "java">("python");
  const [codeInput, setCodeInput] = useState(
    `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []`
  );
  const [codeGoal, setCodeGoal] = useState("Find two indices that add up to target");
  const [analysis, setAnalysis] = useState<GeneratedCodeAnalysis | null>(null);
  const [analysisProvider, setAnalysisProvider] = useState<string>("gemini");
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const selectedVideo =
    CURATED_VIDEO_LECTURES.find((v) => v.id === selectedVideoId) ??
    CURATED_VIDEO_LECTURES[0];

  const activeSourceType = sourceMode === "VIDEO" ? "VIDEO" : "CUSTOM";
  const activeSourceId =
    sourceMode === "VIDEO"
      ? selectedVideo?.id ?? "custom-topic"
      : `custom-${customTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60) || "topic"}`;
  const activeTitle =
    sourceMode === "VIDEO"
      ? selectedVideo?.title ?? "Video Lecture"
      : customTitle || "Custom Topic";
  const activeContext =
    sourceMode === "VIDEO" ? undefined : customContext;

  const loadSavedNotes = useCallback(() => {
    fetch("/api/study/notes")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.notes) setSavedNotes(d.notes);
      })
      .catch(() => {});
  }, []);

  const loadQuizHistory = useCallback(() => {
    fetch("/api/study/quiz")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.attempts) setQuizHistory(d.attempts);
        if (d?.stats) setQuizStats(d.stats);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSavedNotes();
    loadQuizHistory();
  }, [loadSavedNotes, loadQuizHistory]);

  async function handleDeleteNote(id?: string) {
    if (!id) return;
    await fetch(`/api/study/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    loadSavedNotes();
  }

  async function handleGenerateFlashcards() {
    setCardsLoading(true);
    setCardsError(null);
    setCardIdx(0);
    setFlipped(false);
    setMastered({});
    try {
      const res = await fetch("/api/study/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType: activeSourceType,
          sourceId: activeSourceId,
          title: activeTitle,
          contextText: activeContext,
          count: 6,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCardsError(data?.error?.message || "Please sign in to generate flashcards.");
        return;
      }
      setCards(data.cards ?? []);
    } catch {
      setCardsError("Network error while generating flashcards.");
    } finally {
      setCardsLoading(false);
    }
  }

  async function handleAnalyzeCode() {
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const res = await fetch("/api/study/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeInput,
          language: codeLang,
          goal: codeGoal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAnalyzeError(data?.error?.message || "Please sign in to analyze code.");
        return;
      }
      setAnalysis(data.analysis);
      setAnalysisProvider(data.provider ?? "gemini");
    } catch {
      setAnalyzeError("Network error while analyzing code.");
    } finally {
      setAnalyzing(false);
    }
  }

  const tabs: { id: StudyTab; label: string; icon: React.ReactNode }[] = [
    { id: "notes", label: "Lecture Notes", icon: <BookOpen className="h-4 w-4" /> },
    { id: "quiz", label: "AI Quiz Arena", icon: <HelpCircle className="h-4 w-4" /> },
    { id: "flashcards", label: "Smart Flashcards", icon: <Layers className="h-4 w-4" /> },
    { id: "analyzer", label: "Code & Complexity", icon: <Cpu className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            Gemini AI Study Suite
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            AI Lecture Notes, Quizzes & Revision Hub
          </h1>
          <p className="text-sm text-muted mt-1 max-w-2xl">
            Generate structured lecture notes with PDF export, test yourself with adaptive MCQs, revise with active-recall flashcards, and analyze Big-O code complexity.
          </p>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-[var(--accent-primary)] text-white"
                : "bg-surface border border-border-subtle text-secondary hover:text-foreground hover:border-border-strong"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Topic / Lecture Selector (for Notes, Quiz, Flashcards) */}
      {activeTab !== "analyzer" && (
        <section className="p-5 rounded-2xl bg-surface border border-border-subtle space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              1. Choose Lecture or Custom Topic
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSourceMode("VIDEO")}
                className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                  sourceMode === "VIDEO"
                    ? "bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] border border-[var(--accent-primary)]/40"
                    : "bg-subtle text-muted border border-border-subtle"
                }`}
              >
                Course Video Lectures
              </button>
              <button
                type="button"
                onClick={() => setSourceMode("CUSTOM")}
                className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                  sourceMode === "CUSTOM"
                    ? "bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] border border-[var(--accent-primary)]/40"
                    : "bg-subtle text-muted border border-border-subtle"
                }`}
              >
                Custom Topic / Syllabus
              </button>
            </div>
          </div>

          {sourceMode === "VIDEO" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
              <select
                value={selectedVideoId}
                onChange={(e) => setSelectedVideoId(e.target.value)}
                aria-label="Select video lecture"
                className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-border-strong text-sm text-foreground"
              >
                {CURATED_VIDEO_LECTURES.map((v) => (
                  <option key={v.id} value={v.id}>
                    [{v.category}] {v.title} — {v.channel}
                  </option>
                ))}
              </select>
              {selectedVideo && (
                <p className="text-xs text-muted leading-relaxed">
                  {selectedVideo.description}
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Topic title (e.g., Dynamic Programming, React Hooks)"
                className="px-3.5 py-2.5 rounded-xl bg-subtle border border-border-strong text-sm text-foreground"
              />
              <input
                type="text"
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                placeholder="Key subtopics or notes context..."
                className="px-3.5 py-2.5 rounded-xl bg-subtle border border-border-strong text-sm text-foreground"
              />
            </div>
          )}
        </section>
      )}

      {/* TAB 1: Lecture Notes */}
      {activeTab === "notes" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <LectureNotesPanel
              sourceType={activeSourceType}
              sourceId={activeSourceId}
              title={activeTitle}
              contextText={activeContext}
            />
          </div>

          <aside className="lg:col-span-4 p-5 rounded-2xl bg-surface border border-border-subtle space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Saved Notes Library ({savedNotes.length})
              </h2>
              <button
                type="button"
                onClick={loadSavedNotes}
                className="text-xs text-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
              >
                Refresh
              </button>
            </div>
            {savedNotes.length === 0 ? (
              <p className="text-xs text-muted">
                Generated lecture notes are automatically saved here for quick exam revision.
              </p>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {savedNotes.map((n) => (
                  <div
                    key={n._id || n.sourceId}
                    className="p-3 rounded-xl bg-subtle border border-border-subtle flex items-start justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (n.sourceType === "VIDEO") {
                          setSourceMode("VIDEO");
                          setSelectedVideoId(n.sourceId);
                        } else {
                          setSourceMode("CUSTOM");
                          setCustomTitle(n.title);
                        }
                      }}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="text-xs font-medium text-foreground truncate">
                        {n.title}
                      </div>
                      <div className="text-[11px] text-muted mt-0.5">
                        {n.sourceType} • {n.keyConcepts?.length ?? 0} concepts
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(n._id)}
                      aria-label="Delete saved note"
                      className="p-1 text-muted hover:text-[var(--status-error)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* TAB 2: AI Quiz Arena */}
      {activeTab === "quiz" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <QuizPanel
              sourceType={activeSourceType}
              sourceId={activeSourceId}
              title={activeTitle}
              contextText={activeContext}
              onAttemptSaved={loadQuizHistory}
            />
          </div>

          <aside className="lg:col-span-4 p-5 rounded-2xl bg-surface border border-border-subtle space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Trophy className="h-4 w-4 text-[var(--status-warning)]" />
              Your Quiz Performance
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-subtle border border-border-subtle">
                <div className="text-lg font-bold text-foreground">
                  {quizStats.totalAttempts}
                </div>
                <div className="text-[11px] text-muted">Quizzes</div>
              </div>
              <div className="p-2.5 rounded-xl bg-subtle border border-border-subtle">
                <div className="text-lg font-bold text-[var(--accent-primary)]">
                  {quizStats.averageScore}%
                </div>
                <div className="text-[11px] text-muted">Average</div>
              </div>
              <div className="p-2.5 rounded-xl bg-subtle border border-border-subtle">
                <div className="text-lg font-bold text-[var(--status-success)]">
                  {quizStats.bestScore}%
                </div>
                <div className="text-[11px] text-muted">Best</div>
              </div>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {quizHistory.length === 0 ? (
                <p className="text-xs text-muted">
                  Complete a quiz to track your scores and accuracy over time.
                </p>
              ) : (
                quizHistory.map((item) => (
                  <div
                    key={item._id}
                    className="p-3 rounded-xl bg-subtle border border-border-subtle flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-foreground truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-muted">
                        {item.difficulty} • {item.correctCount}/{item.totalQuestions}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        item.score >= 80
                          ? "bg-emerald-500/15 text-[var(--status-success)]"
                          : item.score >= 50
                          ? "bg-amber-500/15 text-[var(--status-warning)]"
                          : "bg-rose-500/15 text-[var(--status-error)]"
                      }`}
                    >
                      {item.score}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* TAB 3: Smart Flashcards */}
      {activeTab === "flashcards" && (
        <section className="p-6 rounded-2xl bg-surface border border-border-subtle space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Active Recall Flashcards: {activeTitle}
              </h2>
              <p className="text-xs text-muted">
                Click a card to flip between prompt and answer.
              </p>
            </div>
            <button
              type="button"
              disabled={cardsLoading}
              onClick={handleGenerateFlashcards}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 text-xs font-medium text-white cursor-pointer"
            >
              {cardsLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {cardsLoading ? "Generating..." : "Generate Flashcards"}
            </button>
          </div>

          {cardsError && (
            <div className="p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error)]/30 text-xs text-[var(--status-error)]">
              {cardsError}
            </div>
          )}

          {cards.length > 0 && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>
                  Card {cardIdx + 1} of {cards.length}
                </span>
                <span>
                  Mastered: {Object.values(mastered).filter(Boolean).length} /{" "}
                  {cards.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[220px] p-8 rounded-2xl bg-subtle border border-border-strong hover:border-[var(--accent-primary)]/60 transition-all flex flex-col items-center justify-center text-center gap-3 cursor-pointer"
              >
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--accent-glow)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/30">
                  {flipped ? "ANSWER" : cards[cardIdx].category.toUpperCase()}
                </span>
                <p className="text-lg font-medium text-foreground leading-relaxed">
                  {flipped ? cards[cardIdx].back : cards[cardIdx].front}
                </p>
                <span className="inline-flex items-center gap-1 text-xs text-muted mt-2">
                  <RotateCw className="h-3 w-3" />
                  Click to flip
                </span>
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={cardIdx === 0}
                  onClick={() => {
                    setCardIdx((i) => Math.max(0, i - 1));
                    setFlipped(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-subtle hover:bg-elevated disabled:opacity-40 text-xs text-foreground cursor-pointer"
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setMastered((m) => ({ ...m, [cardIdx]: !m[cardIdx] }))
                  }
                  className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                    mastered[cardIdx]
                      ? "bg-emerald-500/20 text-[var(--status-success)] border border-emerald-500/40"
                      : "bg-subtle text-foreground hover:bg-elevated"
                  }`}
                >
                  {mastered[cardIdx] ? "Mastered ✓" : "Mark as Mastered"}
                </button>

                <button
                  type="button"
                  disabled={cardIdx >= cards.length - 1}
                  onClick={() => {
                    setCardIdx((i) => Math.min(cards.length - 1, i + 1));
                    setFlipped(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-40 text-xs text-white cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: Code Complexity & Review */}
      {activeTab === "analyzer" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 p-6 rounded-2xl bg-surface border border-border-subtle space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Code2 className="h-4 w-4 text-[var(--accent-primary)]" />
                Paste Code for AI Complexity Review
              </div>
              <select
                value={codeLang}
                onChange={(e) =>
                  setCodeLang(
                    e.target.value as "python" | "javascript" | "cpp" | "java"
                  )
                }
                aria-label="Programming language"
                className="px-2.5 py-1.5 rounded-lg bg-subtle border border-border-strong text-xs text-foreground"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="cpp">C++</option>
                <option value="java">Java</option>
              </select>
            </div>

            <input
              type="text"
              value={codeGoal}
              onChange={(e) => setCodeGoal(e.target.value)}
              placeholder="Optional: What is this code supposed to do?"
              className="w-full px-3.5 py-2 rounded-xl bg-subtle border border-border-strong text-xs text-foreground"
            />

            <textarea
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              rows={12}
              className="w-full p-3.5 rounded-xl bg-subtle border border-border-strong text-xs font-mono text-[var(--status-success)] focus:outline-none focus:border-[var(--accent-primary)]"
            />

            {analyzeError && (
              <div className="p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error)]/30 text-xs text-[var(--status-error)]">
                {analyzeError}
              </div>
            )}

            <button
              type="button"
              disabled={analyzing || codeInput.trim().length < 5}
              onClick={handleAnalyzeCode}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 text-sm font-medium text-white cursor-pointer"
            >
              {analyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {analyzing ? "Analyzing Complexity..." : "Analyze Big-O & Code Quality"}
            </button>
          </section>

          <section className="lg:col-span-6 p-6 rounded-2xl bg-surface border border-border-subtle space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                AI Analysis Report
              </h2>
              {analysis && (
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-[var(--accent-glow)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/30">
                  {analysisProvider.toUpperCase()}
                </span>
              )}
            </div>

            {!analysis ? (
              <p className="text-sm text-muted">
                Run the analyzer to inspect Time Complexity, Space Complexity, Readability Score, edge-case issues, and optimization ideas.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-subtle border border-border-subtle">
                    <div className="text-xs text-muted">Time</div>
                    <div className="text-sm font-bold text-[var(--status-success)] mt-1">
                      {analysis.timeComplexity}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-subtle border border-border-subtle">
                    <div className="text-xs text-muted">Space</div>
                    <div className="text-sm font-bold text-[var(--accent-primary)] mt-1">
                      {analysis.spaceComplexity}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-subtle border border-border-subtle">
                    <div className="text-xs text-muted">Readability</div>
                    <div className="text-sm font-bold text-[var(--status-warning)] mt-1">
                      {analysis.readabilityScore}/10
                    </div>
                  </div>
                </div>

                <p className="text-sm text-foreground leading-relaxed">
                  {analysis.summary}
                </p>

                {analysis.issues.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--status-warning)]">
                      Potential Issues & Edge Cases
                    </div>
                    <ul className="text-xs text-secondary list-disc list-inside space-y-1">
                      {analysis.issues.map((issue, idx) => (
                        <li key={idx}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.optimizations.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--status-success)]">
                      Optimization Suggestions
                    </div>
                    <ul className="text-xs text-secondary list-disc list-inside space-y-1">
                      {analysis.optimizations.map((opt, idx) => (
                        <li key={idx}>{opt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.refactoredHint && (
                  <div className="p-3.5 rounded-xl bg-subtle border border-border-subtle text-xs text-secondary">
                    <strong className="text-[var(--accent-primary)]">Clean-Code Hint: </strong>
                    {analysis.refactoredHint}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
