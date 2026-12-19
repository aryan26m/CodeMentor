"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  FileText,
  Play,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { CourseVideoLibrary } from "@/components/CourseVideoLibrary";
import { getVideosForCourse } from "@/lib/video-lectures";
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
  ProgressBar,
  RingProgress,
  SectionHeader,
  Skeleton,
  difficultyToBadgeVariant,
} from "@/components/ui";
import { cn } from "@/lib/utils";

interface LessonItem {
  id: string;
  title: string;
  order: number;
}

interface ExerciseItem {
  id: string;
  title: string;
  difficulty: string;
  conceptTags: string[];
  order: number;
}

interface TopicItem {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: LessonItem[];
  exercises: ExerciseItem[];
}

interface CourseDetailResponse {
  course: {
    id: string;
    title: string;
    slug: string;
    description: string;
    difficulty: string;
    tags: string[];
  };
  topics: TopicItem[];
  progress: {
    enrolled: boolean;
    completedLessonIds: string[];
    solvedExerciseIds: string[];
  };
}

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [data, setData] = React.useState<CourseDetailResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [enrolling, setEnrolling] = React.useState(false);
  const [openTopics, setOpenTopics] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    fetch(`/api/courses/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res: CourseDetailResponse | null) => {
        setData(res);
        if (res?.topics) {
          const initial: Record<string, boolean> = {};
          res.topics.forEach((t, i) => {
            initial[t.id] = i < 2;
          });
          setOpenTopics(initial);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleEnroll() {
    if (!data) return;
    setEnrolling(true);
    const res = await fetch("/api/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: data.course.id }),
    });
    setEnrolling(false);

    if (res.status === 401) {
      router.push(`/login?callbackUrl=/courses/${slug}`);
      return;
    }
    if (res.ok) {
      setData({
        ...data,
        progress: { ...data.progress, enrolled: true },
      });
      toast.success(`Enrolled in ${data.course.title}!`);
    }
  }

  if (loading) {
    return (
      <PageContainer padding="md" className="space-y-8">
        <Skeleton className="h-48 w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
          <Skeleton className="lg:col-span-4 h-64 w-full" />
        </div>
      </PageContainer>
    );
  }

  if (!data) {
    return (
      <PageContainer padding="md">
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Course not found"
          description="This course may be unpublished or removed."
          action={
            <Link href="/courses">
              <Button variant="primary">Back to Catalogue</Button>
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const totalItems = data.topics.reduce(
    (sum, t) => sum + t.lessons.length + t.exercises.length,
    0
  );
  const completedCount =
    data.progress.completedLessonIds.length +
    data.progress.solvedExerciseIds.length;
  const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  const firstTopic = data.topics[0];
  const firstLesson = firstTopic?.lessons[0];
  const courseVideos = getVideosForCourse(data.course.slug);

  return (
    <MotionPage>
      <PageContainer padding="md" className="space-y-10">
        {/* Hero Card */}
        <Card className="p-6 sm:p-8 bg-gradient-to-br from-indigo-500/10 via-surface to-cyan-500/10 border-indigo-500/20">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={difficultyToBadgeVariant(data.course.difficulty)}>
                  {data.course.difficulty}
                </Badge>
                <Badge variant="outline">{data.topics.length} topics</Badge>
                <Badge variant="outline">{totalItems} lessons &amp; exercises</Badge>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
                {data.course.title}
              </h1>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                {data.course.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {data.course.tags.map((t) => (
                  <Badge key={t} variant="default" className="text-[11px]">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <RingProgress value={pct} size={76} />
              <div>
                <p className="text-xs font-medium text-muted">Course Progress</p>
                <p className="text-sm font-semibold text-foreground font-mono">
                  {completedCount} / {totalItems} completed
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <ProgressBar value={pct} />
          </div>
        </Card>

        {/* Main Syllabus (8 cols) + Sticky Enroll Card (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-8 space-y-4">
            <SectionHeader
              as="h2"
              title="Course Syllabus"
              subtitle="Expand each module to read lessons and launch sandboxed coding exercises."
            />

            <div className="space-y-4">
              {data.topics.map((topic, idx) => {
                const isOpen = openTopics[topic.id] ?? true;
                return (
                  <Card key={topic.id} className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenTopics((prev) => ({
                          ...prev,
                          [topic.id]: !isOpen,
                        }))
                      }
                      className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-subtle/50 transition-colors cursor-pointer"
                    >
                      <div>
                        <h3 className="text-base font-semibold text-foreground">
                          {idx + 1}. {topic.title}
                        </h3>
                        {topic.description && (
                          <p className="text-xs text-muted mt-0.5">
                            {topic.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono text-muted">
                          {topic.lessons.length}L · {topic.exercises.length}E
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-muted transition-transform",
                            isOpen && "rotate-180"
                          )}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-border-subtle p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-subtle/30">
                        {topic.lessons.map((lesson) => {
                          const done = data.progress.completedLessonIds.includes(
                            lesson.id
                          );
                          return (
                            <Link
                              key={lesson.id}
                              href={`/learn/${data.course.slug}/${topic.id}/${lesson.id}`}
                              className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface p-3.5 hover:border-indigo-500/50 transition-colors"
                            >
                              <span className="flex items-center gap-2.5 text-sm font-medium text-foreground min-w-0">
                                <FileText className="h-4 w-4 text-indigo-400 shrink-0" />
                                <span className="truncate">{lesson.title}</span>
                              </span>
                              {done && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                              )}
                            </Link>
                          );
                        })}

                        {topic.exercises.map((ex) => {
                          const solved = data.progress.solvedExerciseIds.includes(
                            ex.id
                          );
                          return (
                            <Link
                              key={ex.id}
                              href={`/practice/${ex.id}`}
                              className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface p-3.5 hover:border-emerald-500/50 transition-colors"
                            >
                              <span className="flex items-center gap-2.5 text-sm font-medium text-foreground min-w-0">
                                <Code2 className="h-4 w-4 text-emerald-400 shrink-0" />
                                <span className="truncate">{ex.title}</span>
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <Badge
                                  variant={difficultyToBadgeVariant(ex.difficulty)}
                                  className="text-[10px]"
                                >
                                  {ex.difficulty}
                                </Badge>
                                {solved && (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                )}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Sticky Action Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <Card elevation="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-indigo-400" />
                  {data.progress.enrolled ? "Ready to Continue" : "Start This Course"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-muted leading-relaxed">
                  Includes deterministic Docker code execution, Socratic 3-level
                  AI hints, and automatic mastery tracking.
                </p>

                {data.progress.enrolled && firstTopic && firstLesson ? (
                  <Link
                    href={`/learn/${data.course.slug}/${firstTopic.id}/${firstLesson.id}`}
                    className="block"
                  >
                    <Button variant="primary" className="w-full">
                      <Play className="h-4 w-4" />
                      Continue Learning
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant="primary"
                    loading={enrolling}
                    onClick={handleEnroll}
                    className="w-full"
                  >
                    {enrolling ? "Enrolling..." : "Enroll in Course"}
                  </Button>
                )}

                <div className="border-t border-border-subtle pt-4 space-y-2 text-xs text-muted">
                  <div className="flex justify-between">
                    <span>Topics</span>
                    <span className="font-mono text-foreground">{data.topics.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Items</span>
                    <span className="font-mono text-foreground">{totalItems}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Environment</span>
                    <span className="font-mono text-foreground">Docker Sandbox</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>

        {courseVideos.length > 0 && (
          <CourseVideoLibrary
            lectures={courseVideos}
            title={`${data.course.title} — Video Lectures`}
            subtitle="Watch curated YouTube lectures and playlists tailored to this course."
            showTopicFilter={false}
            showCourseLinks={false}
            compact
          />
        )}
      </PageContainer>
    </MotionPage>
  );
}
