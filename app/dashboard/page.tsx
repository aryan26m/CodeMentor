"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Award, BookOpen, Compass, Flame, HelpCircle, Sparkles, Target, Timer } from "lucide-react";

interface LearnerDashboardData {
  summary: {
    coursesEnrolled: number;
    exercisesSolved: number;
    overallAccuracy: number;
    totalActiveMinutes: number;
    currentStreak: number;
    longestStreak: number;
  };
  topicStats: {
    topicId: string;
    topic: string;
    mastery: number;
    accuracy: number;
  }[];
  weakTopics: { topicId: string; topic: string; mastery: number }[];
  difficultyBreakdown: { name: string; value: number }[];
  activityDays: { date: string; count: number }[];
  recentSubmissions: {
    id: string;
    exerciseId: string;
    exerciseTitle: string;
    language: string;
    verdict: string;
    score: number;
  }[];
  badges: { code: string; name: string; description: string }[];
}

interface RecommendationItem {
  type: string;
  title: string;
  href: string;
  reasonText: string;
}

const DONUT_COLORS = ["#10b981", "#f59e0b", "#f43f5e"];

export default function LearnerDashboardPage() {
  const [data, setData] = useState<LearnerDashboardData | null>(null);
  const [recs, setRecs] = useState<RecommendationItem[]>([]);
  const [studyStats, setStudyStats] = useState({
    notesCount: 0,
    quizzesCount: 0,
    quizAvg: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/dashboard/learner").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/recommendations").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/study/notes").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/study/quiz").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([dash, recData, notesData, quizData]) => {
        if (!active) return;
        setData(dash);
        setRecs(recData?.recommendations ?? []);
        setStudyStats({
          notesCount: notesData?.notes?.length ?? 0,
          quizzesCount: quizData?.stats?.totalAttempts ?? 0,
          quizAvg: quizData?.stats?.averageScore ?? 0,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="max-w-6xl w-full mx-auto px-6 py-10 space-y-6">
        <div className="h-28 rounded-xl bg-slate-900/60 animate-pulse" />
        <div className="h-64 rounded-xl bg-slate-900/60 animate-pulse" />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-12 text-slate-400">
        Sign in to view your dashboard.
      </main>
    );
  }

  return (
    <main className="max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Your Progress</h1>
          <p className="text-sm text-slate-400">
            Mastery, accuracy, streaks, and personalized next steps.
          </p>
        </div>
        <Link
          href="/recommendations"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium"
        >
          <Compass className="h-4 w-4" />
          All Recommendations
        </Link>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400">Courses Enrolled</p>
          <p className="text-2xl font-bold text-white mt-1">
            {data.summary.coursesEnrolled}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400">Exercises Solved</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {data.summary.exercisesSolved}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Target className="h-3.5 w-3.5 text-indigo-400" /> Accuracy
          </p>
          <p className="text-2xl font-bold text-white mt-1">
            {data.summary.overallAccuracy}%
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Timer className="h-3.5 w-3.5 text-sky-400" /> Active Time
          </p>
          <p className="text-2xl font-bold text-white mt-1">
            {data.summary.totalActiveMinutes}m
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-amber-400" /> Streak
          </p>
          <p className="text-2xl font-bold text-amber-300 mt-1">
            {data.summary.currentStreak}d{" "}
            <span className="text-xs text-slate-500 font-normal">
              (best {data.summary.longestStreak}d)
            </span>
          </p>
        </div>
      </div>

      {/* AI Study Hub Banner */}
      <section className="p-5 rounded-xl bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-emerald-950/40 border border-indigo-500/30 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            AI Study Hub
          </div>
          <div className="text-sm text-slate-200">
            Saved Lecture Notes: <strong className="text-white">{studyStats.notesCount}</strong> • Quizzes Taken:{" "}
            <strong className="text-white">{studyStats.quizzesCount}</strong>{" "}
            {studyStats.quizzesCount > 0 && (
              <span className="text-emerald-300">({studyStats.quizAvg}% avg)</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/study?tab=notes"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-xs font-medium text-white transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Lecture Notes
          </Link>
          <Link
            href="/study?tab=quiz"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-xs font-medium text-slate-950 transition-colors"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Take AI Quiz
          </Link>
          <Link
            href="/study?tab=flashcards"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
          >
            Flashcards & Big-O
          </Link>
        </div>
      </section>

      {/* Up Next Recommendations */}
      {recs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-400" /> Up Next for You
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recs.slice(0, 3).map((rec, i) => (
              <Link
                key={i}
                href={rec.href}
                className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300">
                    {rec.type.replace(/_/g, " ")}
                  </span>
                  <h3 className="font-semibold text-white mt-2">{rec.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5">
                    <strong className="text-slate-300">Why?</strong>{" "}
                    {rec.reasonText}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-xl bg-slate-900/70 border border-slate-800">
          <h2 className="text-sm font-semibold text-white mb-4">
            Accuracy per Topic (%)
          </h2>
          {data.topicStats.length === 0 ? (
            <p className="text-xs text-slate-500 py-16 text-center">
              Submit exercises to see topic accuracy charts.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topicStats}>
                  <XAxis dataKey="topic" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
          <h2 className="text-sm font-semibold text-white mb-4">
            Difficulty Solved
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.difficultyBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {data.difficultyBreakdown.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Topic Mastery Radar + Activity Heatmap */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
          <h2 className="text-sm font-semibold text-white mb-4">
            Topic Mastery Radar
          </h2>
          {data.topicStats.length < 3 ? (
            <p className="text-xs text-slate-500 py-16 text-center">
              Practise across 3+ topics to unlock the mastery radar.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={data.topicStats}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="topic" stroke="#94a3b8" fontSize={11} />
                  <Radar
                    dataKey="mastery"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.3}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h2 className="text-sm font-semibold text-white">
            35-Day Activity Heatmap
          </h2>
          <div className="grid grid-cols-7 gap-2">
            {data.activityDays.map((d) => (
              <div
                key={d.date}
                title={`${d.date}: ${d.count} submissions`}
                className={`h-8 rounded flex items-center justify-center text-[10px] font-mono ${
                  d.count === 0
                    ? "bg-slate-950 border border-slate-800 text-slate-600"
                    : d.count <= 2
                    ? "bg-emerald-900/60 border border-emerald-700 text-emerald-200"
                    : "bg-emerald-500 text-slate-950 font-semibold"
                }`}
              >
                {d.count > 0 ? d.count : ""}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Badges & Recent Submissions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" /> Earned Badges
          </h2>
          {data.badges.length === 0 ? (
            <p className="text-xs text-slate-500">
              Solve your first exercise to unlock your first badge!
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {data.badges.map((b) => (
                <div
                  key={b.code}
                  className="p-3 rounded-lg bg-slate-950 border border-amber-500/30"
                >
                  <p className="text-sm font-semibold text-amber-300">{b.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {b.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h2 className="text-sm font-semibold text-white">
            Recent Submissions
          </h2>
          {data.recentSubmissions.length === 0 ? (
            <p className="text-xs text-slate-500">No submissions yet.</p>
          ) : (
            <div className="space-y-2">
              {data.recentSubmissions.map((s) => (
                <Link
                  key={s.id}
                  href={`/practice/${s.exerciseId}`}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs"
                >
                  <span className="text-slate-200">{s.exerciseTitle}</span>
                  <span
                    className={
                      s.verdict === "PASSED"
                        ? "text-emerald-400 font-semibold"
                        : "text-rose-400 font-semibold"
                    }
                  >
                    {s.verdict} ({s.score}%)
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
