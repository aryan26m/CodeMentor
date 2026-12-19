import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import { analyzeCodeComplexity } from "@/services/study/study-service";

const analyzeSchema = z.object({
  code: z.string().trim().min(5).max(12000),
  language: z.enum(["python", "javascript", "cpp", "java"]).default("python"),
  goal: z.string().trim().max(300).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const rate = checkRateLimit(`study-analyze:${session.user.id}`, 15, 60 * 1000);
    if (!rate.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Rate limit exceeded. Try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = analyzeSchema.parse(body);

    const result = await analyzeCodeComplexity({
      code: parsed.code,
      language: parsed.language,
      goal: parsed.goal,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    const msg = err instanceof Error ? err.message : "Code analysis failed";
    return apiError("INTERNAL_ERROR", msg, 500);
  }
}
