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
} from "recharts";
import { Download } from "lucide-react";

interface AdminAnalyticsData {
  users: { totalLearners: number; active7d: number; active30d: number };
  submissionsPerDay: { date: string; total: number; passed: number }[];
  exercises: {
    exerciseId: string;
    title: string;
    difficulty: string;
    totalSubmissions: number;
    passRate: number;
  }[];
  mistakeCategories: { category: string; count: number }[];
  ai: {
    thumbsUpRatio: number | null;
    upCount: number;
    downCount: number;
    avgHintsPerTopic: number;
  };
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/admin")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => setData(res));
  }, []);

  if (!data) {
    return (
      <main className="max-w-6xl mx-auto px-6 py-10 text-slate-400">
        Loading admin analytics...
      </main>
    );
  }

  return (
    <main className="max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Platform Analytics</h1>
          <p className="text-sm text-slate-400">
            MongoDB aggregation metrics across learners, exercises, and AI Tutor.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/api/dashboard/admin?format=csv"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
          <Link href="/admin" className="text-sm text-slate-400 hover:text-white">
            ← Admin Home
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400">Total Learners</p>
          <p className="text-2xl font-bold text-white mt-1">
            {data.users.totalLearners}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400">Active (7d / 30d)</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {data.users.active7d} / {data.users.active30d}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400">AI Thumbs-Up Ratio</p>
          <p className="text-2xl font-bold text-indigo-300 mt-1">
            {data.ai.thumbsUpRatio !== null ? `${data.ai.thumbsUpRatio}%` : "N/A"}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <p className="text-xs text-slate-400">Avg Hints / Topic</p>
          <p className="text-2xl font-bold text-amber-300 mt-1">
            {data.ai.avgHintsPerTopic}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
          <h2 className="text-sm font-semibold text-white mb-4">
            Submissions per Day (30d)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.submissionsPerDay}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="passed" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h2 className="text-sm font-semibold text-white">
            Most-Asked Tutor Mistake Categories
          </h2>
          {data.mistakeCategories.length === 0 ? (
            <p className="text-xs text-slate-500">No AI interactions yet.</p>
          ) : (
            <div className="space-y-2">
              {data.mistakeCategories.map((m) => (
                <div
                  key={m.category}
                  className="flex items-center justify-between p-2.5 rounded bg-slate-950 border border-slate-800 text-xs"
                >
                  <span className="text-slate-200">{m.category}</span>
                  <span className="text-indigo-300 font-semibold">{m.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
        <h2 className="text-sm font-semibold text-white mb-4">
          Exercise Pass Rates (Hardest First)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2">Exercise</th>
                <th className="py-2">Difficulty</th>
                <th className="py-2">Submissions</th>
                <th className="py-2">Pass Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.exercises.map((ex) => (
                <tr key={ex.exerciseId}>
                  <td className="py-2.5 text-white">{ex.title}</td>
                  <td className="py-2.5 text-slate-400">{ex.difficulty}</td>
                  <td className="py-2.5 text-slate-300">
                    {ex.totalSubmissions}
                  </td>
                  <td className="py-2.5 font-semibold text-emerald-400">
                    {ex.passRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
