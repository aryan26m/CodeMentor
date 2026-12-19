import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { buildSuggestion } from "@/lib/dsa-suggester";
import { Course, RemedialQueue } from "@/models";
import { getSuggestionTreeMetadata } from "@/new-ml/suggestion-tree/predict-suggestion";

const SuggestSchema = z.object({
  skillLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  mode: z.enum(["PRACTICE", "REVISION", "INTERVIEW_PREP"]).default("PRACTICE"),
  track: z.enum(["DSA", "LANGUAGE"]).default("DSA"),
  language: z.enum(["PYTHON", "CPP", "JAVASCRIPT"]).default("PYTHON"),
  topic: z.string().min(1).default("Arrays"),
  pattern: z.string().optional(),
  learningStage: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "PROFESSIONAL"]).optional(),
  sheetTag: z.string().optional(),
  currentQuestionSlug: z.string().optional(),
  currentDifficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  actualTimeMinutes: z.number().min(0).max(300).optional(),
  isFirstTimeTopic: z.boolean().optional(),
  topicMasteryScore: z.number().min(0).max(100).default(45),
  recentPassRate: z.number().min(0).max(1).default(0.6),
  sheetProgressRatio: z.number().min(0).max(1).default(0.25),
  gaveUpOrSkipped: z.boolean().default(false),
  consecutiveFailures: z.number().min(0).max(50).default(0),
  repeatedErrorType: z
    .enum([
      "NONE",
      "SYNTAX",
      "RUNTIME_ERROR",
      "TLE_COMPLEXITY",
      "LOGIC_EDGE_CASE",
      "WRONG_APPROACH",
    ])
    .default("NONE"),
  errorRepeatCount: z.number().min(0).max(50).default(0),
  hintsUsedOnCurrent: z.number().min(0).max(50).default(0),
  daysSinceLastSolved: z.number().min(0).max(365).default(0),
  solvedWithHeavyHints: z.boolean().default(false),
  passedFirstTry: z.boolean().optional(),
  solvedSlugs: z.array(z.string()).optional(),
});

export async function GET() {
  return NextResponse.json({ model: getSuggestionTreeMetadata() });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = SuggestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  let courseLink: { title: string; slug: string; url: string } | null = null;
  let userId: string | undefined;

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const session = await getServerSession(authOptions);
      userId = (session?.user as { id?: string } | undefined)?.id;

      // Recommend an existing CodeMentor Course matching topic/language
      const topicRegex = new RegExp(input.topic.split(" ")[0], "i");
      const langRegex = new RegExp(input.language === "CPP" ? "c\\+\\+" : input.language, "i");
      const matchedCourse =
        (await Course.findOne({ $or: [{ title: topicRegex }, { description: topicRegex }] }).lean()) ??
        (await Course.findOne({ $or: [{ title: langRegex }, { description: langRegex }] }).lean());

      if (matchedCourse && matchedCourse.slug) {
        courseLink = {
          title: matchedCourse.title,
          slug: matchedCourse.slug,
          url: `/courses/${matchedCourse.slug}`,
        };
      }
    } catch {
      // Non-fatal; suggestion engine works with local catalog too
    }
  }

  const result = buildSuggestion({
    ...input,
    courseLink,
  });

  // Save active Remedial Detour Pack in MongoDB when a logged-in learner is stuck
  if (
    userId &&
    input.currentQuestionSlug &&
    result.remedialDetourPack.length > 0 &&
    process.env.MONGODB_URI
  ) {
    try {
      await RemedialQueue.findOneAndUpdate(
        {
          userId,
          stuckQuestionSlug: input.currentQuestionSlug,
          status: "ACTIVE",
        },
        {
          $set: {
            sheetTag: input.sheetTag ?? "CUSTOM",
            topic: input.topic,
            pattern: result.recommendedQuestion?.pattern ?? input.topic,
            triggerReason: result.explanation,
            errorType: input.repeatedErrorType,
            items: result.remedialDetourPack.map((item) => ({
              ...item,
              completed: false,
            })),
          },
        },
        { upsert: true, new: true }
      );
    } catch {
      // Ignore persistence errors so UX stays smooth
    }
  }

  return NextResponse.json(result);
}
