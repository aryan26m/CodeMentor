"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Code2, FileText, Play } from "lucide-react";
import { CourseVideoLibrary } from "@/components/CourseVideoLibrary";
import { getVideosForCourse } from "@/lib/video-lectures";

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
  const [data, setData] = useState<CourseDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetch(`/api/courses/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => setData(res))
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
    }
  }

  if (loading) {
    return (
      <main className="max-w-5xl w-full mx-auto px-6 py-10">
        <div className="h-40 rounded-xl bg-slate-900/60 animate-pulse" />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="max-w-5xl w-full mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Course not found</h1>
        <Link href="/courses" className="text-indigo-400 hover:underline">
          Back to catalogue
        </Link>
      </main>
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
    <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="p-7 rounded-2xl bg-slate-900/80 border border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-xs uppercase tracking-wider text-indigo-400 font-semibold">
              {data.course.difficulty}
            </span>
            <h1 className="text-3xl font-bold text-white mt-1">
              {data.course.title}
            </h1>
            <p className="text-slate-400 mt-2">{data.course.description}</p>
          </div>

          <div>
            {data.progress.enrolled && firstTopic && firstLesson ? (
              <Link
                href={`/learn/${data.course.slug}/${firstTopic.id}/${firstLesson.id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition-colors"
              >
                <Play className="h-4 w-4" />
                Continue Learning
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleEnroll}
                disabled={enrolling}
                className="px-5 py-2.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white font-semibold transition-colors cursor-pointer"
              >
                {enrolling ? "Enrolling..." : "Enroll in Course"}
              </button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Course Progress</span>
            <span>
              {completedCount} / {totalItems} items ({pct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Syllabus</h2>
        {data.topics.map((topic, idx) => (
          <div
            key={topic.id}
            className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4"
          >
            <div>
              <h3 className="text-lg font-semibold text-white">
                {idx + 1}. {topic.title}
              </h3>
              {topic.description && (
                <p className="text-sm text-slate-400 mt-0.5">
                  {topic.description}
                </p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {topic.lessons.map((lesson) => {
                const done = data.progress.completedLessonIds.includes(lesson.id);
                return (
                  <Link
                    key={lesson.id}
                    href={`/learn/${data.course.slug}/${topic.id}/${lesson.id}`}
                    className="flex items-center justify-between p-3.5 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-slate-200">
                      <FileText className="h-4 w-4 text-indigo-400 shrink-0" />
                      {lesson.title}
                    </span>
                    {done && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    )}
                  </Link>
                );
              })}

              {topic.exercises.map((ex) => {
                const solved = data.progress.solvedExerciseIds.includes(ex.id);
                return (
                  <Link
                    key={ex.id}
                    href={`/practice/${ex.id}`}
                    className="flex items-center justify-between p-3.5 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-emerald-500/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-slate-200">
                      <Code2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      {ex.title}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {ex.difficulty}
                      </span>
                      {solved && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </section>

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
    </main>
  );
}
