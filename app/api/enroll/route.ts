import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Enrollment } from "@/models/Enrollment";
import { getAuthSession } from "@/lib/auth";
import { enrollSchema } from "@/lib/validation/content";
import { apiError, handleZodError } from "@/lib/api-response";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    }

    const { courseId } = enrollSchema.parse(body);
    await connectDB();

    const course = await Course.findById(courseId).lean();
    if (!course || !course.published) {
      return apiError("NOT_FOUND", "Course not found", 404);
    }

    await Enrollment.findOneAndUpdate(
      { userId: session.user.id, courseId },
      { $setOnInsert: { userId: session.user.id, courseId, enrolledAt: new Date() } },
      { upsert: true, new: true }
    );

    return NextResponse.json({ enrolled: true, courseId }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("POST /api/enroll error:", err);
    return apiError("INTERNAL_ERROR", "Failed to enroll", 500);
  }
}
