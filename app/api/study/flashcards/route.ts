import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import { CURATED_VIDEO_LECTURES } from "@/lib/video-lectures";
import { Lesson } from "@/models/Lesson";
import { generateFlashcards } from "@/services/study/study-service";

const flashcardsSchema = z.object({
  sourceType: z.enum(["VIDEO", "LESSON", "CUSTOM"]).default("CUSTOM"),
  sourceId: z.string().trim().min(1).max(200),
  title: z.string().trim().max(200).optional(),
  contextText: z.string().max(4000).optional(),
  count: z.number().int().min(3).max(12).default(6),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const rate = checkRateLimit(`study-cards:${session.user.id}`, 15, 60 * 1000);
    if (!rate.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Rate limit exceeded. Try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = flashcardsSchema.parse(body);

    let title = parsed.title || "Programming Flashcards";
    let contextText = parsed.contextText || "";

    if (parsed.sourceType === "VIDEO") {
      const video = CURATED_VIDEO_LECTURES.find((v) => v.id === parsed.sourceId);
      if (!video) return apiError("NOT_FOUND", "Video lecture not found", 404);
      title = video.title;
      contextText = `${video.title}. Topics: ${video.topics.join(", ")}. ${video.description}`;
    } else if (parsed.sourceType === "LESSON") {
      await connectDB();
      const lesson = await Lesson.findById(parsed.sourceId).lean();
      if (!lesson) return apiError("NOT_FOUND", "Lesson not found", 404);
      title = lesson.title;
      contextText = lesson.markdownContent;
    } else if (!contextText.trim()) {
      contextText = `Topic: ${title}`;
    }

    const result = await generateFlashcards({
      title,
      contextText,
      count: parsed.count,
    });

    return NextResponse.json({
      title,
      cards: result.cards,
      provider: result.provider,
    });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    const msg = err instanceof Error ? err.message : "Failed to generate flashcards";
    return apiError("INTERNAL_ERROR", msg, 500);
  }
}
