import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Topic } from "@/models/Topic";
import { apiError } from "@/lib/api-response";

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const difficulty = searchParams.get("difficulty")?.trim();
    const tag = searchParams.get("tag")?.trim();

    const filter: Record<string, unknown> = { published: true };
    if (difficulty && ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(difficulty)) {
      filter.difficulty = difficulty;
    }
    if (tag) {
      filter.tags = tag;
    }
    if (q) {
      const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: safeRegex }, { description: safeRegex }, { tags: safeRegex }];
    }

    const courses = await Course.find(filter).sort({ createdAt: 1 }).lean();

    const courseIds = courses.map((c) => c._id);
    const topicCounts = await Topic.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: "$courseId", count: { $sum: 1 } } },
    ]);
    const topicCountMap = new Map(
      topicCounts.map((t) => [String(t._id), t.count as number])
    );

    const allTags = await Course.distinct("tags", { published: true });

    return NextResponse.json({
      courses: courses.map((c) => ({
        id: String(c._id),
        title: c.title,
        slug: c.slug,
        description: c.description,
        difficulty: c.difficulty,
        tags: c.tags,
        topicCount: topicCountMap.get(String(c._id)) ?? 0,
      })),
      tags: allTags.sort(),
    });
  } catch (err) {
    console.error("GET /api/courses error:", err);
    return apiError("INTERNAL_ERROR", "Failed to load courses", 500);
  }
}
