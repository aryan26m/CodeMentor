"use client";

import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";

interface QuizQuestion {
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizPanelProps {
  sourceType: "VIDEO" | "LESSON" | "TOPIC" | "CUSTOM";
  sourceId: string;
  title: string;
  contextText?: string;
  compact?: boolean;
  onAttemptSaved?: () => void;
}

export function QuizPanel({
  sourceType,
  sourceId,
  title,
  contextText,
  compact = false,
  onAttemptSaved,
}: QuizPanelProps) {
  const [difficulty, setDifficulty] = useState<"BEGINNER" | "INTERMEDIATE" | "ADVANCED">("BEGINNER");
  const [count, setCount] = useState<number>(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [provider, setProvider] = useState<"gemini" | "openai" | "fallback">("gemini");
  const [courseSlug, setCourseSlug] = useState<string | undefined>();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [scoreResult, setScoreResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (questions.length === 0 || submitted) return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [questions.length, submitted]);

  async function handleGenerateQuiz() {
    setLoading(true);
    setError(null);
    setSubmitted(false);
    setScoreResult(null);
    setAnswers({});
    setElapsedSeconds(0);
    try {
      const res = await fetch("/api/study/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          sourceType,
          sourceId,
          title,
          contextText,
          difficulty,
          count,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Please sign in to generate a quiz.");
        return;
      }
      setQuestions(data.questions ?? []);
      setProvider(data.provider ?? "gemini");
      setCourseSlug(data.courseSlug);
    } catch {
      setError("Network error while generating quiz.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitQuiz() {
    if (questions.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const payloadQuestions = questions.map((q, idx) => ({
        ...q,
        selectedIndex: answers[idx],
      }));
      const res = await fetch("/api/study/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          sourceType,
          sourceId,
          title,
          courseSlug,
          difficulty,
          provider,
          timeSpentSeconds: elapsedSeconds,
          questions: payloadQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Failed to save quiz attempt.");
        return;
      }
      setScoreResult(data.attempt);
      setSubmitted(true);
      onAttemptSaved?.();
    } catch {
      setError("Network error while submitting quiz.");
    } finally {
      setSubmitting(false);
    }
  }

  const answeredCount = Object.keys(answers).length;
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className={`rounded-2xl bg-surface border border-border-subtle ${
        compact ? "p-4 sm:p-5 space-y-4" : "p-6 space-y-5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--status-success)]">
            <HelpCircle className="h-3.5 w-3.5" />
            AI Knowledge Quiz
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground mt-0.5">
            {title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={difficulty}
            onChange={(e) =>
              setDifficulty(
                e.target.value as "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
              )
            }
            aria-label="Quiz difficulty"
            className="px-2.5 py-1.5 rounded-lg bg-subtle border border-border-strong text-xs text-foreground"
          >
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>

          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            aria-label="Number of questions"
            className="px-2.5 py-1.5 rounded-lg bg-subtle border border-border-strong text-xs text-foreground"
          >
            <option value={3}>3 Questions</option>
            <option value={5}>5 Questions</option>
            <option value={8}>8 Questions</option>
          </select>

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateQuiz}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[#fdfaf5] disabled:opacity-60 text-xs font-medium text-[#fdfaf5] cursor-pointer transition-colors"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : questions.length > 0 ? (
              <RotateCcw className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {loading
              ? "Generating..."
              : questions.length > 0
              ? "New Quiz"
              : "Start AI Quiz"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error)]/30 text-xs text-[var(--status-error)]">
          {error}
        </div>
      )}

      {questions.length === 0 && !loading && (
        <p className="text-sm text-muted">
          Test your understanding with AI-generated multiple-choice questions, code-output challenges, and instant explanations.
        </p>
      )}

      {questions.length > 0 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-subtle border border-border-subtle text-xs text-secondary">
            <span>
              Answered: <strong className="text-foreground">{answeredCount}</strong> /{" "}
              {questions.length}
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-muted">
                <Clock className="h-3.5 w-3.5" />
                {formatTime(elapsedSeconds)}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-subtle text-[11px] text-[var(--accent-primary)]">
                {provider === "fallback" ? "Practice Bank" : provider.toUpperCase()}
              </span>
            </div>
          </div>

          {submitted && scoreResult && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-[var(--accent-glow)] to-[var(--status-success-bg)] border border-[var(--status-success)]/30 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Award className="h-8 w-8 text-[var(--status-success)] shrink-0" />
                <div>
                  <div className="text-base font-bold text-foreground">
                    Score: {scoreResult.score}% ({scoreResult.correctCount}/
                    {scoreResult.totalQuestions} correct)
                  </div>
                  <div className="text-xs text-secondary">
                    Completed in {formatTime(elapsedSeconds)} • Saved to your Quiz History
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGenerateQuiz}
                className="px-3 py-1.5 rounded-lg bg-surface hover:bg-subtle border border-border-strong text-xs text-foreground cursor-pointer"
              >
                Try Another Set
              </button>
            </div>
          )}

          <div className="space-y-4">
            {questions.map((q, qIdx) => {
              const selected = answers[qIdx];
              return (
                <div
                  key={qIdx}
                  className="p-4 rounded-xl bg-subtle border border-border-subtle space-y-3"
                >
                  <div className="text-sm font-medium text-foreground">
                    <span className="text-[var(--accent-primary)] mr-2">Q{qIdx + 1}.</span>
                    {q.question}
                  </div>

                  {q.codeSnippet && (
                    <pre className="p-3 rounded-lg bg-surface border border-border-subtle text-xs font-mono text-[var(--status-success)] overflow-x-auto">
                      <code>{q.codeSnippet}</code>
                    </pre>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selected === optIdx;
                      const isCorrect = q.correctIndex === optIdx;

                      let btnStyle =
                        "bg-surface/90 border-border-subtle text-secondary hover:border-[var(--accent-primary)]/60";
                      if (!submitted && isSelected) {
                        btnStyle =
                          "bg-[var(--accent-primary)]/20 border-indigo-400 text-white";
                      } else if (submitted && isCorrect) {
                        btnStyle =
                          "bg-emerald-500/20 border-emerald-400 text-emerald-200";
                      } else if (submitted && isSelected && !isCorrect) {
                        btnStyle =
                          "bg-rose-500/20 border-rose-400 text-rose-200";
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                          }
                          className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 text-[var(--status-success)] shrink-0" />
                          )}
                          {submitted && isSelected && !isCorrect && (
                            <XCircle className="h-4 w-4 text-[var(--status-error)] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="p-3 rounded-lg bg-surface border border-border-subtle text-xs text-secondary">
                      <strong className="text-[var(--accent-primary)]">Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={submitting || answeredCount === 0}
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 text-sm font-medium text-white cursor-pointer transition-colors"
              >
                {submitting ? "Grading..." : "Submit & Grade Quiz"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
