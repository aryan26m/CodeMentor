"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Heart,
  HelpCircle,
  LayoutGrid,
  List,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Tag,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { CourseVideoLibrary } from "@/components/CourseVideoLibrary";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  EmptyState,
  Input,
  MotionPage,
  PageContainer,
  ProgressBar,
  RingProgress,
  SectionHeader,
  Select,
  Skeleton,
  Tooltip,
  difficultyToBadgeVariant,
} from "@/components/ui";
import { MOTION_TIMING, staggerContainer, staggerItem } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface CourseSummary {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  tags: string[];
  topicCount: number;
}

type SortOption = "popular" | "newest" | "shortest" | "rating";
type ViewMode = "grid" | "list";

const COURSE_META: Record<
  string,
  {
    durationHours: number;
    rating: number;
    learners: string;
    gradient: string;
    syllabus: string[];
  }
> = {
  "python-fundamentals": {
    durationHours: 6,
    rating: 4.9,
    learners: "2.4k",
    gradient: "from-indigo-500/25 via-violet-500/20 to-cyan-500/25",
    syllabus: ["Variables & Types", "Control Flow & Loops", "Functions & Scope", "Lists & Dictionaries"],
  },
  "data-structures": {
    durationHours: 10,
    rating: 4.8,
    learners: "1.8k",
    gradient: "from-violet-500/25 via-fuchsia-500/20 to-indigo-500/25",
    syllabus: ["Arrays & Hashing", "Stacks & Queues", "Linked Lists", "Trees & Graphs"],
  },
  "javascript-basics": {
    durationHours: 5,
    rating: 4.8,
    learners: "2.1k",
    gradient: "from-amber-500/25 via-orange-500/20 to-rose-500/25",
    syllabus: ["ES6+ Syntax", "DOM & Events", "Async & Promises", "Array Methods"],
  },
};

const LEARNING_PATHS = [
  {
    id: "zero-to-python",
    title: "Zero to Python Developer",
    subtitle: "Master syntax, problem solving, and core data structures step by step.",
    courses: ["Python Fundamentals", "Data Structures"],
    progress: 45,
    href: "/courses/python-fundamentals",
  },
  {
    id: "dsa-prep",
    title: "DSA Interview Prep",
    subtitle: "Timed coding challenges with deterministic Docker judge & Socratic hints.",
    courses: ["Data Structures", "Algorithms & Complexity"],
    progress: 20,
    href: "/courses/data-structures",
  },
  {
    id: "web-js",
    title: "Modern JavaScript Foundations",
    subtitle: "Build interactive web logic and asynchronous workflows from scratch.",
    courses: ["JavaScript Basics", "Async Patterns"],
    progress: 60,
    href: "/courses/javascript-basics",
  },
];

function getCourseMeta(course: CourseSummary) {
  return (
    COURSE_META[course.slug] ?? {
      durationHours: Math.max(3, course.topicCount * 2),
      rating: 4.7,
      learners: "1.1k",
      gradient: "from-indigo-500/20 via-purple-500/15 to-cyan-500/20",
      syllabus: course.tags.length > 0 ? course.tags : ["Core Concepts", "Hands-on Practice", "Final Challenge"],
    }
  );
}

export default function CoursesPage() {
  const prefersReduced = useReducedMotion();
  const [courses, setCourses] = React.useState<CourseSummary[]>([]);
  const [tags, setTags] = React.useState<string[]>([]);
  const [q, setQ] = React.useState("");
  const [difficulty, setDifficulty] = React.useState("");
  const [selectedTag, setSelectedTag] = React.useState("");
  const [sortBy, setSortBy] = React.useState<SortOption>("popular");
  const [viewMode, setViewMode] = React.useState<ViewMode>("grid");
  const [loading, setLoading] = React.useState(true);
  const [bookmarks, setBookmarks] = React.useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("cm_course_bookmarks");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  React.useEffect(() => {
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

  const sortedCourses = React.useMemo(() => {
    const list = [...courses];
    if (sortBy === "shortest") {
      list.sort((a, b) => getCourseMeta(a).durationHours - getCourseMeta(b).durationHours);
    } else if (sortBy === "rating") {
      list.sort((a, b) => getCourseMeta(b).rating - getCourseMeta(a).rating);
    } else if (sortBy === "newest") {
      list.reverse();
    }
    return list;
  }, [courses, sortBy]);

  function toggleBookmark(e: React.MouseEvent, courseId: string, title: string) {
    e.preventDefault();
    e.stopPropagation();
    setBookmarks((prev) => {
      const exists = prev.includes(courseId);
      const next = exists ? prev.filter((id) => id !== courseId) : [...prev, courseId];
      try {
        localStorage.setItem("cm_course_bookmarks", JSON.stringify(next));
      } catch {}
      toast(exists ? `Removed "${title}" from bookmarks` : `Bookmarked "${title}"`);
      return next;
    });
  }

  function clearFilters() {
    setQ("");
    setDifficulty("");
    setSelectedTag("");
    setSortBy("popular");
  }

  const hasActiveFilters = Boolean(q.trim() || difficulty || selectedTag || sortBy !== "popular");

  return (
    <MotionPage>
      <PageContainer padding="md" className="space-y-12">
        {/* Symmetric Header */}
        <SectionHeader
          title="Course Catalogue"
          subtitle="Structured programming paths with interactive lessons, sandboxed Docker exercises, and Socratic AI guidance."
          badge={
            <Badge variant="primary" className="font-mono">
              {loading ? "…" : `${sortedCourses.length} courses`}
            </Badge>
          }
          action={
            <a href="#video-lectures">
              <Button variant="secondary">
                <PlayCircle className="h-4 w-4 text-indigo-400" />
                Browse Video Lectures
              </Button>
            </a>
          }
        />

        {/* Featured Continue Learning + Recommendation Strip */}
        {!loading && sortedCourses.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <Card className="lg:col-span-7 flex flex-col justify-between bg-gradient-to-br from-indigo-500/10 via-surface to-cyan-500/10 border-indigo-500/25">
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2">
                  <Badge variant="primary">Continue Learning</Badge>
                  <h2 className="text-xl font-semibold text-foreground">
                    {sortedCourses[0].title}
                  </h2>
                  <p className="text-sm text-muted line-clamp-2 max-w-lg">
                    {sortedCourses[0].description}
                  </p>
                  <div className="pt-2">
                    <Link href={`/courses/${sortedCourses[0].slug}`}>
                      <Button variant="primary" size="sm">
                        Resume Course
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-3 sm:flex-col">
                  <RingProgress value={35} size={68} />
                  <span className="text-xs text-muted">35% complete</span>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5 flex flex-col justify-between">
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    Recommended for You
                  </span>
                  <Tooltip content="Matched by your recent topic mastery & language preference">
                    <span className="inline-flex items-center gap-1 text-xs text-muted cursor-help">
                      Why?
                      <HelpCircle className="h-3.5 w-3.5" />
                    </span>
                  </Tooltip>
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {sortedCourses[1]?.title ?? sortedCourses[0].title}
                </h3>
                <p className="text-xs text-muted line-clamp-2">
                  Strengthen problem-solving speed with guided test cases and 3-level Socratic hints.
                </p>
                <div className="pt-1 flex items-center justify-between">
                  <Link href="/recommendations" className="text-xs font-medium text-indigo-400 hover:underline">
                    View all adaptive recommendations →
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Unified Toolbar Row */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="flex-1">
              <Input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search courses by title, topic, or tag..."
                aria-label="Search courses"
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                aria-label="Filter by difficulty"
              >
                <option value="">All Difficulties</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </Select>

              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort courses"
              >
                <option value="popular">Sort: Popular</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="shortest">Sort: Shortest</option>
                <option value="newest">Sort: Newest</option>
              </Select>

              <div
                role="group"
                aria-label="View mode"
                className="inline-flex items-center rounded-xl border border-border-subtle bg-surface p-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={cn(
                    "rounded-lg p-1.5 transition-colors cursor-pointer",
                    viewMode === "grid"
                      ? "bg-indigo-500/15 text-indigo-400"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={cn(
                    "rounded-lg p-1.5 transition-colors cursor-pointer",
                    viewMode === "list"
                      ? "bg-indigo-500/15 text-indigo-400"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Horizontally Scrollable Tag Chips with Animated Pill */}
          {tags.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Tag className="h-3.5 w-3.5 text-muted shrink-0" />
              {["", ...tags].map((t) => {
                const active = selectedTag === t;
                const label = t === "" ? "All Tags" : t;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSelectedTag(active && t !== "" ? "" : t)}
                    className={cn(
                      "relative shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer border",
                      active
                        ? "border-indigo-500/40 text-indigo-500 dark:text-indigo-300"
                        : "border-border-subtle bg-surface text-muted hover:text-foreground"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="course-tag-pill"
                        transition={MOTION_TIMING.snappySpring}
                        className="absolute inset-0 -z-10 rounded-full bg-indigo-500/15"
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Course Grid / List */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-72 w-full" />
            ))}
          </div>
        ) : sortedCourses.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="No courses match your filters"
            description="Try clearing your search or run npm run seed to populate starter courses."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            }
          />
        ) : (
          <motion.div
            variants={prefersReduced ? undefined : staggerContainer}
            initial="hidden"
            animate="visible"
            className={cn(
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr"
                : "flex flex-col gap-4"
            )}
          >
            <AnimatePresence mode="popLayout">
              {sortedCourses.map((course) => {
                const meta = getCourseMeta(course);
                const bookmarked = bookmarks.includes(course.id);

                return (
                  <motion.div
                    key={course.id}
                    layout={!prefersReduced}
                    variants={prefersReduced ? undefined : staggerItem}
                    className="h-full"
                  >
                    <Link href={`/courses/${course.slug}`} className="block h-full">
                      <Card
                        interactive
                        className={cn(
                          "h-full flex flex-col justify-between overflow-hidden",
                          viewMode === "list" && "sm:flex-row sm:items-center"
                        )}
                      >
                        <div className="flex-1 flex flex-col">
                          {/* Gradient Cover Strip */}
                          {viewMode === "grid" && (
                            <div
                              className={cn(
                                "h-24 w-full bg-gradient-to-br border-b border-border-subtle px-5 py-4 flex items-start justify-between",
                                meta.gradient
                              )}
                            >
                              <Badge variant={difficultyToBadgeVariant(course.difficulty)}>
                                {course.difficulty}
                              </Badge>
                              <button
                                type="button"
                                onClick={(e) => toggleBookmark(e, course.id, course.title)}
                                aria-label={bookmarked ? "Remove bookmark" : "Bookmark course"}
                                className="rounded-full bg-surface/80 backdrop-blur-sm p-1.5 text-muted hover:text-rose-500 transition-colors cursor-pointer"
                              >
                                <Heart
                                  className={cn(
                                    "h-4 w-4",
                                    bookmarked && "fill-rose-500 text-rose-500"
                                  )}
                                />
                              </button>
                            </div>
                          )}

                          <CardHeader>
                            <div className="flex items-center justify-between gap-2 text-xs text-muted mb-1">
                              <span className="inline-flex items-center gap-1">
                                <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
                                {course.topicCount} topics
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                ~{meta.durationHours}h
                              </span>
                              <span className="inline-flex items-center gap-1 text-amber-500">
                                <Star className="h-3.5 w-3.5 fill-amber-500" />
                                {meta.rating}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3.5 w-3.5" />
                                {meta.learners}
                              </span>
                            </div>
                            <h3 className="text-lg font-semibold text-foreground group-hover:text-indigo-400 transition-colors">
                              {course.title}
                            </h3>
                          </CardHeader>

                          <CardContent className="flex-1 space-y-3 pt-0">
                            <p className="text-sm text-muted line-clamp-2 leading-relaxed">
                              {course.description}
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                              {course.tags.slice(0, 4).map((t) => (
                                <Badge key={t} variant="outline" className="text-[11px]">
                                  {t}
                                </Badge>
                              ))}
                            </div>
                          </CardContent>
                        </div>

                        <CardFooter
                          className={cn(
                            "border-t border-border-subtle pt-4 mt-2",
                            viewMode === "list" && "sm:border-t-0 sm:pt-0 sm:mt-0 sm:pr-6"
                          )}
                        >
                          <span className="text-xs text-muted">
                            {meta.syllabus.slice(0, 2).join(" · ")}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                            Start Course
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </CardFooter>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Learning Paths */}
        <section className="space-y-6 pt-4">
          <SectionHeader
            as="h2"
            title="Curated Learning Paths"
            subtitle="Follow an ordered multi-course roadmap tailored to your career or interview goal."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-fr">
            {LEARNING_PATHS.map((path) => (
              <Link key={path.id} href={path.href} className="block h-full">
                <Card interactive className="h-full flex flex-col justify-between">
                  <CardHeader>
                    <Badge variant="info" className="w-fit mb-1">
                      Learning Path
                    </Badge>
                    <h3 className="text-base font-semibold text-foreground">
                      {path.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">
                      {path.subtitle}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <div className="flex flex-wrap gap-1.5">
                      {path.courses.map((c) => (
                        <Badge key={c} variant="default" className="text-[11px]">
                          {c}
                        </Badge>
                      ))}
                    </div>
                    <ProgressBar value={path.progress} label="Path Progress" showValue />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Embedded Video Lectures Hub */}
        <div id="video-lectures" className="scroll-mt-24 pt-4">
          <CourseVideoLibrary />
        </div>
      </PageContainer>
    </MotionPage>
  );
}
