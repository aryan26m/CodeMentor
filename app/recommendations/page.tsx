"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Sparkles } from "lucide-react";

interface RecommendationItem {
  type: string;
  title: string;
  href: string;
  reasonText: string;
}

const QUIZ_QUESTIONS = [
  {
    q: "1. Have you written loops and functions in any language before?",
    options: [
      { label: "No, I am brand new to coding", track: "python" },
      { label: "Yes, a little bit in web/JS", track: "js" },
      { label: "Yes, I am comfortable and want algorithms", track: "dsa" },
    ],
  },
  {
    q: "2. What is the output of `len([1, 2, 3])` in Python?",
    options: [
      { label: "3", track: "dsa" },
      { label: "2", track: "python" },
      { label: "Not sure", track: "python" },
    ],
  },
  {
    q: "3. Which goal excites you most right now?",
    options: [
      { label: "Backend / Data Science / Automation", track: "python" },
      { label: "Interactive Web Development", track: "js" },
      { label: "Coding Interviews & Data Structures", track: "dsa" },
    ],
  },
  {
    q: "4. What is the time complexity of Binary Search?",
    options: [
      { label: "O(log n)", track: "dsa" },
      { label: "O(n)", track: "python" },
      { label: "Not sure", track: "js" },
    ],
  },
  {
    q: "5. Which syntax looks most familiar?",
    options: [
      { label: "def solve(x): return x * 2", track: "python" },
      { label: "const solve = (x) => x * 2;", track: "js" },
      { label: "Both — show me harder problems", track: "dsa" },
    ],
  },
];

export default function RecommendationsPage() {
  const [recs, setRecs] = useState<RecommendationItem[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizResult, setQuizResult] = useState<{
    title: string;
    slug: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/recommendations")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setRecs(data?.recommendations ?? []))
      .catch(() => {});
  }, []);

  function handleQuizSubmit() {
    const counts = { python: 0, js: 0, dsa: 0 };
    Object.values(answers).forEach((t) => {
      if (t in counts) counts[t as keyof typeof counts] += 1;
    });

    if (counts.dsa >= 3) {
      setQuizResult({ title: "Data Structures", slug: "data-structures" });
    } else if (counts.js > counts.python) {
      setQuizResult({ title: "JavaScript Basics", slug: "javascript-basics" });
    } else {
      setQuizResult({
        title: "Python Fundamentals",
        slug: "python-fundamentals",
      });
    }
  }

  return (
    <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <Compass className="h-7 w-7 text-indigo-400" />
          Recommended Next Steps
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Transparent rule-based recommendations driven by your mastery, attempts, and mistake patterns.
        </p>
      </div>

      {recs.length === 0 ? (
        <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-sm text-slate-400">
          No specific alerts right now — explore any course or take the placement quiz below!
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {recs.map((rec, i) => (
            <Link
              key={i}
              href={rec.href}
              className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-indigo-500/50 transition-colors"
            >
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300">
                {rec.type.replace(/_/g, " ")}
              </span>
              <h2 className="font-semibold text-white mt-2">{rec.title}</h2>
              <p className="text-xs text-slate-400 mt-1.5">
                <strong className="text-slate-300">Why?</strong> {rec.reasonText}
              </p>
            </Link>
          ))}
        </div>
      )}

      <section
        id="placement-quiz"
        className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-emerald-400" />
          <h2 className="text-xl font-semibold text-white">
            5-Question Placement Quiz
          </h2>
        </div>

        <div className="space-y-4">
          {QUIZ_QUESTIONS.map((item, idx) => (
            <div key={idx} className="space-y-2">
              <p className="text-sm font-medium text-slate-200">{item.q}</p>
              <div className="flex flex-wrap gap-2">
                {item.options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => setAnswers({ ...answers, [idx]: opt.track })}
                    className={`px-3 py-1.5 rounded-lg text-xs border cursor-pointer ${
                      answers[idx] === opt.track
                        ? "bg-indigo-500/20 border-indigo-500 text-indigo-200"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleQuizSubmit}
          className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm cursor-pointer"
        >
          Get Starting Course
        </button>

        {quizResult && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-300">Recommended Course</p>
              <p className="text-lg font-bold text-white">{quizResult.title}</p>
            </div>
            <Link
              href={`/courses/${quizResult.slug}`}
              className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-xs"
            >
              Open Course →
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
