import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import { LectureNote } from "@/models/LectureNote";
import { Lesson } from "@/models/Lesson";
import { Topic } from "@/models/Topic";
import { Course } from "@/models/Course";
import { CURATED_VIDEO_LECTURES } from "@/lib/video-lectures";
import { generateLectureNotes } from "@/services/study/study-service";

const createNoteSchema = z.object({
  sourceType: z.enum(["VIDEO", "LESSON", "CUSTOM"]),
  sourceId: z.string().trim().min(1).max(200),
  title: z.string().trim().max(200).optional(),
  contextText: z.string().max(6000).optional(),
  language: z.string().max(40).optional(),
  regenerate: z.boolean().optional().default(false),
});

export async function GET(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  const { searchParams } = new URL(req.url);
  const sourceType = searchParams.get("sourceType");
  const sourceId = searchParams.get("sourceId");

  await connectDB();

  if (
    (sourceType === "VIDEO" || sourceType === "LESSON" || sourceType === "CUSTOM") &&
    sourceId
  ) {
    const note = await LectureNote.findOne({
      userId: session.user.id,
      sourceType,
      sourceId,
    }).lean();
    return NextResponse.json({ note: note ?? null });
  }

  const notes = await LectureNote.find({ userId: session.user.id })
    .sort({ updatedAt: -1 })
    .limit(30)
    .lean();

  return NextResponse.json({ notes });
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const rate = checkRateLimit(`study-notes:${session.user.id}`, 15, 60 * 1000);
    if (!rate.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Rate limit exceeded. Try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = createNoteSchema.parse(body);

    await connectDB();

    if (!parsed.regenerate) {
      const existing = await LectureNote.findOne({
        userId: session.user.id,
        sourceType: parsed.sourceType,
        sourceId: parsed.sourceId,
      }).lean();
      if (existing) {
        return NextResponse.json({ note: existing, cached: true });
      }
    }

    let resolvedTitle = parsed.title || "Programming Lecture Notes";
    let resolvedContext = parsed.contextText || "";
    let courseSlug: string | undefined;
    let topicTitle: string | undefined;
    let language = parsed.language || "python";
    let topicTags: string[] = [];

    if (parsed.sourceType === "VIDEO") {
      const video = CURATED_VIDEO_LECTURES.find((v) => v.id === parsed.sourceId);
      if (!video) {
        return apiError("NOT_FOUND", "Video lecture not found", 404);
      }
      resolvedTitle = video.title;
      courseSlug = video.courseSlugs[0];
      topicTitle = video.category;
      topicTags = video.topics;
      language = video.courseSlugs.includes("javascript-basics")
        ? "javascript"
        : "python";
      resolvedContext = [
        `Video Title: ${video.title}`,
        `Channel: ${video.channel}`,
        `Level: ${video.level}`,
        `Category: ${video.category}`,
        `Topics Covered: ${video.topics.join(", ")}`,
        `Description: ${video.description}`,
      ].join("\n");
    } else if (parsed.sourceType === "LESSON") {
      const lesson = await Lesson.findById(parsed.sourceId).lean();
      if (!lesson) {
        return apiError("NOT_FOUND", "Lesson not found", 404);
      }
      const topic = await Topic.findById(lesson.topicId).lean();
      const course = topic ? await Course.findById(topic.courseId).lean() : null;
      resolvedTitle = lesson.title;
      courseSlug = course?.slug;
      topicTitle = topic?.title;
      topicTags = topic ? [topic.title] : [];
      language = course?.slug === "javascript-basics" ? "javascript" : "python";
      resolvedContext = lesson.markdownContent;
    } else {
      if (!resolvedContext.trim()) {
        resolvedContext = `Topic: ${resolvedTitle}`;
      }
    }

    const generated = await generateLectureNotes({
      title: resolvedTitle,
      contextText: resolvedContext,
      language,
      topicTags,
    });

    const saved = await LectureNote.findOneAndUpdate(
      {
        userId: session.user.id,
        sourceType: parsed.sourceType,
        sourceId: parsed.sourceId,
      },
      {
        $set: {
          title: resolvedTitle,
          courseSlug,
          topicTitle,
          summary: generated.notes.summary,
          keyConcepts: generated.notes.keyConcepts,
          codeExamples: generated.notes.codeExamples,
          commonPitfalls: generated.notes.commonPitfalls,
          quickTakeaways: generated.notes.quickTakeaways,
          markdownContent: generated.markdownContent,
          provider: generated.provider,
          bookmarked: true,
        },
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({ note: saved, cached: false });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    const msg = err instanceof Error ? err.message : "Failed to generate notes";
    return apiError("INTERNAL_ERROR", msg, 500);
  }
}

export async function DELETE(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return apiError("BAD_REQUEST", "Note id is required", 400);
  }

  await connectDB();
  await LectureNote.deleteOne({ _id: id, userId: session.user.id });
  return NextResponse.json({ deleted: true });
}
