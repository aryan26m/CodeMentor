import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Exercise } from "@/models/Exercise";
import { Submission } from "@/models/Submission";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import { maskHiddenResults, runInExecutor } from "@/services/executor-client";
import { updateProgressAfterSubmission } from "@/services/progress-service";

const submitSchema = z.object({
  exerciseId: z.string().min(1),
  language: z.enum(["python", "javascript", "cpp", "java"]),
  code: z.string().min(1).max(65536),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const limit = checkRateLimit(`submit:${session.user.id}`, 15, 60 * 1000);
    if (!limit.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Rate limit exceeded. Try again in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = submitSchema.parse(body);

    await connectDB();
    const exercise = await Exercise.findById(parsed.exerciseId).lean();
    if (!exercise || !exercise.published) {
      return apiError("NOT_FOUND", "Exercise not found", 404);
    }

    const tests = (exercise.testCases ?? []).map((t) => ({
      input: t.input,
      expectedOutput: t.expectedOutput,
      isHidden: Boolean(t.isHidden),
      weight: t.weight ?? 1,
    }));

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

    const submission = await Submission.create({
      userId: session.user.id,
      exerciseId: exercise._id,
      language: parsed.language,
      code: parsed.code,
      mode: "SUBMIT",
      verdict: execResult.verdict,
      score: execResult.score,
      results: execResult.results,
      timeMs: execResult.timeMs,
    });

    await updateProgressAfterSubmission({
      userId: session.user.id,
      exerciseId: String(exercise._id),
      topicId: String(exercise.topicId),
      verdict: execResult.verdict,
      score: execResult.score,
    });

    return NextResponse.json(
      {
        submissionId: String(submission._id),
        verdict: execResult.verdict,
        score: execResult.score,
        timeMs: execResult.timeMs,
        results: maskHiddenResults(execResult.results),
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    const message = err instanceof Error ? err.message : "Submission failed";
    return apiError("INTERNAL_ERROR", message, 500);
  }
}
