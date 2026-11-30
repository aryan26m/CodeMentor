import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { User } from "@/models/User";
import { Course } from "@/models/Course";
import { apiError } from "@/lib/api-response";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await connectDB();

  const cert = await Certificate.findOne({ verifyId: id }).lean();
  if (!cert) {
    return apiError("NOT_FOUND", "Certificate not found", 404);
  }

  const [user, course] = await Promise.all([
    User.findById(cert.userId).select("name").lean(),
    Course.findById(cert.courseId).select("title difficulty").lean(),
  ]);

  return NextResponse.json({
    valid: true,
    verifyId: cert.verifyId,
    learnerName: user?.name ?? "Learner",
    courseTitle: course?.title ?? "Course",
    difficulty: course?.difficulty ?? "BEGINNER",
    issuedAt: cert.issuedAt,
  });
}
