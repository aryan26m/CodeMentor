import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { AIInteraction } from "@/models/AIInteraction";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";

const rateSchema = z.object({
  interactionId: z.string().min(1),
  rating: z.enum(["UP", "DOWN"]),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    const parsed = rateSchema.parse(body);

    await connectDB();
    const updated = await AIInteraction.findOneAndUpdate(
      { _id: parsed.interactionId, userId: session.user.id },
      { $set: { rating: parsed.rating } },
      { new: true }
    ).lean();

    if (!updated) {
      return apiError("NOT_FOUND", "AI interaction not found", 404);
    }

    return NextResponse.json({ saved: true, rating: updated.rating });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to save rating", 500);
  }
}
