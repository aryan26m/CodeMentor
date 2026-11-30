import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { Course } from "@/models/Course";
import { Topic } from "@/models/Topic";
import { Exercise } from "@/models/Exercise";
import { Submission } from "@/models/Submission";
import { User } from "@/models/User";
import { getAuthSession } from "@/lib/auth";
import { hasPlanAccess } from "@/lib/plan-gate";
import { apiError, handleZodError } from "@/lib/api-response";

const issueSchema = z.object({
  courseId: z.string().min(1),
});

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  await connectDB();
  const [certs, courses] = await Promise.all([
    Certificate.find({ userId: session.user.id }).sort({ issuedAt: -1 }).lean(),
    Course.find({ published: true }).select("title slug").lean(),
  ]);

  const courseMap = new Map(courses.map((c) => [String(c._id), c]));

  return NextResponse.json({
    certificates: certs.map((c) => ({
      id: String(c._id),
      verifyId: c.verifyId,
      courseId: String(c.courseId),
      courseTitle: courseMap.get(String(c.courseId))?.title ?? "Course",
      issuedAt: c.issuedAt,
    })),
    courses: courses.map((c) => ({ id: String(c._id), title: c.title })),
  });
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    await connectDB();
    const user = await User.findById(session.user.id).lean();
    if (!user) return apiError("NOT_FOUND", "User not found", 404);

    if (!hasPlanAccess(user.plan, ["PRO", "INSTITUTION"])) {
      return apiError(
        "FORBIDDEN",
        "Certificates require the Pro or Institution plan. Switch plans on /pricing.",
        403
      );
    }

    const body = await req.json().catch(() => null);
    const { courseId } = issueSchema.parse(body);

    const course = await Course.findById(courseId).lean();
    if (!course) return apiError("NOT_FOUND", "Course not found", 404);

    const existing = await Certificate.findOne({
      userId: session.user.id,
      courseId,
    }).lean();
    if (existing) {
      return NextResponse.json({
        certificate: {
          id: String(existing._id),
          verifyId: existing.verifyId,
          courseTitle: course.title,
          issuedAt: existing.issuedAt,
        },
      });
    }

    // Verify all published exercises in the course are solved
    const topics = await Topic.find({ courseId }).select("_id").lean();
    const exercises = await Exercise.find({
      topicId: { $in: topics.map((t) => t._id) },
      published: true,
    })
      .select("_id")
      .lean();

    if (exercises.length > 0) {
      const solved = await Submission.distinct("exerciseId", {
        userId: session.user.id,
        exerciseId: { $in: exercises.map((e) => e._id) },
        verdict: "PASSED",
        mode: "SUBMIT",
      });
      if (solved.length < exercises.length) {
        return apiError(
          "BAD_REQUEST",
          `Complete all ${exercises.length} exercises in ${course.title} first (${solved.length}/${exercises.length} solved).`,
          400
        );
      }
    }

    const verifyId = `CM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const cert = await Certificate.create({
      userId: session.user.id,
      courseId,
      verifyId,
      issuedAt: new Date(),
    });

    return NextResponse.json(
      {
        certificate: {
          id: String(cert._id),
          verifyId: cert.verifyId,
          courseTitle: course.title,
          issuedAt: cert.issuedAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to issue certificate", 500);
  }
}
