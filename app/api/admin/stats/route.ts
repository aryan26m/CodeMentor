import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Course } from "@/models/Course";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }
  if (session.user.role !== "ADMIN") {
    return apiError("FORBIDDEN", "Admin access required", 403);
  }

  await connectDB();
  const [totalUsers, totalCourses] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
  ]);

  return NextResponse.json({ totalUsers, totalCourses });
}
