import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  checkDailyFreeLimit,
  generateTutorReply,
} from "@/services/tutor/tutor-service";

const explainSchema = z.object({
  exerciseId: z.string().min(1),
  language: z.enum(["python", "javascript", "cpp", "java"]),
  code: z.string().max(65536).optional(),
  hintLevel: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
});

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
        `Daily free AI Tutor limit reached (${daily.used}/${daily.limit}). Upgrade to Pro for unlimited hints.`,
        403
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = explainSchema.parse(body);

    const result = await generateTutorReply({
      userId: session.user.id,
      exerciseId: parsed.exerciseId,
      language: parsed.language,
      learnerCode: parsed.code,
      hintLevel: parsed.hintLevel,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("POST /api/tutor/explain-failure error:", err);
    return apiError("INTERNAL_ERROR", "Failed to generate tutor feedback", 500);
  }
}
