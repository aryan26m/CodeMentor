import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Exercise } from "@/models/Exercise";
import { requireAdminApi } from "@/lib/admin-guard";
import { exerciseUpdateSchema } from "@/lib/validation/content";
import { apiError, handleZodError, stripMongoOperators } from "@/lib/api-response";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await context.params;
  await connectDB();
  const exercise = await Exercise.findById(id)
    .select("+referenceSolution")
    .lean();
  if (!exercise) return apiError("NOT_FOUND", "Exercise not found", 404);

  return NextResponse.json({
    exercise: {
      ...exercise,
      id: String(exercise._id),
      topicId: String(exercise.topicId),
    },
  });
}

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
    const parsed = exerciseUpdateSchema.parse(stripMongoOperators(raw));

    await connectDB();
    const updated = await Exercise.findByIdAndUpdate(
      id,
      { $set: parsed },
      { new: true }
    )
      .select("+referenceSolution")
      .lean();

    if (!updated) return apiError("NOT_FOUND", "Exercise not found", 404);
    return NextResponse.json({
      exercise: { ...updated, id: String(updated._id) },
    });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to update exercise", 500);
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
  const deleted = await Exercise.findByIdAndDelete(id).lean();
  if (!deleted) return apiError("NOT_FOUND", "Exercise not found", 404);
  return NextResponse.json({ deleted: true });
}
