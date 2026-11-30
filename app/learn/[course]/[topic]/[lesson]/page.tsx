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
import { ArrowLeft, ArrowRight, Code2 } from "lucide-react";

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

  return (
    <main className="max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/courses/${course.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {course.title}
        </Link>
        <span className="text-xs text-indigo-400 font-medium">
          Topic: {topic.title}
        </span>
      </div>

      <article className="p-8 rounded-2xl bg-slate-900/70 border border-slate-800">
        <h1 className="text-3xl font-bold text-white mb-6">{lesson.title}</h1>
        <MarkdownRenderer content={lesson.markdownContent} />
      </article>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <MarkLessonCompleteButton
          lessonId={String(lesson._id)}
          initialCompleted={isCompleted}
        />

        <div className="flex items-center gap-3">
          {prevLesson && (
            <Link
              href={`/learn/${course.slug}/${topicId}/${String(prevLesson._id)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-200 hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Link>
          )}
          {nextLesson && (
            <Link
              href={`/learn/${course.slug}/${topicId}/${String(nextLesson._id)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-sm text-white font-medium"
            >
              Next Lesson
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      {topicVideos.length > 0 && (
        <CourseVideoLibrary
          lectures={topicVideos}
          title={`Video Lecture: ${topic.title}`}
          subtitle="Watch a curated YouTube walkthrough for this topic without leaving your lesson."
          showTopicFilter={false}
          showCourseLinks={false}
          compact
        />
      )}

      <LectureNotesPanel
        sourceType="LESSON"
        sourceId={String(lesson._id)}
        title={`Lecture Notes: ${lesson.title}`}
        compact
      />

      <QuizPanel
        sourceType="LESSON"
        sourceId={String(lesson._id)}
        title={`Quick Quiz: ${lesson.title}`}
        compact
      />

      {topicExercises.length > 0 && (
        <section className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 space-y-3">
          <h2 className="text-lg font-semibold text-white">
            Practice Exercises for {topic.title}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {topicExercises.map((ex) => (
              <Link
                key={String(ex._id)}
                href={`/practice/${String(ex._id)}`}
                className="flex items-center justify-between p-3.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/50 transition-colors"
              >
                <span className="flex items-center gap-2 text-sm text-slate-200">
                  <Code2 className="h-4 w-4 text-emerald-400" />
                  {ex.title}
                </span>
                <span className="text-xs text-slate-400">{ex.difficulty}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
