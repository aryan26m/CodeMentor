"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  ListVideo,
  Play,
  Search,
  Video,
} from "lucide-react";
import {
  CURATED_VIDEO_LECTURES,
  VIDEO_TOPIC_CATEGORIES,
  type VideoLecture,
  type VideoTopicCategory,
} from "@/lib/video-lectures";
import { VideoLecturePlayer } from "@/components/VideoLecturePlayer";

interface CourseVideoLibraryProps {
  lectures?: VideoLecture[];
  title?: string;
  subtitle?: string;
  showTopicFilter?: boolean;
  showCourseLinks?: boolean;
  compact?: boolean;
}

const COURSE_LABELS: Record<string, string> = {
  "python-fundamentals": "Python Fundamentals",
  "data-structures": "Data Structures",
  "javascript-basics": "JavaScript Basics",
};

export function CourseVideoLibrary({
  lectures = CURATED_VIDEO_LECTURES,
  title = "Video Lectures & Curated Playlists",
  subtitle = "Pick a topic you want to learn and watch curated YouTube lectures directly in the embedded player.",
  showTopicFilter = true,
  showCourseLinks = true,
  compact = false,
}: CourseVideoLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<VideoTopicCategory | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLectureId, setActiveLectureId] = useState<string>(
    lectures[0]?.id ?? ""
  );

  const availableCategories = useMemo(() => {
    const present = new Set(lectures.map((l) => l.category));
    return VIDEO_TOPIC_CATEGORIES.filter((c) => present.has(c));
  }, [lectures]);

  const filteredLectures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lectures.filter((lecture) => {
      if (selectedCategory !== "ALL" && lecture.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        lecture.title.toLowerCase().includes(q) ||
        lecture.channel.toLowerCase().includes(q) ||
        lecture.description.toLowerCase().includes(q) ||
        lecture.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [lectures, selectedCategory, searchQuery]);

  const activeLecture = useMemo(() => {
    return (
      filteredLectures.find((l) => l.id === activeLectureId) ??
      filteredLectures[0] ??
      lectures[0] ??
      null
    );
  }, [filteredLectures, activeLectureId, lectures]);

  if (lectures.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={title}
      className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 sm:p-7 space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-1">
            <Video className="h-4 w-4 text-rose-400" />
            Interactive Video Hub
          </div>
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">{subtitle}</p>
        </div>

        <a
          href="https://benthecoder.github.io/yt-channels-DS-AI-ML-CS/#/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
        >
          Curated Directory Reference
          <ExternalLink className="h-3.5 w-3.5 text-indigo-400" />
        </a>
      </div>

      {showTopicFilter && (
        <div className="space-y-3">
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-2.5" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic (e.g. Python, Neural Networks, SQL, Trees)..."
              aria-label="Search video lectures by topic"
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              All Topics ({lectures.length})
            </button>
            {availableCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === category ? "ALL" : category
                  )
                }
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  selectedCategory === category
                    ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      {filteredLectures.length === 0 ? (
        <div className="p-8 text-center rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-400">
          No video lectures match your topic filter. Try clearing the search or selecting another topic.
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {activeLecture && (
              <VideoLecturePlayer lecture={activeLecture} compact={compact} />
            )}

            {showCourseLinks && activeLecture && activeLecture.courseSlugs.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25">
                <span className="text-xs text-indigo-200">
                  Pair this lecture with hands-on coding exercises:
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeLecture.courseSlugs.map((slug) => (
                    <Link
                      key={slug}
                      href={`/courses/${slug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-xs font-medium text-white transition-colors"
                    >
                      {COURSE_LABELS[slug] ?? slug}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1 pb-1">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ListVideo className="h-3.5 w-3.5 text-indigo-400" />
                Select a Lecture ({filteredLectures.length})
              </span>
              <span>Click to play</span>
            </div>

            {filteredLectures.map((lecture) => {
              const isSelected = activeLecture?.id === lecture.id;
              return (
                <button
                  key={lecture.id}
                  type="button"
                  onClick={() => setActiveLectureId(lecture.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-indigo-500/15 border-indigo-500/60 shadow-sm"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-indigo-300">
                          {lecture.channel}
                        </span>
                        <span className="text-[11px] text-slate-500">•</span>
                        <span className="text-[11px] text-slate-400">
                          {lecture.durationLabel}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-white leading-snug line-clamp-2">
                        {lecture.title}
                      </p>
                      <p className="text-xs text-slate-400 line-clamp-1">
                        {lecture.category}
                      </p>
                    </div>

                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-indigo-500 text-white"
                          : "bg-slate-900 text-slate-400 border border-slate-800"
                      }`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
