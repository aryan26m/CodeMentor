import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Topic } from "@/models/Topic";
import { requireAdminApi } from "@/lib/admin-guard";
import { topicCreateSchema } from "@/lib/validation/content";
import { apiError, handleZodError, stripMongoOperators } from "@/lib/api-response";

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const raw = await req.json().catch(() => null);
    if (!raw) return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    const parsed = topicCreateSchema.parse(stripMongoOperators(raw));

    await connectDB();
    const topic = await Topic.create(parsed);
    return NextResponse.json(
      { topic: { ...topic.toObject(), id: String(topic._id) } },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to create topic", 500);
  }
}
