import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { User } from "@/models/User";
import { Enrollment } from "@/models/Enrollment";
import { Submission } from "@/models/Submission";
import { ExerciseSession } from "@/models/ExerciseSession";
import { TopicMastery } from "@/models/TopicMastery";
import { Topic } from "@/models/Topic";
import { Exercise } from "@/models/Exercise";
import { UserBadge } from "@/models/UserBadge";
import { Badge } from "@/models/Badge";
import { AIInteraction } from "@/models/AIInteraction";
import { predictStruggleRisk } from "@/ml/struggle-predictor";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  }

  await connectDB();
  const userId = session.user.id;

  const [
    user,
    enrollmentsCount,
    submissions,
    sessions,
    masteries,
    userBadges,
    aiInteractionsCount,
  ] = await Promise.all([
    User.findById(userId).lean(),
    Enrollment.countDocuments({ userId }),
    Submission.find({ userId, mode: "SUBMIT" })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean(),
    ExerciseSession.find({ userId }).lean(),
    TopicMastery.find({ userId }).lean(),
    UserBadge.find({ userId }).lean(),
    AIInteraction.countDocuments({ userId }),
  ]);

  const totalAttempts = submissions.length;
  const passedSubmissions = submissions.filter((s) => s.verdict === "PASSED");
  const solvedExerciseIds = Array.from(
    new Set(passedSubmissions.map((s) => String(s.exerciseId)))
  );
  const overallAccuracy =
    totalAttempts > 0
      ? Math.round(
          submissions.reduce((sum, s) => sum + (s.score ?? 0), 0) / totalAttempts
        )
      : 0;

  const totalActiveSeconds = sessions.reduce(
    (sum, s) => sum + s.activeSeconds,
    0
  );

  // Difficulty donut for solved exercises
  const solvedDocs = await Exercise.find({
    _id: { $in: solvedExerciseIds },
  })
    .select("title difficulty")
    .lean();
  const difficultyCounts = { BEGINNER: 0, INTERMEDIATE: 0, ADVANCED: 0 };
  for (const ex of solvedDocs) {
    difficultyCounts[ex.difficulty] += 1;
  }

  // Topic mastery + accuracy bar/radar
  const topicIds = masteries.map((m) => m.topicId);
  const topics = await Topic.find({ _id: { $in: topicIds } })
    .select("title")
    .lean();
  const topicTitleMap = new Map(topics.map((t) => [String(t._id), t.title]));

  const topicStats = masteries.map((m) => ({
    topicId: String(m.topicId),
    topic: topicTitleMap.get(String(m.topicId)) ?? "Topic",
    mastery: m.masteryScore,
    accuracy: Math.round(m.accuracy * 100),
    attempts: m.attempts,
  }));

  const weakTopics = topicStats
    .filter((t) => t.mastery < 60)
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 4);

  // Activity heatmap (last 35 days)
  const dayCounts = new Map<string, number>();
  for (const s of submissions) {
    const key = new Date(s.createdAt).toISOString().slice(0, 10);
    dayCounts.set(key, (dayCounts.get(key) ?? 0) + 1);
  }
  const activityDays: { date: string; count: number }[] = [];
  for (let i = 34; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    activityDays.push({ date: key, count: dayCounts.get(key) ?? 0 });
  }

  // Recent submissions with exercise titles
  const recentExIds = Array.from(
    new Set(submissions.slice(0, 8).map((s) => String(s.exerciseId)))
  );
  const recentExDocs = await Exercise.find({ _id: { $in: recentExIds } })
    .select("title")
    .lean();
  const recentExMap = new Map(recentExDocs.map((e) => [String(e._id), e.title]));

  const recentSubmissions = submissions.slice(0, 8).map((s) => ({
    id: String(s._id),
    exerciseId: String(s.exerciseId),
    exerciseTitle: recentExMap.get(String(s.exerciseId)) ?? "Exercise",
    language: s.language,
    verdict: s.verdict,
    score: s.score,
    createdAt: s.createdAt,
  }));

  // Earned badges
  const badgeIds = userBadges.map((ub) => ub.badgeId);
  const badgeDocs = await Badge.find({ _id: { $in: badgeIds } }).lean();
  const badgeMap = new Map(badgeDocs.map((b) => [String(b._id), b]));
  const badges = userBadges
    .map((ub) => {
      const b = badgeMap.get(String(ub.badgeId));
      return b
        ? {
            code: b.code,
            name: b.name,
            description: b.description,
            icon: b.icon,
            awardedAt: ub.awardedAt,
          }
        : null;
    })
    .filter(Boolean);

  const mlStrugglePrediction = predictStruggleRisk({
    passRate: totalAttempts > 0 ? passedSubmissions.length / totalAttempts : 0.75,
    failedAttempts: Math.max(0, totalAttempts - passedSubmissions.length),
    masteryScore:
      masteries.length > 0
        ? masteries.reduce((sum, m) => sum + m.masteryScore, 0) / masteries.length
        : 60,
    hintsUsed: aiInteractionsCount,
    daysSinceLastActive: user?.lastActiveAt
      ? Math.max(
          0,
          Math.floor(
            (Date.now() - new Date(user.lastActiveAt).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 0,
  });

  return NextResponse.json({
    onboarding: {
      onboardingCompleted: Boolean(user?.onboardingCompleted),
      learnerRole: user?.learnerRole ?? null,
      primaryGoal: user?.primaryGoal ?? null,
      skillLevel: user?.skillLevel ?? "BEGINNER",
      preferredLanguage: user?.preferredLanguage ?? "python",
      dailyGoalMinutes: user?.dailyGoalMinutes ?? 45,
    },
    summary: {
      coursesEnrolled: enrollmentsCount,
      exercisesSolved: solvedExerciseIds.length,
      overallAccuracy,
      totalActiveMinutes: Math.round(totalActiveSeconds / 60),
      currentStreak: user?.currentStreak ?? 0,
      longestStreak: user?.longestStreak ?? 0,
    },
    mlStrugglePrediction,
    topicStats,
    weakTopics,
    difficultyBreakdown: [
      { name: "Beginner", value: difficultyCounts.BEGINNER },
      { name: "Intermediate", value: difficultyCounts.INTERMEDIATE },
      { name: "Advanced", value: difficultyCounts.ADVANCED },
    ],
    activityDays,
    recentSubmissions,
    badges,
  });
}
