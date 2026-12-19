import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { User } from "@/models/User";
import { Enrollment } from "@/models/Enrollment";
import { Submission } from "@/models/Submission";
import { TopicMastery } from "@/models/TopicMastery";
import { MistakeLog } from "@/models/MistakeLog";
import { Topic } from "@/models/Topic";
import { Course } from "@/models/Course";
import { Lesson } from "@/models/Lesson";
import { Exercise } from "@/models/Exercise";
import {
  evaluateRecommendationRules,
  type LearnerSignals,
} from "@/rules/recommendations";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  await connectDB();
  const userId = session.user.id;

  const [user, enrollments, submissions, masteries, mistakes, allCourses, allTopics, allLessons, allExercises] =
    await Promise.all([
      User.findById(userId).lean(),
      Enrollment.find({ userId }).lean(),
      Submission.find({ userId, mode: "SUBMIT" })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      TopicMastery.find({ userId }).lean(),
      MistakeLog.find({ userId }).lean(),
      Course.find({ published: true }).lean(),
      Topic.find().sort({ order: 1 }).lean(),
      Lesson.find().sort({ order: 1 }).select("_id topicId title").lean(),
      Exercise.find({ published: true })
        .sort({ order: 1 })
        .select("_id topicId title difficulty")
        .lean(),
    ]);

  const courseById = new Map(allCourses.map((c) => [String(c._id), c]));
  const topicById = new Map(allTopics.map((t) => [String(t._id), t]));
  const lessonByTopic = new Map<string, (typeof allLessons)[0]>();
  for (const l of allLessons) {
    const k = String(l.topicId);
    if (!lessonByTopic.has(k)) lessonByTopic.set(k, l);
  }

  const exercisesByTopic = new Map<string, typeof allExercises>();
  for (const ex of allExercises) {
    const k = String(ex.topicId);
    const list = exercisesByTopic.get(k) ?? [];
    list.push(ex);
    exercisesByTopic.set(k, list);
  }

  const isNewLearner = enrollments.length === 0 && submissions.length === 0;
  const daysSinceLastActive = user?.lastActiveAt
    ? Math.floor(
        (Date.now() - new Date(user.lastActiveAt).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  // Compute failed attempts per exercise (for exercises not yet solved)
  const failedCounts = new Map<string, number>();
  const solvedExercises = new Set<string>();
  for (const s of submissions) {
    const exId = String(s.exerciseId);
    if (s.verdict === "PASSED") solvedExercises.add(exId);
    else failedCounts.set(exId, (failedCounts.get(exId) ?? 0) + 1);
  }

  const exerciseById = new Map(allExercises.map((e) => [String(e._id), e]));
  const strugglingExercises: LearnerSignals["strugglingExercises"] = [];
  for (const [exId, count] of failedCounts.entries()) {
    if (solvedExercises.has(exId) || count < 3) continue;
    const ex = exerciseById.get(exId);
    if (!ex) continue;
    const topic = topicById.get(String(ex.topicId));
    const course = topic ? courseById.get(String(topic.courseId)) : undefined;
    if (!topic || !course) continue;
    const prereqLesson = lessonByTopic.get(String(topic._id));
    const easier = (exercisesByTopic.get(String(topic._id)) ?? []).find(
      (cand) => String(cand._id) !== exId && cand.difficulty === "BEGINNER"
    );
    strugglingExercises.push({
      exerciseId: exId,
      exerciseTitle: ex.title,
      failedAttempts: count,
      courseSlug: course.slug,
      topicId: String(topic._id),
      prereqLessonId: prereqLesson ? String(prereqLesson._id) : undefined,
      prereqLessonTitle: prereqLesson?.title,
      easierExerciseId: easier ? String(easier._id) : undefined,
      easierExerciseTitle: easier?.title,
    });
  }

  const topicMasteries: LearnerSignals["topicMasteries"] = [];
  for (const tm of masteries) {
    const topic = topicById.get(String(tm.topicId));
    const course = topic ? courseById.get(String(topic.courseId)) : undefined;
    if (!topic || !course) continue;

    const lesson = lessonByTopic.get(String(topic._id));
    const topicExs = exercisesByTopic.get(String(topic._id)) ?? [];
    const easier = topicExs.find((e) => !solvedExercises.has(String(e._id)));
    const courseTopics = allTopics.filter(
      (t) => String(t.courseId) === String(course._id)
    );
    const tIdx = courseTopics.findIndex(
      (t) => String(t._id) === String(topic._id)
    );
    const nextTopic = tIdx >= 0 ? courseTopics[tIdx + 1] : undefined;
    const harder = nextTopic
      ? (exercisesByTopic.get(String(nextTopic._id)) ?? [])[0]
      : undefined;

    topicMasteries.push({
      topicId: String(topic._id),
      topicTitle: topic.title,
      courseSlug: course.slug,
      masteryScore: tm.masteryScore,
      revisionLessonId: lesson ? String(lesson._id) : undefined,
      revisionLessonTitle: lesson?.title,
      easierExerciseId: easier ? String(easier._id) : undefined,
      easierExerciseTitle: easier?.title,
      nextTopicId: nextTopic ? String(nextTopic._id) : undefined,
      nextTopicTitle: nextTopic?.title,
      harderExerciseId: harder ? String(harder._id) : undefined,
      harderExerciseTitle: harder?.title,
    });
  }

  const repeatedMistakes: LearnerSignals["repeatedMistakes"] = [];
  for (const m of mistakes) {
    if (m.count < 3) continue;
    const topic = topicById.get(String(m.topicId));
    const course = topic ? courseById.get(String(topic.courseId)) : undefined;
    if (!topic || !course) continue;
    const lesson = lessonByTopic.get(String(topic._id));
    repeatedMistakes.push({
      topicId: String(topic._id),
      topicTitle: topic.title,
      courseSlug: course.slug,
      category: m.category,
      count: m.count,
      lessonId: lesson ? String(lesson._id) : undefined,
      lessonTitle: lesson?.title,
    });
  }

  const warmup = allExercises.find((e) => e.difficulty === "BEGINNER");

  const recommendations = evaluateRecommendationRules({
    isNewLearner,
    daysSinceLastActive,
    topicMasteries,
    strugglingExercises,
    repeatedMistakes,
    warmupExercise: warmup
      ? { id: String(warmup._id), title: warmup.title }
      : undefined,
  });

  return NextResponse.json({ recommendations });
}
