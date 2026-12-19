import mongoose from "mongoose";
import { connectDB } from "../lib/db";
import { User } from "../models/User";
import { Submission } from "../models/Submission";
import { AIInteraction } from "../models/AIInteraction";
import { ExerciseSession } from "../models/ExerciseSession";
import { TopicMastery } from "../models/TopicMastery";

async function exportPilotMetrics() {
  await connectDB();

  const learners = await User.find({ role: "LEARNER" }).select("_id").lean();
  const [submissions, aiCalls, sessions, masteries] = await Promise.all([
    Submission.find({ mode: "SUBMIT" })
      .select("userId exerciseId verdict createdAt")
      .sort({ createdAt: 1 })
      .lean(),
    AIInteraction.find().select("userId exerciseId rating leakFlagged").lean(),
    ExerciseSession.find().select("userId exerciseId activeSeconds").lean(),
    TopicMastery.find().select("userId hintsUsed masteryScore").lean(),
  ]);

  const tutorUsedSet = new Set(
    aiCalls
      .filter((a) => a.exerciseId)
      .map((a) => `${String(a.userId)}:${String(a.exerciseId)}`)
  );

  let withTutorTime = 0;
  let withTutorCount = 0;
  let withoutTutorTime = 0;
  let withoutTutorCount = 0;

  for (const s of sessions) {
    const key = `${String(s.userId)}:${String(s.exerciseId)}`;
    if (tutorUsedSet.has(key)) {
      withTutorTime += s.activeSeconds;
      withTutorCount += 1;
    } else {
      withoutTutorTime += s.activeSeconds;
      withoutTutorCount += 1;
    }
  }

  const up = aiCalls.filter((a) => a.rating === "UP").length;
  const down = aiCalls.filter((a) => a.rating === "DOWN").length;
  const totalHints = masteries.reduce((sum, m) => sum + m.hintsUsed, 0);

  const report = {
    anonymizedLearnerCount: learners.length,
    totalGradedSubmissions: submissions.length,
    avgActiveSecondsWithTutor:
      withTutorCount > 0 ? Math.round(withTutorTime / withTutorCount) : 0,
    avgActiveSecondsWithoutTutor:
      withoutTutorCount > 0
        ? Math.round(withoutTutorTime / withoutTutorCount)
        : 0,
    avgHintsPerTopicRecord:
      masteries.length > 0
        ? Number((totalHints / masteries.length).toFixed(2))
        : 0,
    aiSatisfactionPct:
      up + down > 0 ? Number(((up / (up + down)) * 100).toFixed(1)) : null,
    aiLeakFlagRatePct:
      aiCalls.length > 0
        ? Number(
            (
              (aiCalls.filter((a) => a.leakFlagged).length / aiCalls.length) *
              100
            ).toFixed(2)
          )
        : 0,
  };

  console.log("=== Anonymized Pilot Metrics ===");
  console.log(JSON.stringify(report, null, 2));
  await mongoose.disconnect();
}

exportPilotMetrics().catch((err) => {
  console.error("Export failed:", err);
  process.exit(1);
});
