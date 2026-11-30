"use client";

import * as React from "react";
import Link from "next/link";
import { Compass, Sparkles } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  MotionPage,
  PageContainer,
  SectionHeader,
} from "@/components/ui";
import { cn } from "@/lib/utils";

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
    q: "2. What is the output of len([1, 2, 3]) in Python?",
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
  const [recs, setRecs] = React.useState<RecommendationItem[]>([]);
  const [answers, setAnswers] = React.useState<Record<number, string>>({});
  const [quizResult, setQuizResult] = React.useState<{
    title: string;
    slug: string;
  } | null>(null);

  React.useEffect(() => {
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
    <MotionPage>
      <PageContainer padding="md" className="space-y-10">
        <SectionHeader
          title="Recommended Next Steps"
          subtitle="Transparent rule-based recommendations driven by your mastery, attempts, and mistake patterns."
          badge={
            <Badge variant="primary">
              <Compass className="h-3.5 w-3.5" />
              Adaptive Engine
            </Badge>
          }
        />

        {recs.length === 0 ? (
          <EmptyState
            icon={<Compass className="h-5 w-5" />}
            title="No specific alerts right now"
            description="Explore any course or take the quick placement quiz below to get a personalized track."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
            {recs.map((rec, i) => (
              <Link key={i} href={rec.href} className="block h-full">
                <Card interactive className="h-full">
                  <CardHeader>
                    <Badge variant="primary" className="w-fit text-[10px]">
                      {rec.type.replace(/_/g, " ")}
                    </Badge>
                    <CardTitle className="text-base pt-1">{rec.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-muted leading-relaxed">
                      <strong className="text-secondary">Why?</strong>{" "}
                      {rec.reasonText}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Placement Quiz */}
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              Quick Placement Quiz
            </h2>
            <p className="text-sm text-muted">
              Not sure where to start? Answer 5 quick questions and we&apos;ll
              recommend your starting track.
            </p>
          </div>

          <div className="space-y-5">
            {QUIZ_QUESTIONS.map((item, idx) => (
              <div key={idx} className="space-y-2.5">
                <p className="text-sm font-medium text-foreground">{item.q}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {item.options.map((opt) => {
                    const selected = answers[idx] === opt.track;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [idx]: opt.track }))
                        }
                        className={cn(
                          "p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer",
                          selected
                            ? "bg-indigo-500/15 border-indigo-500/50 text-foreground font-medium"
                            : "bg-subtle/50 border-border-subtle text-secondary hover:border-border-strong"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button variant="primary" onClick={handleQuizSubmit}>
              Get Recommendation
            </Button>

            {quizResult && (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm">
                <span className="text-emerald-500 font-medium">
                  Recommended Track: {quizResult.title}
                </span>
                <Link
                  href={`/courses/${quizResult.slug}`}
                  className="text-xs font-semibold text-indigo-400 hover:underline"
                >
                  Open Course →
                </Link>
              </div>
            )}
          </div>
        </Card>
      </PageContainer>
    </MotionPage>
  );
}
