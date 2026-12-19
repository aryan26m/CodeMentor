import { User } from "@/models/User";
import { TopicMastery } from "@/models/TopicMastery";
import { Submission } from "@/models/Submission";
import { Exercise } from "@/models/Exercise";
import { ExerciseSession } from "@/models/ExerciseSession";
import { Badge } from "@/models/Badge";
import { UserBadge } from "@/models/UserBadge";
import { Notification } from "@/models/Notification";
import { computeMasteryScore, computeTimeEfficiency } from "@/rules/mastery";

async function awardBadgeIfNotEarned(userId: string, code: string) {
  const badge = await Badge.findOne({ code }).lean();
  if (!badge) return;

  const existing = await UserBadge.findOne({
    userId,
    badgeId: badge._id,
  }).lean();
  if (existing) return;

  await UserBadge.create({
    userId,
    badgeId: badge._id,
    awardedAt: new Date(),
  });
  await Notification.create({
    userId,
    text: `Badge unlocked: ${badge.name} — ${badge.description}`,
    link: "/dashboard",
  });
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

function isYesterday(prev: Date, now: Date): boolean {
  const y = new Date(now);
  y.setUTCDate(now.getUTCDate() - 1);
  return isSameCalendarDay(prev, y);
}

/**
 * Updates User streak, TopicMastery score, and Badges after a graded SUBMIT.
 */
export async function updateProgressAfterSubmission(params: {
  userId: string;
  exerciseId: string;
  topicId: string;
  verdict: string;
  score: number;
}) {
  const now = new Date();
  const user = await User.findById(params.userId);
  if (user) {
    const prev = user.lastActiveAt ? new Date(user.lastActiveAt) : null;
    if (!prev) {
      user.currentStreak = 1;
    } else if (isSameCalendarDay(prev, now)) {
      user.currentStreak = Math.max(1, user.currentStreak);
    } else if (isYesterday(prev, now)) {
      user.currentStreak += 1;
    } else {
      user.currentStreak = 1;
    }
    user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
    user.lastActiveAt = now;
    await user.save();

    if (user.currentStreak >= 7) {
      await awardBadgeIfNotEarned(params.userId, "STREAK_7");
    }
  }

  // Recompute topic mastery from submissions in this topic
  const topicExercises = await Exercise.find({ topicId: params.topicId })
    .select("_id")
    .lean();
  const topicExerciseIds = topicExercises.map((e) => e._id);

  const [subs, sessions, existingMastery] = await Promise.all([
    Submission.find({
      userId: params.userId,
      exerciseId: { $in: topicExerciseIds },
      mode: "SUBMIT",
    })
      .sort({ createdAt: 1 })
      .select("exerciseId verdict score")
      .lean(),
    ExerciseSession.find({
      userId: params.userId,
      exerciseId: { $in: topicExerciseIds },
    })
      .select("activeSeconds")
      .lean(),
    TopicMastery.findOne({
      userId: params.userId,
      topicId: params.topicId,
    }).lean(),
  ]);

  const attempts = subs.length;
  const accuracy =
    attempts > 0
      ? subs.reduce((sum, s) => sum + (s.score ?? 0) / 100, 0) / attempts
      : 0;

  // First-try rate across exercises attempted in this topic
  const firstAttemptByEx = new Map<string, boolean>();
  const solvedSet = new Set<string>();
  for (const s of subs) {
    const exKey = String(s.exerciseId);
    if (!firstAttemptByEx.has(exKey)) {
      firstAttemptByEx.set(exKey, s.verdict === "PASSED");
    }
    if (s.verdict === "PASSED") {
      solvedSet.add(exKey);
    }
  }
  const firstTryCount = Array.from(firstAttemptByEx.values()).filter(Boolean).length;
  const firstTryRate =
    firstAttemptByEx.size > 0 ? firstTryCount / firstAttemptByEx.size : 0;

  const avgActiveSec =
    sessions.length > 0
      ? sessions.reduce((sum, s) => sum + s.activeSeconds, 0) / sessions.length
      : 120;
  const avgTimeEfficiency = computeTimeEfficiency(avgActiveSec);
  const hintsUsed = existingMastery?.hintsUsed ?? 0;

  const masteryScore = computeMasteryScore({
    accuracy,
    firstTryRate,
    hintsUsed,
    attempts,
    timeEfficiency: avgTimeEfficiency,
  });

  await TopicMastery.findOneAndUpdate(
    { userId: params.userId, topicId: params.topicId },
    {
      $set: {
        masteryScore,
        accuracy,
        firstTryRate,
        attempts,
        solvedCount: solvedSet.size,
        avgTimeEfficiency,
      },
    },
    { upsert: true, new: true }
  );

  // Badge checks
  if (params.verdict === "PASSED") {
    await awardBadgeIfNotEarned(params.userId, "FIRST_SOLVE");
    const distinctSolved = await Submission.distinct("exerciseId", {
      userId: params.userId,
      mode: "SUBMIT",
      verdict: "PASSED",
    });
    if (distinctSolved.length >= 10) {
      await awardBadgeIfNotEarned(params.userId, "EXERCISES_10");
    }
  }
  if (masteryScore >= 80) {
    await awardBadgeIfNotEarned(params.userId, "TOPIC_MASTER");
  }
}
