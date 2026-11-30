import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Draft } from "@/models/Draft";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";

const draftPutSchema = z.object({
  exerciseId: z.string().min(1),
  language: z.enum(["python", "javascript", "cpp", "java"]),
  code: z.string().max(65536),
});

export async function GET(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  const { searchParams } = new URL(req.url);
  const exerciseId = searchParams.get("exerciseId");
  const rawLanguage = searchParams.get("language");
  const langParsed = z
    .enum(["python", "javascript", "cpp", "java"])
    .safeParse(rawLanguage);
  if (!exerciseId || !langParsed.success) {
    return apiError(
      "BAD_REQUEST",
      "exerciseId and valid language are required",
      400
    );
  }

  await connectDB();
  const draft = await Draft.findOne({
    userId: session.user.id,
    exerciseId,
    language: langParsed.data,
  }).lean();

  return NextResponse.json({ code: draft?.code ?? null });
}

export async function PUT(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    const parsed = draftPutSchema.parse(body);

    await connectDB();
    await Draft.findOneAndUpdate(
      {
        userId: session.user.id,
        exerciseId: parsed.exerciseId,
        language: parsed.language,
      },
      { $set: { code: parsed.code } },
      { upsert: true, new: true }
    );

    return NextResponse.json({ saved: true });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to save draft", 500);
  }
}
