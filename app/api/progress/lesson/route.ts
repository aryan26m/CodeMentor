import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Lesson } from "@/models/Lesson";
import { LessonProgress } from "@/models/LessonProgress";
import { getAuthSession } from "@/lib/auth";
import { lessonProgressSchema } from "@/lib/validation/content";
import { apiError, handleZodError } from "@/lib/api-response";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    }

    const { lessonId } = lessonProgressSchema.parse(body);
    await connectDB();

    const lesson = await Lesson.findById(lessonId).lean();
    if (!lesson) {
      return apiError("NOT_FOUND", "Lesson not found", 404);
    }

    await LessonProgress.findOneAndUpdate(
      { userId: session.user.id, lessonId },
      {
        $setOnInsert: {
          userId: session.user.id,
          lessonId,
          completedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ completed: true, lessonId }, { status: 200 });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("POST /api/progress/lesson error:", err);
    return apiError("INTERNAL_ERROR", "Failed to save lesson progress", 500);
  }
}
