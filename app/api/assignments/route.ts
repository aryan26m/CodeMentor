import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Classroom } from "@/models/Classroom";
import { Assignment } from "@/models/Assignment";
import { Notification } from "@/models/Notification";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";

const createAssignmentSchema = z.object({
  classroomId: z.string().min(1),
  title: z.string().trim().min(3).max(150),
  exerciseIds: z.array(z.string().min(1)).min(1),
  dueDate: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    const parsed = createAssignmentSchema.parse(body);

    await connectDB();
    const classroom = await Classroom.findOne({
      _id: parsed.classroomId,
      teacherId: session.user.id,
    }).lean();

    if (!classroom) {
      return apiError("FORBIDDEN", "Only the classroom teacher can create assignments", 403);
    }

    const assignment = await Assignment.create({
      classroomId: classroom._id,
      title: parsed.title,
      exerciseIds: parsed.exerciseIds,
      dueDate: new Date(parsed.dueDate),
    });

    if (classroom.members.length > 0) {
      await Notification.insertMany(
        classroom.members.map((memberId) => ({
          userId: memberId,
          text: `New assignment in ${classroom.name}: ${parsed.title}`,
          link: "/classrooms",
        }))
      );
    }

    return NextResponse.json(
      { assignment: { id: String(assignment._id), title: assignment.title } },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to create assignment", 500);
  }
}
