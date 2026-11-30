import { notFound } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Topic } from "@/models/Topic";
import { Lesson } from "@/models/Lesson";
import { Exercise } from "@/models/Exercise";
import { LessonProgress } from "@/models/LessonProgress";
import { getAuthSession } from "@/lib/auth";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { MarkLessonCompleteButton } from "@/components/MarkLessonCompleteButton";
import { CourseVideoLibrary } from "@/components/CourseVideoLibrary";
import { LectureNotesPanel } from "@/components/LectureNotesPanel";
import { QuizPanel } from "@/components/QuizPanel";
import { getVideosForTopic } from "@/lib/video-lectures";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PageContainer,
  difficultyToBadgeVariant,
} from "@/components/ui";
import { ArrowLeft, ArrowRight, Clock, Code2, FileText } from "lucide-react";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ course: string; topic: string; lesson: string }>;
}) {
  const { course: courseSlug, topic: topicId, lesson: lessonId } = await params;

  await connectDB();
  const course = await Course.findOne({ slug: courseSlug, published: true }).lean();
  if (!course) notFound();

  const [topic, lesson, siblingLessons, topicExercises] = await Promise.all([
    Topic.findById(topicId).lean(),
    Lesson.findById(lessonId).lean(),
    Lesson.find({ topicId }).sort({ order: 1 }).select("_id title order").lean(),
    Exercise.find({ topicId, published: true })
      .sort({ order: 1 })
      .select("_id title difficulty")
      .lean(),
  ]);

  if (!topic || !lesson) notFound();

  const session = await getAuthSession();
  const isCompleted = session?.user?.id
    ? Boolean(
        await LessonProgress.findOne({
          userId: session.user.id,
          lessonId,
        }).lean()
      )
    : false;

  const currentIdx = siblingLessons.findIndex(
    (l) => String(l._id) === String(lesson._id)
  );
  const prevLesson = currentIdx > 0 ? siblingLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < siblingLessons.length - 1
      ? siblingLessons[currentIdx + 1]
      : null;
  const topicVideos = getVideosForTopic(course.slug, topic.title);

  const wordCount = lesson.markdownContent.trim().split(/\s+/).length;
  const readMinutes = Math.max(2, Math.ceil(wordCount / 180));

  return (
    <PageContainer padding="md" className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href={`/courses/${course.slug}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to {course.title}
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant="primary">{topic.title}</Badge>
          <Badge variant="outline">
            <Clock className="h-3 w-3" />
            {readMinutes} min read
          </Badge>
        </div>
      </div>

      {/* 8/4 layout: Lesson Article + Sibling Navigation Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-6">
              {lesson.title}
            </h1>
            <MarkdownRenderer content={lesson.markdownContent} />
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <MarkLessonCompleteButton
              lessonId={String(lesson._id)}
              initialCompleted={isCompleted}
            />

            <div className="flex items-center gap-3">
              {prevLesson && (
                <Link
                  href={`/learn/${course.slug}/${topicId}/${String(prevLesson._id)}`}
                >
                  <Button variant="secondary" size="md">
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </Button>
                </Link>
              )}
              {nextLesson && (
                <Link
                  href={`/learn/${course.slug}/${topicId}/${String(nextLesson._id)}`}
                >
                  <Button variant="primary" size="md">
                    Next Lesson
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wider text-muted">
                In This Topic
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {siblingLessons.map((item) => {
                const isCurrent = String(item._id) === String(lesson._id);
                return (
                  <Link
                    key={String(item._id)}
                    href={`/learn/${course.slug}/${topicId}/${String(item._id)}`}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                      isCurrent
                        ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                        : "text-secondary hover:bg-subtle hover:text-foreground"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </Link>
                );
              })}

              {topicExercises.length > 0 && (
                <div className="pt-3 mt-3 border-t border-border-subtle space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted px-1">
                    Practice Exercises
                  </p>
                  {topicExercises.map((ex) => (
                    <Link
                      key={String(ex._id)}
                      href={`/practice/${String(ex._id)}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-subtle/50 px-3 py-2 text-xs font-medium text-foreground hover:border-emerald-500/50 transition-colors"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Code2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{ex.title}</span>
                      </span>
                      <Badge
                        variant={difficultyToBadgeVariant(ex.difficulty)}
                        className="text-[10px]"
                      >
                        {ex.difficulty}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      {topicVideos.length > 0 && (
        <CourseVideoLibrary
          lectures={topicVideos}
          title={`Video Lecture: ${topic.title}`}
          subtitle="Watch a curated walkthrough for this topic without leaving your lesson."
          showTopicFilter={false}
          showCourseLinks={false}
          compact
        />
      )}

      <LectureNotesPanel
        sourceType="LESSON"
        sourceId={String(lesson._id)}
        title={`${course.title} — ${lesson.title}`}
        contextText={lesson.markdownContent.slice(0, 3000)}
      />

      <QuizPanel
        sourceType="LESSON"
        sourceId={String(lesson._id)}
        title={`${course.title} — ${lesson.title}`}
        contextText={lesson.markdownContent.slice(0, 3500)}
      />
    </PageContainer>
  );
}
