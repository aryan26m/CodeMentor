import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Lesson } from "@/models/Lesson";
import { requireAdminApi } from "@/lib/admin-guard";
import { lessonCreateSchema } from "@/lib/validation/content";
import { apiError, handleZodError, stripMongoOperators } from "@/lib/api-response";

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const raw = await req.json().catch(() => null);
    if (!raw) return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    const parsed = lessonCreateSchema.parse(stripMongoOperators(raw));

    await connectDB();
    const lesson = await Lesson.create(parsed);
    return NextResponse.json(
      { lesson: { ...lesson.toObject(), id: String(lesson._id) } },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to create lesson", 500);
  }
}
