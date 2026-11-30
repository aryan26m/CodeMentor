import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import { QuizAttempt } from "@/models/QuizAttempt";
import { Lesson } from "@/models/Lesson";
import { Topic } from "@/models/Topic";
import { Course } from "@/models/Course";
import { CURATED_VIDEO_LECTURES } from "@/lib/video-lectures";
import { generateQuizQuestions } from "@/services/study/study-service";

const generateQuizSchema = z.object({
  action: z.literal("generate"),
  sourceType: z.enum(["VIDEO", "LESSON", "TOPIC", "CUSTOM"]),
  sourceId: z.string().trim().min(1).max(200),
  title: z.string().trim().max(200).optional(),
  contextText: z.string().max(6000).optional(),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  count: z.number().int().min(3).max(10).default(5),
});

const submitQuizSchema = z.object({
  action: z.literal("submit"),
  sourceType: z.enum(["VIDEO", "LESSON", "TOPIC", "CUSTOM"]),
  sourceId: z.string().trim().min(1).max(200),
  title: z.string().trim().min(1).max(200),
  courseSlug: z.string().optional(),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  provider: z.enum(["gemini", "openai", "fallback"]).default("gemini"),
  timeSpentSeconds: z.number().int().min(0).max(7200).default(0),
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        codeSnippet: z.string().optional(),
        options: z.array(z.string()).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(1),
        selectedIndex: z.number().int().min(0).max(3).optional(),
      })
    )
    .min(1),
});

const quizPostSchema = z.discriminatedUnion("action", [
  generateQuizSchema,
  submitQuizSchema,
]);

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  await connectDB();
  const attempts = await QuizAttempt.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const totalAttempts = attempts.length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts
        )
      : 0;
  const bestScore =
    totalAttempts > 0 ? Math.max(...attempts.map((a) => a.score)) : 0;

  return NextResponse.json({
    attempts,
    stats: { totalAttempts, averageScore, bestScore },
  });
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    const parsed = quizPostSchema.parse(body);

    await connectDB();

    if (parsed.action === "submit") {
      const totalQuestions = parsed.questions.length;
      const correctCount = parsed.questions.filter(
        (q) => q.selectedIndex === q.correctIndex
      ).length;
      const score = Math.round((correctCount / totalQuestions) * 100);

      const attempt = await QuizAttempt.create({
        userId: session.user.id,
        sourceType: parsed.sourceType,
        sourceId: parsed.sourceId,
        title: parsed.title,
        courseSlug: parsed.courseSlug,
        difficulty: parsed.difficulty,
        questions: parsed.questions,
        score,
        correctCount,
        totalQuestions,
        timeSpentSeconds: parsed.timeSpentSeconds,
        provider: parsed.provider,
      });

      return NextResponse.json({
        attempt: {
          _id: String(attempt._id),
          score,
          correctCount,
          totalQuestions,
          createdAt: attempt.createdAt,
        },
      });
    }

    const rate = checkRateLimit(`study-quiz:${session.user.id}`, 15, 60 * 1000);
    if (!rate.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Rate limit exceeded. Try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    let resolvedTitle = parsed.title || "Programming Quiz";
    let resolvedContext = parsed.contextText || "";
    let courseSlug: string | undefined;

    if (parsed.sourceType === "VIDEO") {
      const video = CURATED_VIDEO_LECTURES.find((v) => v.id === parsed.sourceId);
      if (!video) {
        return apiError("NOT_FOUND", "Video lecture not found", 404);
      }
      resolvedTitle = video.title;
      courseSlug = video.courseSlugs[0];
      resolvedContext = `${video.title} (${video.category}). Topics: ${video.topics.join(", ")}. ${video.description}`;
    } else if (parsed.sourceType === "LESSON") {
      const lesson = await Lesson.findById(parsed.sourceId).lean();
      if (!lesson) {
        return apiError("NOT_FOUND", "Lesson not found", 404);
      }
      const topic = await Topic.findById(lesson.topicId).lean();
      const course = topic ? await Course.findById(topic.courseId).lean() : null;
      resolvedTitle = lesson.title;
      courseSlug = course?.slug;
      resolvedContext = lesson.markdownContent;
    } else if (parsed.sourceType === "TOPIC") {
      const topic = await Topic.findById(parsed.sourceId).lean();
      if (!topic) {
        return apiError("NOT_FOUND", "Topic not found", 404);
      }
      const course = await Course.findById(topic.courseId).lean();
      resolvedTitle = topic.title;
      courseSlug = course?.slug;
      resolvedContext = `Topic: ${topic.title}. ${topic.description || ""}`;
    } else if (!resolvedContext.trim()) {
      resolvedContext = `Topic: ${resolvedTitle}`;
    }

    const generated = await generateQuizQuestions({
      title: resolvedTitle,
      contextText: resolvedContext,
      difficulty: parsed.difficulty,
      count: parsed.count,
    });

    return NextResponse.json({
      title: resolvedTitle,
      courseSlug,
      difficulty: parsed.difficulty,
      questions: generated.questions,
      provider: generated.provider,
    });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    const msg = err instanceof Error ? err.message : "Quiz operation failed";
    return apiError("INTERNAL_ERROR", msg, 500);
  }
}
