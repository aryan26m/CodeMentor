import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Exercise } from "@/models/Exercise";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import { maskHiddenResults, runInExecutor } from "@/services/executor-client";

const runSchema = z.object({
  exerciseId: z.string().min(1),
  language: z.enum(["python", "javascript", "cpp", "java"]),
  code: z.string().min(1).max(65536),
  customStdin: z.string().max(10000).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const limit = checkRateLimit(`run:${session.user.id}`, 30, 60 * 1000);
    if (!limit.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Rate limit exceeded. Try again in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = runSchema.parse(body);

    await connectDB();
    const exercise = await Exercise.findById(parsed.exerciseId).lean();
    if (!exercise) {
      return apiError("NOT_FOUND", "Exercise not found", 404);
    }

    const tests =
      parsed.customStdin !== undefined
        ? [{ input: parsed.customStdin, expectedOutput: "", isHidden: false, weight: 1 }]
        : (exercise.testCases ?? [])
            .filter((t) => !t.isHidden)
            .map((t) => ({
              input: t.input,
              expectedOutput: t.expectedOutput,
              isHidden: false,
              weight: t.weight,
            }));

    if (tests.length === 0) {
      return apiError("BAD_REQUEST", "No sample tests available for this exercise", 400);
    }

    const execResult = await runInExecutor({
      language: parsed.language,
      sourceCode: parsed.code,
      tests,
      limits: {
        timeLimitMs: exercise.limits?.timeLimitMs ?? 2000,
        memoryLimitMb: exercise.limits?.memoryLimitMb ?? 128,
        strictOutput: exercise.limits?.strictOutput ?? false,
      },
    });

    return NextResponse.json({
      mode: parsed.customStdin !== undefined ? "CUSTOM_RUN" : "SAMPLE_RUN",
      verdict: execResult.verdict,
      score: execResult.score,
      timeMs: execResult.timeMs,
      results: maskHiddenResults(execResult.results),
    });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    const message = err instanceof Error ? err.message : "Run failed";
    return apiError("INTERNAL_ERROR", message, 500);
  }
}
