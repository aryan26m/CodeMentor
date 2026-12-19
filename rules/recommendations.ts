export type RuleRecommendationType =
  | "REVISION_LESSON"
  | "EASIER_EXERCISE"
  | "PREREQUISITE_LESSON"
  | "TARGETED_MINI_LESSON"
  | "NEXT_TOPIC"
  | "HARDER_EXERCISE"
  | "STREAK_WARMUP"
  | "PLACEMENT_QUIZ";

export interface RecommendationCandidate {
  type: RuleRecommendationType;
  targetRef: string;
  targetModel: "Course" | "Topic" | "Lesson" | "Exercise";
  title: string;
  href: string;
  reasonText: string;
  priority: number;
}

export interface LearnerSignals {
  isNewLearner: boolean;
  daysSinceLastActive: number;
  topicMasteries: {
    topicId: string;
    topicTitle: string;
    courseSlug: string;
    masteryScore: number;
    revisionLessonId?: string;
    revisionLessonTitle?: string;
    easierExerciseId?: string;
    easierExerciseTitle?: string;
    nextTopicId?: string;
    nextTopicTitle?: string;
    harderExerciseId?: string;
    harderExerciseTitle?: string;
  }[];
  strugglingExercises: {
    exerciseId: string;
    exerciseTitle: string;
    failedAttempts: number;
    courseSlug: string;
    topicId: string;
    prereqLessonId?: string;
    prereqLessonTitle?: string;
    easierExerciseId?: string;
    easierExerciseTitle?: string;
  }[];
  repeatedMistakes: {
    topicId: string;
    topicTitle: string;
    courseSlug: string;
    category: string;
    count: number;
    lessonId?: string;
    lessonTitle?: string;
  }[];
  warmupExercise?: {
    id: string;
    title: string;
  };
}

/**
 * Pure, transparent rule-based recommendation engine.
 * Every recommendation includes a clear "Why?" explanation for the learner.
 */
export function evaluateRecommendationRules(
  signals: LearnerSignals
): RecommendationCandidate[] {
  const recs: RecommendationCandidate[] = [];

  // Rule 1: New learner -> 5-question placement quiz
  if (signals.isNewLearner) {
    recs.push({
      type: "PLACEMENT_QUIZ",
      targetRef: "placement-quiz",
      targetModel: "Course",
      title: "Take the 5-Question Placement Quiz",
      href: "/recommendations#placement-quiz",
      reasonText:
        "You are just getting started — a quick 5-question check will recommend the best starting course.",
      priority: 100,
    });
  }

  // Rule 2: Inactive 3+ days -> streak reminder + warm-up exercise
  if (!signals.isNewLearner && signals.daysSinceLastActive >= 3 && signals.warmupExercise) {
    recs.push({
      type: "STREAK_WARMUP",
      targetRef: signals.warmupExercise.id,
      targetModel: "Exercise",
      title: `Warm-up: ${signals.warmupExercise.title}`,
      href: `/practice/${signals.warmupExercise.id}`,
      reasonText: `You have been away for ${signals.daysSinceLastActive} days. A quick warm-up will rebuild your streak.`,
      priority: 95,
    });
  }

  // Rule 3: 3+ failed attempts on one exercise -> prerequisite lesson + easier exercise
  for (const s of signals.strugglingExercises) {
    if (s.failedAttempts >= 3) {
      if (s.prereqLessonId) {
        recs.push({
          type: "PREREQUISITE_LESSON",
          targetRef: s.prereqLessonId,
          targetModel: "Lesson",
          title: `Review: ${s.prereqLessonTitle ?? "Concept Lesson"}`,
          href: `/learn/${s.courseSlug}/${s.topicId}/${s.prereqLessonId}`,
          reasonText: `You had ${s.failedAttempts} failed attempts on "${s.exerciseTitle}". Reviewing the core lesson first will help.`,
          priority: 90,
        });
      }
      if (s.easierExerciseId) {
        recs.push({
          type: "EASIER_EXERCISE",
          targetRef: s.easierExerciseId,
          targetModel: "Exercise",
          title: `Step Back: ${s.easierExerciseTitle ?? "Easier Practice"}`,
          href: `/practice/${s.easierExerciseId}`,
          reasonText: `After ${s.failedAttempts} attempts on "${s.exerciseTitle}", try this foundational exercise first.`,
          priority: 88,
        });
      }
    }
  }

  // Rule 4: Same mistake category >= 3 times -> targeted mini-lesson
  for (const m of signals.repeatedMistakes) {
    if (m.count >= 3 && m.lessonId) {
      recs.push({
        type: "TARGETED_MINI_LESSON",
        targetRef: m.lessonId,
        targetModel: "Lesson",
        title: `Focus on ${m.category.replace(/_/g, " ")}: ${m.lessonTitle ?? m.topicTitle}`,
        href: `/learn/${m.courseSlug}/${m.topicId}/${m.lessonId}`,
        reasonText: `You encountered ${m.category} mistakes ${m.count} times in ${m.topicTitle}.`,
        priority: 85,
      });
    }
  }

  // Rule 5 & 6: Topic mastery < 40 (revision + easier) or >= 80 (next topic + harder)
  for (const tm of signals.topicMasteries) {
    if (tm.masteryScore < 40) {
      if (tm.revisionLessonId) {
        recs.push({
          type: "REVISION_LESSON",
          targetRef: tm.revisionLessonId,
          targetModel: "Lesson",
          title: `Revise ${tm.topicTitle}`,
          href: `/learn/${tm.courseSlug}/${tm.topicId}/${tm.revisionLessonId}`,
          reasonText: `Your mastery in ${tm.topicTitle} is ${tm.masteryScore}/100 (below 40). Revisiting the lesson is recommended.`,
          priority: 80,
        });
      }
      if (tm.easierExerciseId) {
        recs.push({
          type: "EASIER_EXERCISE",
          targetRef: tm.easierExerciseId,
          targetModel: "Exercise",
          title: `Practice: ${tm.easierExerciseTitle ?? tm.topicTitle}`,
          href: `/practice/${tm.easierExerciseId}`,
          reasonText: `Build confidence in ${tm.topicTitle} (mastery ${tm.masteryScore}/100) with a beginner-friendly problem.`,
          priority: 78,
        });
      }
    } else if (tm.masteryScore >= 80) {
      if (tm.harderExerciseId) {
        recs.push({
          type: "HARDER_EXERCISE",
          targetRef: tm.harderExerciseId,
          targetModel: "Exercise",
          title: `Challenge: ${tm.harderExerciseTitle}`,
          href: `/practice/${tm.harderExerciseId}`,
          reasonText: `Great job! Your mastery in ${tm.topicTitle} is ${tm.masteryScore}/100 — ready for a harder challenge.`,
          priority: 70,
        });
      } else if (tm.nextTopicId) {
        recs.push({
          type: "NEXT_TOPIC",
          targetRef: tm.nextTopicId,
          targetModel: "Topic",
          title: `Advance to ${tm.nextTopicTitle ?? "Next Topic"}`,
          href: `/courses/${tm.courseSlug}`,
          reasonText: `You mastered ${tm.topicTitle} (${tm.masteryScore}/100). Unlock the next topic in the syllabus.`,
          priority: 68,
        });
      }
    }
  }

  // Deduplicate by targetRef + type and sort by priority descending
  const seen = new Set<string>();
  return recs
    .sort((a, b) => b.priority - a.priority)
    .filter((r) => {
      const key = `${r.type}:${r.targetRef}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 8);
}
