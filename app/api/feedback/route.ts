import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { FeedbackReport } from "@/models/FeedbackReport";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError, stripMongoOperators } from "@/lib/api-response";

const feedbackSchema = z.object({
  exerciseId: z.string().min(1),
  category: z.enum(["WRONG_TEST", "UNCLEAR_PROMPT", "TYPO", "OTHER"]).default("OTHER"),
  text: z.string().trim().min(5).max(2000),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const raw = await req.json().catch(() => null);
    const parsed = feedbackSchema.parse(stripMongoOperators(raw));

    await connectDB();
    await FeedbackReport.create({
      userId: session.user.id,
      exerciseId: parsed.exerciseId,
      category: parsed.category,
      text: parsed.text,
    });

    return NextResponse.json({ submitted: true }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to submit feedback", 500);
  }
}
