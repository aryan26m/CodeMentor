"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Bot,
  CheckCircle2,
  ExternalLink,
  ListVideo,
  Play,
  Search,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import {
  CURATED_VIDEO_LECTURES,
  VIDEO_TOPIC_CATEGORIES,
  type VideoLecture,
  type VideoTopicCategory,
} from "@/lib/video-lectures";
import { VideoLecturePlayer } from "@/components/VideoLecturePlayer";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  SectionHeader,
} from "@/components/ui";
import { MOTION_TIMING } from "@/lib/motion";
import { cn } from "@/lib/utils";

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
  subtitle = "Pick a topic and watch curated lectures in a 16:9 player alongside an aligned playlist.",
  showTopicFilter = true,
  showCourseLinks = true,
  compact = false,
}: CourseVideoLibraryProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<
    VideoTopicCategory | "ALL"
  >("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeLectureId, setActiveLectureId] = React.useState<string>(
    lectures[0]?.id ?? ""
  );
  const [watchedIds, setWatchedIds] = React.useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("cm_watched_videos");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [savedIds, setSavedIds] = React.useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("cm_saved_videos");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const availableCategories = React.useMemo(() => {
    const present = new Set(lectures.map((l) => l.category));
    return VIDEO_TOPIC_CATEGORIES.filter((c) => present.has(c));
  }, [lectures]);

  const filteredLectures = React.useMemo(() => {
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

  const activeLecture = React.useMemo(() => {
    return (
      filteredLectures.find((l) => l.id === activeLectureId) ??
      filteredLectures[0] ??
      lectures[0] ??
      null
    );
  }, [filteredLectures, activeLectureId, lectures]);

  function toggleWatched(id: string) {
    setWatchedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("cm_watched_videos", JSON.stringify(next));
      } catch {}
      return next;
    });
    toast.success("Updated watch progress");
  }

  function toggleSaved(id: string) {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("cm_saved_videos", JSON.stringify(next));
      } catch {}
      toast(exists ? "Removed video bookmark" : "Bookmarked lecture");
      return next;
    });
  }

  if (lectures.length === 0) return null;

  return (
    <Card className="p-6 sm:p-8 space-y-6">
      <SectionHeader
        as="h2"
        title={title}
        subtitle={subtitle}
        badge={
          <Badge variant="info">
            <Video className="h-3.5 w-3.5" />
            Interactive Hub
          </Badge>
        }
        action={
          <a
            href="https://benthecoder.github.io/yt-channels-DS-AI-ML-CS/#/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="secondary" size="sm">
              Curated Directory
              <ExternalLink className="h-3.5 w-3.5 text-indigo-400" />
            </Button>
          </a>
        }
      />

      {showTopicFilter && (
        <div className="space-y-3">
          <div className="max-w-md">
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic (e.g. Python, Neural Networks, SQL, Trees)..."
              aria-label="Search video lectures by topic"
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(["ALL", ...availableCategories] as const).map((category) => {
              const active = selectedCategory === category;
              const label =
                category === "ALL"
                  ? `All Topics (${lectures.length})`
                  : category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(
                      active && category !== "ALL" ? "ALL" : category
                    )
                  }
                  className={cn(
                    "relative shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
                    active
                      ? "border-indigo-500/40 text-indigo-500 dark:text-indigo-300"
                      : "border-border-subtle bg-subtle text-muted hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="video-topic-pill"
                      transition={MOTION_TIMING.snappySpring}
                      className="absolute inset-0 -z-10 rounded-full bg-indigo-500/15"
                    />
                  )}
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {filteredLectures.length === 0 ? (
        <EmptyState
          icon={<Video className="h-5 w-5" />}
          title="No matching video lectures"
          description="Try clearing the search query or picking another topic."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("ALL");
              }}
            >
              Reset Filter
            </Button>
          }
        />
      ) : (
        /* Fixed 2:1 layout (8/4 on 12-col grid) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            {activeLecture && (
              <>
                <VideoLecturePlayer lecture={activeLecture} compact={compact} />

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-subtle/60 p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant={
                        watchedIds.includes(activeLecture.id)
                          ? "primary"
                          : "secondary"
                      }
                      size="sm"
                      onClick={() => toggleWatched(activeLecture.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {watchedIds.includes(activeLecture.id)
                        ? "Watched"
                        : "Mark Watched"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleSaved(activeLecture.id)}
                    >
                      <Bookmark
                        className={cn(
                          "h-3.5 w-3.5",
                          savedIds.includes(activeLecture.id) &&
                            "fill-indigo-400 text-indigo-400"
                        )}
                      />
                      {savedIds.includes(activeLecture.id) ? "Saved" : "Save"}
                    </Button>
                    <Link href={`/tutor?topic=${encodeURIComponent(activeLecture.title)}`}>
                      <Button variant="ghost" size="sm">
                        <Bot className="h-3.5 w-3.5 text-indigo-400" />
                        Ask AI about lecture
                      </Button>
                    </Link>
                  </div>

                  {showCourseLinks && activeLecture.courseSlugs.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {activeLecture.courseSlugs.map((slug) => (
                        <Link key={slug} href={`/courses/${slug}`}>
                          <Button variant="primary" size="sm">
                            {COURSE_LABELS[slug] ?? slug}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <Card className="lg:col-span-4 bg-subtle/40 flex flex-col max-h-[520px]">
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <ListVideo className="h-4 w-4 text-indigo-400" />
                Playlist ({filteredLectures.length})
              </span>
              <span>{watchedIds.length} watched</span>
            </div>

            <CardContent className="p-3 space-y-2 overflow-y-auto flex-1">
              {filteredLectures.map((lecture) => {
                const isSelected = activeLecture?.id === lecture.id;
                const isWatched = watchedIds.includes(lecture.id);
                return (
                  <button
                    key={lecture.id}
                    type="button"
                    onClick={() => setActiveLectureId(lecture.id)}
                    className={cn(
                      "w-full text-left p-3 rounded-xl border transition-all cursor-pointer",
                      isSelected
                        ? "bg-indigo-500/15 border-indigo-500/50 shadow-sm"
                        : "bg-surface border-border-subtle hover:border-border-strong"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="font-medium text-indigo-400 truncate">
                            {lecture.channel}
                          </span>
                          <span className="text-muted">•</span>
                          <span className="text-muted font-mono">
                            {lecture.durationLabel}
                          </span>
                          {isWatched && (
                            <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-sm font-medium text-foreground leading-snug line-clamp-2">
                          {lecture.title}
                        </p>
                        <p className="text-xs text-muted line-clamp-1">
                          {lecture.category}
                        </p>
                      </div>

                      <span
                        className={cn(
                          "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                          isSelected
                            ? "bg-brand-gradient text-white"
                            : "bg-subtle text-muted border border-border-subtle"
                        )}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </Card>
  );
}
