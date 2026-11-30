import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Exercise } from "@/models/Exercise";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ courses: [], exercises: [] });
  }

  await connectDB();
  const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

  const [courses, exercises] = await Promise.all([
    Course.find({ published: true, title: safeRegex })
      .select("title slug difficulty")
      .limit(5)
      .lean(),
    Exercise.find({ published: true, title: safeRegex })
      .select("title difficulty")
      .limit(8)
      .lean(),
  ]);

  return NextResponse.json({
    courses: courses.map((c) => ({
      id: String(c._id),
      title: c.title,
      slug: c.slug,
      difficulty: c.difficulty,
    })),
    exercises: exercises.map((e) => ({
      id: String(e._id),
      title: e.title,
      difficulty: e.difficulty,
    })),
  });
}
