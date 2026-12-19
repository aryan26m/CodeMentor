import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Topic } from "@/models/Topic";
import { Lesson } from "@/models/Lesson";
import { Exercise } from "@/models/Exercise";
import { requireAdminApi } from "@/lib/admin-guard";
import { courseCreateSchema } from "@/lib/validation/content";
import { apiError, handleZodError, stripMongoOperators } from "@/lib/api-response";

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  await connectDB();
  const [courses, topics, lessons, exercises] = await Promise.all([
    Course.find().sort({ createdAt: 1 }).lean(),
    Topic.find().sort({ order: 1 }).lean(),
    Lesson.find().sort({ order: 1 }).select("_id topicId title order").lean(),
    Exercise.find()
      .sort({ order: 1 })
      .select("_id topicId title difficulty published order")
      .lean(),
  ]);

  return NextResponse.json({
    courses: courses.map((c) => ({
      id: String(c._id),
      title: c.title,
      slug: c.slug,
      description: c.description,
      difficulty: c.difficulty,
      tags: c.tags,
      published: c.published,
      topics: topics
        .filter((t) => String(t.courseId) === String(c._id))
        .map((t) => ({
          id: String(t._id),
          title: t.title,
          description: t.description,
          order: t.order,
          lessons: lessons
            .filter((l) => String(l.topicId) === String(t._id))
            .map((l) => ({
              id: String(l._id),
              title: l.title,
              order: l.order,
            })),
          exercises: exercises
            .filter((e) => String(e.topicId) === String(t._id))
            .map((e) => ({
              id: String(e._id),
              title: e.title,
              difficulty: e.difficulty,
              published: e.published,
              order: e.order,
            })),
        })),
    })),
  });
}

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const raw = await req.json().catch(() => null);
    if (!raw) return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    const parsed = courseCreateSchema.parse(stripMongoOperators(raw));

    await connectDB();
    const existing = await Course.findOne({ slug: parsed.slug }).lean();
    if (existing) {
      return apiError("CONFLICT", "A course with this slug already exists", 409);
    }

    const created = await Course.create(parsed);
    return NextResponse.json(
      {
        course: {
          id: String(created._id),
          title: created.title,
          slug: created.slug,
          difficulty: created.difficulty,
          published: created.published,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("POST /api/admin/courses error:", err);
    return apiError("INTERNAL_ERROR", "Failed to create course", 500);
  }
}
