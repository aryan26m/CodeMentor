import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Exercise } from "@/models/Exercise";
import { apiError } from "@/lib/api-response";

/**
 * Learner-facing exercise endpoint: explicitly strips hidden test cases
 * and never selects referenceSolution.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();

    const exercise = await Exercise.findOne({ _id: id, published: true }).lean();
    if (!exercise) {
      return apiError("NOT_FOUND", "Exercise not found", 404);
    }

    const visibleTests = (exercise.testCases ?? []).filter((t) => !t.isHidden);

    return NextResponse.json({
      exercise: {
        id: String(exercise._id),
        topicId: String(exercise.topicId),
        title: exercise.title,
        description: exercise.description,
        difficulty: exercise.difficulty,
        conceptTags: exercise.conceptTags,
        constraints: exercise.constraints,
        sampleIO: exercise.sampleIO,
        starterCode: exercise.starterCode,
        visibleTestCases: visibleTests,
        totalTestCount: exercise.testCases?.length ?? 0,
        limits: exercise.limits,
      },
    });
  } catch (err) {
    console.error("GET /api/exercises/[id] error:", err);
    return apiError("INTERNAL_ERROR", "Failed to load exercise", 500);
  }
}
