"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, PlayCircle, Search, Tag } from "lucide-react";
import { CourseVideoLibrary } from "@/components/CourseVideoLibrary";

interface CourseSummary {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  tags: string[];
  topicCount: number;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  BEGINNER: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  INTERMEDIATE: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  ADVANCED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (difficulty) params.set("difficulty", difficulty);
    if (selectedTag) params.set("tag", selectedTag);

    fetch(`/api/courses?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setCourses(data.courses ?? []);
        if (data.tags) setTags(data.tags);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, difficulty, selectedTag]);

  return (
    <main className="max-w-6xl w-full mx-auto px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Course Catalogue</h1>
          <p className="text-slate-400 mt-1">
            Structured programming paths with interactive lessons and sandboxed coding exercises.
          </p>
        </div>
        <a
          href="#video-lectures"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-sm font-medium text-indigo-300 hover:bg-indigo-500/25 transition-colors"
        >
          <PlayCircle className="h-4 w-4" />
          Browse Video Lectures
        </a>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses by title, topic, or tag..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          aria-label="Filter by difficulty"
          className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Difficulties</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <Tag className="h-3.5 w-3.5 text-slate-500" />
          <button
            type="button"
            onClick={() => setSelectedTag("")}
            className={`px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
              selectedTag === ""
                ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            All Tags
          </button>
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTag(selectedTag === t ? "" : t)}
              className={`px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                selectedTag === t
                  ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-slate-900/50 border border-slate-800 text-slate-400">
          No courses match your filters. Try clearing your search or run{" "}
          <code className="text-indigo-300">npm run seed</code> to populate starter courses.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.slug}`}
              className="flex flex-col justify-between p-6 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-indigo-500/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      DIFFICULTY_COLORS[course.difficulty] ?? ""
                    }`}
                  >
                    {course.difficulty}
                  </span>
                  <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {course.topicCount} topics
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-white mb-2">
                  {course.title}
                </h2>
                <p className="text-sm text-slate-400 line-clamp-3">
                  {course.description}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                {course.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-xs text-slate-400"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}

      <div id="video-lectures" className="mt-12 scroll-mt-24">
        <CourseVideoLibrary />
      </div>
    </main>
  );
}
