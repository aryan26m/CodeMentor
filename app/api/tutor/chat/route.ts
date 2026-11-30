import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { TutorConversation } from "@/models/TutorConversation";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  checkDailyFreeLimit,
  generateTutorReply,
} from "@/services/tutor/tutor-service";

const chatPostSchema = z.object({
  exerciseId: z.string().optional(),
  language: z.enum(["python", "javascript", "cpp", "java"]).default("python"),
  code: z.string().max(65536).optional(),
  hintLevel: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  message: z.string().trim().min(1).max(1500),
  stream: z.boolean().optional().default(false),
});

export async function GET(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  const { searchParams } = new URL(req.url);
  const exerciseId = searchParams.get("exerciseId") || undefined;

  await connectDB();
  const convo = await TutorConversation.findOne({
    userId: session.user.id,
    ...(exerciseId ? { exerciseId } : { exerciseId: { $exists: false } }),
  }).lean();

  return NextResponse.json({ messages: convo?.messages ?? [] });
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const rate = checkRateLimit(`tutor:${session.user.id}`, 20, 60 * 1000);
    if (!rate.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Rate limit exceeded. Try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const daily = await checkDailyFreeLimit(session.user.id, session.user.plan);
    if (!daily.allowed) {
      return apiError(
        "FORBIDDEN",
        `Daily free AI Tutor limit reached (${daily.used}/${daily.limit}). Upgrade to Pro for unlimited tutor messages.`,
        403
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = chatPostSchema.parse(body);

    const result = await generateTutorReply({
      userId: session.user.id,
      exerciseId: parsed.exerciseId,
      language: parsed.language,
      learnerCode: parsed.code,
      hintLevel: parsed.hintLevel,
      userQuestion: parsed.message,
    });

    if (parsed.stream) {
      const encoder = new TextEncoder();
      const words = result.response.message.split(/(\s+)/);
      const stream = new ReadableStream({
        async start(controller) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: "meta",
                interactionId: result.interactionId,
                mistakeCategory: result.response.mistakeCategory,
                hintLevel: result.response.hintLevel,
                fallbackUsed: result.fallbackUsed,
              })}\n\n`
            )
          );
          for (const chunk of words) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "token", text: chunk })}\n\n`
              )
            );
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`)
          );
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("POST /api/tutor/chat error:", err);
    return apiError("INTERNAL_ERROR", "Failed to process tutor message", 500);
  }
}
