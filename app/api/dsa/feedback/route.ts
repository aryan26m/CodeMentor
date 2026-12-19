import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { computeTimeRatio } from "@/lib/error-classifier";
import { DsaSuggestionFeedback } from "@/models";

const FeedbackSchema = z.object({
  questionSlug: z.string().optional(),
  recommendedSlug: z.string().optional(),
  recommendedAction: z.string().min(1),
  decisionPath: z.array(z.string()).default([]),
  featuresSnapshot: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
  accepted: z.boolean().default(true),
  solved: z.boolean().optional(),
  errorType: z.string().optional(),
  actualTimeMinutes: z.number().min(0).max(300).optional(),
  skillLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
  hintsUsed: z.number().min(0).max(50).default(0),
  passedFirstTry: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = FeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const { expectedMinutes, timeRatio } =
    typeof data.actualTimeMinutes === "number"
      ? computeTimeRatio(data.actualTimeMinutes, data.skillLevel, data.difficulty)
      : { expectedMinutes: undefined, timeRatio: undefined };

  const mastered = Boolean(
    data.passedFirstTry &&
      typeof timeRatio === "number" &&
      timeRatio <= 1.5 &&
      data.hintsUsed === 0
  );

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const session = await getServerSession(authOptions);
      const userId = (session?.user as { id?: string } | undefined)?.id;
      if (userId) {
        const doc = await DsaSuggestionFeedback.create({
          userId,
          questionSlug: data.questionSlug,
          recommendedSlug: data.recommendedSlug,
          recommendedAction: data.recommendedAction,
          decisionPath: data.decisionPath,
          featuresSnapshot: data.featuresSnapshot,
          accepted: data.accepted,
          solved: data.solved,
          errorType: data.errorType,
          actualTimeMinutes: data.actualTimeMinutes,
          expectedTimeMinutes: expectedMinutes,
          timeRatio,
          hintsUsed: data.hintsUsed,
          passedFirstTry: data.passedFirstTry,
          mastered,
        });
        return NextResponse.json({ saved: true, id: String(doc._id), mastered, timeRatio });
      }
    } catch {
      // Non-fatal fallback
    }
  }

  return NextResponse.json({
    saved: false,
    reason: "Sign in with MongoDB configured to persist real-data retraining logs.",
    mastered,
    timeRatio,
  });
}
