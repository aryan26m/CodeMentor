"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Editor from "@monaco-editor/react";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { TutorDrawer } from "@/components/TutorDrawer";
import {
  Bot,
  CheckCircle2,
  Clock,
  Flag,
  History,
  Play,
  RotateCcw,
  Send,
  Sun,
  Moon,
  XCircle,
} from "lucide-react";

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

  const [exercise, setExercise] = useState<ExerciseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>("python");
  const [code, setCode] = useState("");
  const [theme, setTheme] = useState<"vs-dark" | "light">("vs-dark");
  const [fontSize, setFontSize] = useState(14);
  const [draftStatus, setDraftStatus] = useState<"saved" | "saving" | "">("");

  const [leftTab, setLeftTab] = useState<"problem" | "history">("problem");
  const [history, setHistory] = useState<SubmissionHistoryItem[]>([]);

  const [customStdin, setCustomStdin] = useState("");
  const [useCustomStdin, setUseCustomStdin] = useState(false);

  const [running, setRunning] = useState(false);
  const [execError, setExecError] = useState("");
  const [verdict, setVerdict] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [results, setResults] = useState<TestResult[]>([]);

  const [showReport, setShowReport] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportMsg, setReportMsg] = useState("");

  const [showTutor, setShowTutor] = useState(false);
  const [autoExplainTrigger, setAutoExplainTrigger] = useState(0);

  const lastActivityRef = useRef<number>(0);

  useEffect(() => {
    lastActivityRef.current = Date.now();
  }, []);

  useEffect(() => {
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
  useEffect(() => {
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
  useEffect(() => {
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

  // Active time tracking heartbeat (every 30s, pauses after 2 min of inactivity)
  useEffect(() => {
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

  async function loadHistory() {
    if (!exercise) return;
    const res = await fetch(`/api/submissions?exerciseId=${exercise.id}`);
    if (res.ok) {
      const data = await res.json();
      setHistory(data.submissions ?? []);
    }
  }

  async function handleRun() {
    if (!exercise) return;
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
  }

  async function handleSubmit() {
    if (!exercise) return;
    setRunning(true);
    setExecError("");
    setVerdict(null);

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
  }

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
    }
  }

  if (loading) {
    return (
      <main className="p-8 text-slate-400">Loading coding workspace...</main>
    );
  }

  if (!exercise) {
    return (
      <main className="p-8 text-rose-400">Exercise not found or unpublished.</main>
    );
  }

  return (
    <main
      className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-57px)] overflow-hidden"
      onMouseMove={() => {
        lastActivityRef.current = Date.now();
      }}
      onKeyDown={() => {
        lastActivityRef.current = Date.now();
      }}
    >
      {/* Left Pane: Problem Description & Submission History */}
      <section className="lg:w-5/12 border-r border-slate-800 flex flex-col overflow-hidden bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLeftTab("problem")}
              className={`px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                leftTab === "problem"
                  ? "bg-indigo-500/20 text-indigo-300"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Problem
            </button>
            <button
              type="button"
              onClick={() => {
                setLeftTab("history");
                loadHistory();
              }}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                leftTab === "history"
                  ? "bg-indigo-500/20 text-indigo-300"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Submissions
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowReport(!showReport)}
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-amber-300 cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" />
            Report
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {showReport && (
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-700 space-y-2">
              <p className="text-xs font-semibold text-white">
                Report a problem with this exercise
              </p>
              <textarea
                rows={2}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Describe the issue..."
                className="w-full p-2 rounded bg-slate-950 border border-slate-700 text-xs text-white"
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleReportSubmit}
                  className="px-3 py-1 rounded bg-amber-500 text-slate-950 text-xs font-medium cursor-pointer"
                >
                  Send Report
                </button>
                {reportMsg && (
                  <span className="text-xs text-emerald-400">{reportMsg}</span>
                )}
              </div>
            </div>
          )}

          {leftTab === "problem" ? (
            <>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                    {exercise.difficulty}
                  </span>
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {exercise.limits.timeLimitMs}ms
                    · {exercise.limits.memoryLimitMb}MB
                  </span>
                </div>
                <h1 className="text-xl font-bold text-white">{exercise.title}</h1>
              </div>

              <MarkdownRenderer content={exercise.description} />

              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-white">
                  Sample Test Cases ({exercise.visibleTestCases.length} visible,{" "}
                  {exercise.totalTestCount} total)
                </h2>
                {exercise.visibleTestCases.map((tc, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-mono space-y-1"
                  >
                    <div>
                      <span className="text-slate-400">Input: </span>
                      <span className="text-slate-200 whitespace-pre-wrap">
                        {tc.input || "(empty)"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Expected: </span>
                      <span className="text-emerald-300 whitespace-pre-wrap">
                        {tc.expectedOutput}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-slate-400">No submissions yet.</p>
              ) : (
                history.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <span
                        className={`text-xs font-semibold ${
                          sub.verdict === "PASSED"
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {sub.verdict}
                      </span>
                      <span className="text-xs text-slate-400 ml-2">
                        {sub.score}% · {sub.language} · {sub.timeMs}ms
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLanguage(sub.language);
                        setCode(sub.code);
                      }}
                      className="text-xs text-indigo-400 hover:underline cursor-pointer"
                    >
                      Load Code
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* Right Pane: Monaco Editor + Output Console */}
      <section className="lg:w-7/12 flex flex-col overflow-hidden bg-slate-900">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="Select programming language"
              className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-white"
            >
              <option value="python">Python 3</option>
              <option value="javascript">JavaScript (Node)</option>
              <option value="cpp">C++ 17</option>
              <option value="java">Java 21</option>
            </select>

            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              aria-label="Editor font size"
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-slate-300"
            >
              {[12, 14, 16, 18].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}px
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setTheme(theme === "vs-dark" ? "light" : "vs-dark")
              }
              className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Toggle editor theme"
            >
              {theme === "vs-dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setCode(
                  exercise.starterCode?.[language] ?? DEFAULT_STARTER[language]
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>

            {draftStatus && (
              <span className="text-[11px] text-slate-500">
                {draftStatus === "saving" ? "Saving..." : "Draft saved"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRun}
              disabled={running}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 text-emerald-400" />
              Run
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={running}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-xs font-semibold text-slate-950 cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {running ? "Running..." : "Submit"}
            </button>
            <button
              type="button"
              onClick={() => setShowTutor((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                showTutor
                  ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-200"
                  : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white"
              }`}
            >
              <Bot className="h-3.5 w-3.5 text-indigo-400" />
              AI Tutor
            </button>
          </div>
        </div>

        {/* Monaco Editor */}
        <div className="flex-1 min-h-0">
          <Editor
            height="100%"
            language={MONACO_LANG[language]}
            theme={theme}
            value={code}
            onChange={(val) => setCode(val ?? "")}
            options={{
              fontSize,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>

        {/* Bottom Results / Custom Stdin Console */}
        <div className="h-56 border-t border-slate-800 bg-slate-950 flex flex-col overflow-hidden">
          <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-slate-300">
                Test Results
              </span>
              {verdict && (
                <span
                  className={`font-semibold ${
                    verdict === "PASSED" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {verdict} ({score ?? 0}%)
                </span>
              )}
              {verdict && verdict !== "PASSED" && (
                <button
                  type="button"
                  onClick={() => {
                    setShowTutor(true);
                    setAutoExplainTrigger((c) => c + 1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/30 cursor-pointer"
                >
                  <Bot className="h-3 w-3" />
                  Why did this fail?
                </button>
              )}
            </div>
            <label className="flex items-center gap-1.5 text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomStdin}
                onChange={(e) => setUseCustomStdin(e.target.checked)}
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
                className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white mb-2"
              />
            )}

            {execError && (
              <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300">
                {execError}
              </div>
            )}

            {results.map((r) => (
              <div
                key={r.testCaseIndex}
                className="p-2.5 rounded bg-slate-900/70 border border-slate-800 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    {r.verdict === "PASSED" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-rose-400" />
                    )}
                    <span>
                      Test #{r.testCaseIndex + 1}{" "}
                      {r.isHidden ? "(Hidden)" : ""} — {r.verdict}
                    </span>
                  </span>
                  <span className="text-slate-500">{r.timeMs}ms</span>
                </div>
                {!r.isHidden && r.verdict !== "PASSED" && (
                  <div className="text-slate-400 pl-5 space-y-0.5">
                    {r.stdout !== undefined && (
                      <div>Got: {r.stdout || "(empty)"}</div>
                    )}
                    {r.expectedOutput !== undefined && (
                      <div>Expected: {r.expectedOutput}</div>
                    )}
                    {r.stderr && (
                      <div className="text-rose-300">Error: {r.stderr}</div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {!execError && results.length === 0 && (
              <p className="text-slate-500">
                Click Run to test against sample cases, or Submit to evaluate all
                tests.
              </p>
            )}
          </div>
        </div>
      </section>

      {showTutor && (
        <aside className="lg:w-96 h-96 lg:h-auto shrink-0">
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
