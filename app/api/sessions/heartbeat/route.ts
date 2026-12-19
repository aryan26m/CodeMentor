import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { ExerciseSession } from "@/models/ExerciseSession";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";

const heartbeatSchema = z.object({
  exerciseId: z.string().min(1),
  // Cap single heartbeat delta at 120s (pauses after 2 min of inactivity)
  deltaSeconds: z.number().int().min(1).max(120),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    const parsed = heartbeatSchema.parse(body);

    await connectDB();
    const updated = await ExerciseSession.findOneAndUpdate(
      { userId: session.user.id, exerciseId: parsed.exerciseId },
      {
        $inc: { activeSeconds: parsed.deltaSeconds },
        $set: { lastHeartbeatAt: new Date() },
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({ activeSeconds: updated?.activeSeconds ?? 0 });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to record session time", 500);
  }
}
