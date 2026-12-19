import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { User } from "@/models/User";

const OnboardingSchema = z.object({
  learnerRole: z.enum([
    "COLLEGE_STUDENT",
    "PROFESSIONAL",
    "SCHOOL_STUDENT",
    "SELF_LEARNER",
  ]),
  primaryGoal: z.enum([
    "DSA_INTERVIEWS",
    "LEARN_LANGUAGE",
    "COLLEGE_EXAMS",
    "BUILD_PROJECTS",
  ]),
  skillLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  preferredLanguage: z.enum(["python", "javascript", "cpp", "java"]),
  dailyGoalMinutes: z.number().int().min(10).max(480).default(45),
});

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  await connectDB();
  const user = await User.findById(session.user.id)
    .select(
      "name email preferredLanguage onboardingCompleted learnerRole primaryGoal skillLevel dailyGoalMinutes"
    )
    .lean();

  if (!user) {
    return apiError("NOT_FOUND", "User not found", 404);
  }

  return NextResponse.json({
    onboardingCompleted: Boolean(user.onboardingCompleted),
    learnerRole: user.learnerRole ?? "COLLEGE_STUDENT",
    primaryGoal: user.primaryGoal ?? "DSA_INTERVIEWS",
    skillLevel: user.skillLevel ?? "BEGINNER",
    preferredLanguage: user.preferredLanguage ?? "python",
    dailyGoalMinutes: user.dailyGoalMinutes ?? 45,
    name: user.name,
  });
}

async function saveOnboarding(req: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = OnboardingSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid onboarding data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await connectDB();
  const updated = await User.findByIdAndUpdate(
    session.user.id,
    {
      $set: {
        ...parsed.data,
        onboardingCompleted: true,
      },
    },
    { new: true }
  )
    .select(
      "preferredLanguage onboardingCompleted learnerRole primaryGoal skillLevel dailyGoalMinutes"
    )
    .lean();

  if (!updated) {
    return apiError("NOT_FOUND", "User not found", 404);
  }

  return NextResponse.json({
    saved: true,
    onboardingCompleted: updated.onboardingCompleted,
    learnerRole: updated.learnerRole,
    primaryGoal: updated.primaryGoal,
    skillLevel: updated.skillLevel,
    preferredLanguage: updated.preferredLanguage,
    dailyGoalMinutes: updated.dailyGoalMinutes,
  });
}

export async function POST(req: NextRequest) {
  return saveOnboarding(req);
}

export async function PATCH(req: NextRequest) {
  return saveOnboarding(req);
}
