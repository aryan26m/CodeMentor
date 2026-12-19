import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { User } from "@/models/User";
import { Submission } from "@/models/Submission";
import { Exercise } from "@/models/Exercise";
import { AIInteraction } from "@/models/AIInteraction";
import { TopicMastery } from "@/models/TopicMastery";

export async function GET(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  await connectDB();

  const now = Date.now();
  const d7 = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const d30 = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    active7d,
    active30d,
    submissionsPerDay,
    exercisePassRates,
    mistakeCategories,
    aiRatings,
    avgHintsAgg,
  ] = await Promise.all([
    User.countDocuments({ role: "LEARNER" }),
    User.countDocuments({ role: "LEARNER", lastActiveAt: { $gte: d7 } }),
    User.countDocuments({ role: "LEARNER", lastActiveAt: { $gte: d30 } }),
    Submission.aggregate([
      { $match: { mode: "SUBMIT", createdAt: { $gte: d30 } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          total: { $sum: 1 },
          passed: {
            $sum: { $cond: [{ $eq: ["$verdict", "PASSED"] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Submission.aggregate([
      { $match: { mode: "SUBMIT" } },
      {
        $group: {
          _id: "$exerciseId",
          total: { $sum: 1 },
          passed: {
            $sum: { $cond: [{ $eq: ["$verdict", "PASSED"] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          total: 1,
          passed: 1,
          passRate: {
            $round: [
              { $multiply: [{ $divide: ["$passed", "$total"] }, 100] },
              1,
            ],
          },
        },
      },
      { $sort: { passRate: 1, total: -1 } },
      { $limit: 15 },
    ]),
    AIInteraction.aggregate([
      {
        $group: {
          _id: "$mistakeCategory",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    AIInteraction.aggregate([
      { $match: { rating: { $in: ["UP", "DOWN"] } } },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
    ]),
    TopicMastery.aggregate([
      {
        $group: {
          _id: null,
          avgHints: { $avg: "$hintsUsed" },
        },
      },
    ]),
  ]);

  const exIds = exercisePassRates.map((e) => e._id);
  const exDocs = await Exercise.find({ _id: { $in: exIds } })
    .select("title difficulty")
    .lean();
  const exMap = new Map(exDocs.map((e) => [String(e._id), e]));

  const exercises = exercisePassRates.map((e) => {
    const doc = exMap.get(String(e._id));
    return {
      exerciseId: String(e._id),
      title: doc?.title ?? "Exercise",
      difficulty: doc?.difficulty ?? "BEGINNER",
      totalSubmissions: e.total,
      passRate: e.passRate,
    };
  });

  const upCount = aiRatings.find((r) => r._id === "UP")?.count ?? 0;
  const downCount = aiRatings.find((r) => r._id === "DOWN")?.count ?? 0;
  const totalRated = upCount + downCount;
  const thumbsUpRatio =
    totalRated > 0 ? Math.round((upCount / totalRated) * 100) : null;

  const { searchParams } = new URL(req.url);
  if (searchParams.get("format") === "csv") {
    const header = "Exercise Title,Difficulty,Total Submissions,Pass Rate (%)";
    const rows = exercises.map(
      (ex) =>
        `"${ex.title.replace(/"/g, '""')}",${ex.difficulty},${ex.totalSubmissions},${ex.passRate}`
    );
    return new Response([header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="admin-analytics.csv"',
      },
    });
  }

  return NextResponse.json({
    users: { totalLearners: totalUsers, active7d, active30d },
    submissionsPerDay: submissionsPerDay.map((d) => ({
      date: d._id,
      total: d.total,
      passed: d.passed,
    })),
    exercises,
    hardestExercises: exercises.slice(0, 5),
    mistakeCategories: mistakeCategories.map((m) => ({
      category: m._id,
      count: m.count,
    })),
    ai: {
      thumbsUpRatio,
      upCount,
      downCount,
      avgHintsPerTopic: Number((avgHintsAgg[0]?.avgHints ?? 0).toFixed(2)),
    },
  });
}
