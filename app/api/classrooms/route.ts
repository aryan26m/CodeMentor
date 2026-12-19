import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Classroom } from "@/models/Classroom";
import { Assignment } from "@/models/Assignment";
import { Exercise } from "@/models/Exercise";
import { MistakeLog } from "@/models/MistakeLog";
import { TopicMastery } from "@/models/TopicMastery";
import { Topic } from "@/models/Topic";
import { User } from "@/models/User";
import { getAuthSession } from "@/lib/auth";
import { hasPlanAccess } from "@/lib/plan-gate";
import { apiError, handleZodError } from "@/lib/api-response";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    name: z.string().trim().min(3).max(120),
  }),
  z.object({
    action: z.literal("join"),
    inviteCode: z.string().trim().min(4).max(20),
  }),
]);

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  await connectDB();
  const userId = session.user.id;

  const [taught, joined, exercises] = await Promise.all([
    Classroom.find({ teacherId: userId }).sort({ createdAt: -1 }).lean(),
    Classroom.find({ members: userId }).sort({ createdAt: -1 }).lean(),
    Exercise.find({ published: true }).select("_id title").lean(),
  ]);

  const allClassroomIds = [...taught, ...joined].map((c) => c._id);
  const assignments = await Assignment.find({
    classroomId: { $in: allClassroomIds },
  })
    .sort({ dueDate: 1 })
    .lean();

  // Class-wide weakness report for taught classrooms
  const taughtWithReports = await Promise.all(
    taught.map(async (c) => {
      const [weakTopicsAgg, mistakeAgg] = await Promise.all([
        TopicMastery.aggregate([
          { $match: { userId: { $in: c.members } } },
          {
            $group: {
              _id: "$topicId",
              avgMastery: { $avg: "$masteryScore" },
            },
          },
          { $sort: { avgMastery: 1 } },
          { $limit: 3 },
        ]),
        MistakeLog.aggregate([
          { $match: { userId: { $in: c.members } } },
          { $group: { _id: "$category", total: { $sum: "$count" } } },
          { $sort: { total: -1 } },
          { $limit: 3 },
        ]),
      ]);

      const topicDocs = await Topic.find({
        _id: { $in: weakTopicsAgg.map((w) => w._id) },
      })
        .select("title")
        .lean();
      const topicMap = new Map(topicDocs.map((t) => [String(t._id), t.title]));

      return {
        id: String(c._id),
        name: c.name,
        inviteCode: c.inviteCode,
        memberCount: c.members.length,
        assignments: assignments
          .filter((a) => String(a.classroomId) === String(c._id))
          .map((a) => ({
            id: String(a._id),
            title: a.title,
            dueDate: a.dueDate,
            exerciseCount: a.exerciseIds.length,
          })),
        weaknessReport: {
          weakTopics: weakTopicsAgg.map((w) => ({
            topic: topicMap.get(String(w._id)) ?? "Topic",
            avgMastery: Math.round(w.avgMastery),
          })),
          topMistakes: mistakeAgg.map((m) => ({
            category: m._id,
            count: m.total,
          })),
        },
      };
    })
  );

  const exTitleMap = new Map(exercises.map((e) => [String(e._id), e.title]));

  return NextResponse.json({
    taught: taughtWithReports,
    joined: joined.map((c) => ({
      id: String(c._id),
      name: c.name,
      inviteCode: c.inviteCode,
      memberCount: c.members.length,
      assignments: assignments
        .filter((a) => String(a.classroomId) === String(c._id))
        .map((a) => ({
          id: String(a._id),
          title: a.title,
          dueDate: a.dueDate,
          exercises: a.exerciseIds.map((id) => ({
            id: String(id),
            title: exTitleMap.get(String(id)) ?? "Exercise",
          })),
        })),
    })),
    availableExercises: exercises.map((e) => ({
      id: String(e._id),
      title: e.title,
    })),
  });
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    const parsed = actionSchema.parse(body);

    await connectDB();

    if (parsed.action === "create") {
      const user = await User.findById(session.user.id).lean();
      if (!user || !hasPlanAccess(user.plan, ["INSTITUTION"])) {
        return apiError(
          "FORBIDDEN",
          "Creating classrooms requires the Institution plan. Switch plans on /pricing.",
          403
        );
      }

      const inviteCode = crypto.randomBytes(3).toString("hex").toUpperCase();
      const created = await Classroom.create({
        teacherId: session.user.id,
        name: parsed.name,
        inviteCode,
        members: [],
      });
      return NextResponse.json(
        {
          classroom: {
            id: String(created._id),
            name: created.name,
            inviteCode: created.inviteCode,
          },
        },
        { status: 201 }
      );
    }

    const classroom = await Classroom.findOneAndUpdate(
      { inviteCode: parsed.inviteCode.toUpperCase() },
      { $addToSet: { members: session.user.id } },
      { new: true }
    ).lean();

    if (!classroom) {
      return apiError("NOT_FOUND", "Invalid classroom invite code", 404);
    }

    return NextResponse.json({
      joined: true,
      classroom: { id: String(classroom._id), name: classroom.name },
    });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Classroom request failed", 500);
  }
}
