import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Exercise } from "@/models/Exercise";
import { requireAdminApi } from "@/lib/admin-guard";
import { exerciseCreateSchema } from "@/lib/validation/content";
import { apiError, handleZodError, stripMongoOperators } from "@/lib/api-response";

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const raw = await req.json().catch(() => null);
    if (!raw) return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    const parsed = exerciseCreateSchema.parse(stripMongoOperators(raw));

    await connectDB();
    const exercise = await Exercise.create(parsed);
    return NextResponse.json(
      { exercise: { id: String(exercise._id), title: exercise.title } },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to create exercise", 500);
  }
}
