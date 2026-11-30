import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Topic } from "@/models/Topic";
import { Lesson } from "@/models/Lesson";
import { Exercise } from "@/models/Exercise";
import { requireAdminApi } from "@/lib/admin-guard";
import { topicUpdateSchema } from "@/lib/validation/content";
import { apiError, handleZodError, stripMongoOperators } from "@/lib/api-response";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const raw = await req.json().catch(() => null);
    if (!raw) return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    const parsed = topicUpdateSchema.parse(stripMongoOperators(raw));

    await connectDB();
    const updated = await Topic.findByIdAndUpdate(
      id,
      { $set: parsed },
      { new: true }
    ).lean();
    if (!updated) return apiError("NOT_FOUND", "Topic not found", 404);
    return NextResponse.json({ topic: { ...updated, id: String(updated._id) } });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to update topic", 500);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await context.params;
  await connectDB();
  const deleted = await Topic.findByIdAndDelete(id).lean();
  if (!deleted) return apiError("NOT_FOUND", "Topic not found", 404);
  await Promise.all([
    Lesson.deleteMany({ topicId: id }),
    Exercise.deleteMany({ topicId: id }),
  ]);
  return NextResponse.json({ deleted: true });
}
