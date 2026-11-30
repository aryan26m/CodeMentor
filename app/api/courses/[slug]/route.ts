import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Topic } from "@/models/Topic";
import { Lesson } from "@/models/Lesson";
import { Exercise } from "@/models/Exercise";
import { Enrollment } from "@/models/Enrollment";
import { LessonProgress } from "@/models/LessonProgress";
import { Submission } from "@/models/Submission";
import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    await connectDB();

    const course = await Course.findOne({ slug, published: true }).lean();
    if (!course) {
      return apiError("NOT_FOUND", "Course not found", 404);
    }

    const topics = await Topic.find({ courseId: course._id })
      .sort({ order: 1 })
      .lean();
    const topicIds = topics.map((t) => t._id);

    const [lessons, exercises] = await Promise.all([
      Lesson.find({ topicId: { $in: topicIds } })
        .sort({ order: 1 })
        .select("_id topicId title order")
        .lean(),
      Exercise.find({ topicId: { $in: topicIds }, published: true })
        .sort({ order: 1 })
        .select("_id topicId title difficulty conceptTags order")
        .lean(),
    ]);

    const session = await getAuthSession();
    let enrolled = false;
    let completedLessonIds: string[] = [];
    let solvedExerciseIds: string[] = [];

    if (session?.user?.id) {
      const lessonIds = lessons.map((l) => l._id);
      const exerciseIds = exercises.map((e) => e._id);

      const [enrollment, lessonDone, passedSubs] = await Promise.all([
        Enrollment.findOne({
          userId: session.user.id,
          courseId: course._id,
        }).lean(),
        LessonProgress.find({
          userId: session.user.id,
          lessonId: { $in: lessonIds },
        })
          .select("lessonId")
          .lean(),
        Submission.distinct("exerciseId", {
          userId: session.user.id,
          exerciseId: { $in: exerciseIds },
          verdict: "PASSED",
          mode: "SUBMIT",
        }),
      ]);

      enrolled = Boolean(enrollment);
      completedLessonIds = lessonDone.map((d) => String(d.lessonId));
      solvedExerciseIds = passedSubs.map((id) => String(id));
    }

    return NextResponse.json({
      course: {
        id: String(course._id),
        title: course.title,
        slug: course.slug,
        description: course.description,
        difficulty: course.difficulty,
        tags: course.tags,
      },
      topics: topics.map((t) => ({
        id: String(t._id),
        title: t.title,
        description: t.description,
        order: t.order,
        lessons: lessons
          .filter((l) => String(l.topicId) === String(t._id))
          .map((l) => ({
            id: String(l._id),
            title: l.title,
            order: l.order,
          })),
        exercises: exercises
          .filter((e) => String(e.topicId) === String(t._id))
          .map((e) => ({
            id: String(e._id),
            title: e.title,
            difficulty: e.difficulty,
            conceptTags: e.conceptTags,
            order: e.order,
          })),
      })),
      progress: {
        enrolled,
        completedLessonIds,
        solvedExerciseIds,
      },
    });
  } catch (err) {
    console.error("GET /api/courses/[slug] error:", err);
    return apiError("INTERNAL_ERROR", "Failed to load course details", 500);
  }
}
