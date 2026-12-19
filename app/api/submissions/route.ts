import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Submission } from "@/models/Submission";
import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { maskHiddenResults } from "@/services/executor-client";

export async function GET(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  const { searchParams } = new URL(req.url);
  const exerciseId = searchParams.get("exerciseId");
  if (!exerciseId) {
    return apiError("BAD_REQUEST", "exerciseId is required", 400);
  }

  await connectDB();
  const submissions = await Submission.find({
    userId: session.user.id,
    exerciseId,
    mode: "SUBMIT",
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return NextResponse.json({
    submissions: submissions.map((s) => ({
      id: String(s._id),
      language: s.language,
      code: s.code,
      verdict: s.verdict,
      score: s.score,
      timeMs: s.timeMs,
      createdAt: s.createdAt,
      results: maskHiddenResults(s.results ?? []),
    })),
  });
}
