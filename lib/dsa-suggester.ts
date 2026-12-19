import fs from "node:fs";
import path from "node:path";
import {
  predictSuggestionAction,
  type SuggestionPrediction,
} from "@/new-ml/suggestion-tree/predict-suggestion";
import {
  STAGE_MAP,
  encodePatternToCode,
  type DsaTrackType,
  type ErrorType,
  type LearningStage,
  type PracticeLanguage,
  type PracticeMode,
  type SkillLevel,
  type SuggestionAction,
  type SuggestionFeatures,
} from "@/new-ml/suggestion-tree/types";
import {
  computeTimeRatio,
  getTargetedHintForError,
  type DifficultyLevel,
} from "@/lib/error-classifier";

export interface CatalogQuestion {
  slug: string;
  title: string;
  leetcodeId?: number;
  url?: string;
  track: DsaTrackType;
  supportedLanguages: PracticeLanguage[];
  difficulty: DifficultyLevel;
  learningStage?: LearningStage;
  orderRank?: number;
  isStarter?: boolean;
  topic: string;
  pattern: string;
  patterns?: string[];
  acceptanceRate?: number;
  companyFrequency?: number;
  sheetTags: string[];
  sheetOrder?: Record<string, number>;
  companyTags: string[];
  errorFocusTags: string[];
  conceptNoteSlug?: string;
  noteLinksByLanguage?: {
    python?: string;
    cpp?: string;
    js?: string;
  };
  referenceSolutions?: {
    python?: string;
    cpp?: string;
    js?: string;
  };
  source?: string;
}

export interface CatalogNote {
  slug: string;
  title: string;
  topic: string;
  pattern?: string;
  language: "ALL" | PracticeLanguage;
  summary: string;
  markdown: string;
  externalUrl?: string;
}

export interface DetourPackItem {
  kind: "QUESTION" | "NOTE" | "HINT" | "COURSE";
  refSlug: string;
  title: string;
  url?: string;
  reason: string;
}

export interface SuggestionEngineResult {
  prediction: SuggestionPrediction;
  headline: string;
  explanation: string;
  expectedMinutes: number;
  timeRatio: number;
  masteryGateStatus: "MASTERED" | "NEEDS_REVISION" | "IN_PROGRESS";
  recommendedQuestion: CatalogQuestion | null;
  alternativeQuestions: CatalogQuestion[];
  recommendedNote: CatalogNote | null;
  languageNote: CatalogNote | null;
  targetedHint: string;
  remedialDetourPack: DetourPackItem[];
}

let cachedQuestions: CatalogQuestion[] | null = null;
let cachedNotes: CatalogNote[] | null = null;

export function loadLocalCatalog(): {
  questions: CatalogQuestion[];
  notes: CatalogNote[];
} {
  const root = process.cwd();
  if (!cachedQuestions) {
    const qPath = path.join(root, "new-ml", "data", "dsa-catalog.json");
    cachedQuestions = fs.existsSync(qPath)
      ? (JSON.parse(fs.readFileSync(qPath, "utf8")) as CatalogQuestion[])
      : [];
  }
  if (!cachedNotes) {
    const nPath = path.join(root, "new-ml", "data", "dsa-notes.json");
    cachedNotes = fs.existsSync(nPath)
      ? (JSON.parse(fs.readFileSync(nPath, "utf8")) as CatalogNote[])
      : [];
  }
  return { questions: cachedQuestions, notes: cachedNotes };
}

export interface BuildSuggestionInput {
  skillLevel: SkillLevel;
  mode: PracticeMode;
  track: DsaTrackType;
  language: PracticeLanguage;
  topic: string;
  pattern?: string;
  learningStage?: LearningStage;
  sheetTag?: string;
  currentQuestionSlug?: string;
  currentDifficulty?: DifficultyLevel;
  actualTimeMinutes?: number;
  isFirstTimeTopic?: boolean;
  topicMasteryScore: number;
  recentPassRate: number;
  sheetProgressRatio: number;
  gaveUpOrSkipped: boolean;
  consecutiveFailures: number;
  repeatedErrorType: ErrorType;
  errorRepeatCount: number;
  hintsUsedOnCurrent: number;
  daysSinceLastSolved: number;
  solvedWithHeavyHints: boolean;
  passedFirstTry?: boolean;
  solvedSlugs?: string[];
  courseLink?: { title: string; slug: string; url: string } | null;
  questionsOverride?: CatalogQuestion[];
  notesOverride?: CatalogNote[];
}

const ACTION_HEADLINES: Record<SuggestionAction, string> = {
  READ_CONCEPT_NOTES: "Read Concept Notes Before Coding",
  SOLVE_EASIER_FOUNDATION: "Remedial Detour: Strengthen Foundation First",
  SOLVE_SIMILAR_PATTERN: "Reinforce With a Similar-Pattern Problem",
  PRACTICE_OPTIMIZATION_VARIANT: "Practice Time/Space Optimization",
  SPACED_REVISION_RECALL: "Spaced Revision: Active Recall",
  STEP_UP_CHALLENGE: "Level Up to the Next Challenge",
};

function difficultyRank(d: DifficultyLevel): number {
  return d === "EASY" ? 0 : d === "MEDIUM" ? 1 : 2;
}

export function buildSuggestion(input: BuildSuggestionInput): SuggestionEngineResult {
  const local = loadLocalCatalog();
  const questions = input.questionsOverride ?? local.questions;
  const notes = input.notesOverride ?? local.notes;
  const solvedSet = new Set(input.solvedSlugs ?? []);
  const currentDiff: DifficultyLevel = input.currentDifficulty ?? "MEDIUM";

  const { expectedMinutes, timeRatio } = computeTimeRatio(
    input.actualTimeMinutes ?? getFallbackActual(input.skillLevel, currentDiff),
    input.skillLevel,
    currentDiff,
    Boolean(input.isFirstTimeTopic)
  );

  const features: SuggestionFeatures = {
    skillLevel: input.skillLevel,
    mode: input.mode,
    track: input.track,
    language: input.language,
    topicMasteryScore: input.topicMasteryScore,
    recentPassRate: input.recentPassRate,
    sheetProgressRatio: input.sheetProgressRatio,
    timeRatio,
    gaveUpOrSkipped: input.gaveUpOrSkipped ? 1 : 0,
    consecutiveFailures: input.consecutiveFailures,
    repeatedErrorType: input.repeatedErrorType,
    errorRepeatCount: input.errorRepeatCount,
    hintsUsedOnCurrent: input.hintsUsedOnCurrent,
    daysSinceLastSolved: input.daysSinceLastSolved,
    solvedWithHeavyHints: input.solvedWithHeavyHints ? 1 : 0,
    patternCode: encodePatternToCode(input.pattern),
    stageIndex: STAGE_MAP[input.learningStage ?? (input.skillLevel === "BEGINNER" ? "BEGINNER" : input.skillLevel === "ADVANCED" ? "ADVANCED" : "INTERMEDIATE")],
    patternMasteryScore: input.topicMasteryScore,
  };

  const prediction = predictSuggestionAction(features);
  const langKey =
    input.language === "PYTHON" ? "python" : input.language === "CPP" ? "cpp" : "js";

  const topicNorm = input.topic.toLowerCase();
  const topicNotes = notes.filter((n) => n.topic.toLowerCase() === topicNorm);
  const recommendedNote =
    topicNotes.find((n) => n.language === "ALL") ?? topicNotes[0] ?? notes[0] ?? null;
  const languageNote =
    topicNotes.find((n) => n.language === input.language) ?? recommendedNote;

  const targetedHint = getTargetedHintForError(input.repeatedErrorType, input.topic);

  // Filter candidate questions matching track/language/topic
  let pool = questions.filter((q) => q.track === input.track);
  if (pool.length === 0) pool = questions;

  const topicPool = pool.filter((q) => q.topic.toLowerCase() === topicNorm);
  if (topicPool.length > 0) pool = topicPool;

  // Avoid recommending the exact same current question
  if (input.currentQuestionSlug) {
    const filtered = pool.filter((q) => q.slug !== input.currentQuestionSlug);
    if (filtered.length > 0) pool = filtered;
  }

  // Pick candidate ordering based on Decision Tree action
  let ranked: CatalogQuestion[] = [];
  if (prediction.action === "SPACED_REVISION_RECALL") {
    const solvedInTopic = pool.filter((q) => solvedSet.has(q.slug));
    ranked = solvedInTopic.length > 0 ? solvedInTopic : pool;
  } else {
    const unsolved = pool.filter((q) => !solvedSet.has(q.slug));
    const activePool = unsolved.length > 0 ? unsolved : pool;

    ranked = [...activePool].sort((a, b) => {
      const sheetBoostA = input.sheetTag && a.sheetTags.includes(input.sheetTag) ? 1 : 0;
      const sheetBoostB = input.sheetTag && b.sheetTags.includes(input.sheetTag) ? 1 : 0;
      const rankA = a.orderRank ?? 9999;
      const rankB = b.orderRank ?? 9999;
      const samePatA = input.pattern && (a.pattern === input.pattern || a.patterns?.includes(input.pattern)) ? 1 : 0;
      const samePatB = input.pattern && (b.pattern === input.pattern || b.patterns?.includes(input.pattern)) ? 1 : 0;

      if (prediction.action === "SOLVE_EASIER_FOUNDATION") {
        const begA = a.learningStage === "BEGINNER" ? 1 : 0;
        const begB = b.learningStage === "BEGINNER" ? 1 : 0;
        return begB - begA || difficultyRank(a.difficulty) - difficultyRank(b.difficulty) || rankA - rankB;
      }
      if (prediction.action === "STEP_UP_CHALLENGE") {
        return (
          sheetBoostB - sheetBoostA ||
          difficultyRank(b.difficulty) - difficultyRank(a.difficulty) ||
          rankA - rankB
        );
      }
      if (prediction.action === "PRACTICE_OPTIMIZATION_VARIANT") {
        const optA = a.errorFocusTags.includes("TLE_COMPLEXITY") ? 1 : 0;
        const optB = b.errorFocusTags.includes("TLE_COMPLEXITY") ? 1 : 0;
        return optB - optA || samePatB - samePatA || rankA - rankB;
      }
      // SOLVE_SIMILAR_PATTERN / READ_CONCEPT_NOTES -> prefer same pattern, then Beginner-to-Pro orderRank
      return samePatB - samePatA || rankA - rankB || sheetBoostB - sheetBoostA;
    });
  }

  const recommendedQuestion = ranked[0] ?? null;
  const alternativeQuestions = ranked.slice(1, 4);

  // Build explanation message
  let explanation = `Decision Tree recommends ${prediction.action.replaceAll("_", " ").toLowerCase()} for ${input.topic} (${input.language}).`;
  if (timeRatio >= 3.0 && prediction.action === "SOLVE_SIMILAR_PATTERN") {
    explanation = `You took ${timeRatio.toFixed(1)}x the expected time (${expectedMinutes}m for ${input.skillLevel} ${currentDiff}). Solve a same-type reinforcement problem to build speed before moving on.`;
  } else if (prediction.action === "SOLVE_EASIER_FOUNDATION") {
    explanation = `We added a Remedial Detour Pack right above your stuck problem so you can strengthen ${input.topic} fundamentals and come back stronger.`;
  } else if (prediction.action === "READ_CONCEPT_NOTES") {
    explanation = `Review the ${input.language} concept guide for ${input.topic} to fix the root concept before your next attempt.`;
  }

  // Mastery Gate check
  let masteryGateStatus: "MASTERED" | "NEEDS_REVISION" | "IN_PROGRESS" = "IN_PROGRESS";
  if (input.passedFirstTry && timeRatio <= 1.5 && input.hintsUsedOnCurrent === 0) {
    masteryGateStatus = "MASTERED";
  } else if (input.passedFirstTry || input.consecutiveFailures === 0 && input.recentPassRate >= 0.7) {
    masteryGateStatus = "NEEDS_REVISION";
  }

  // Build Remedial Detour Pack when stuck / struggling / slow
  const remedialDetourPack: DetourPackItem[] = [];
  if (
    prediction.action === "SOLVE_EASIER_FOUNDATION" ||
    prediction.action === "READ_CONCEPT_NOTES" ||
    input.gaveUpOrSkipped
  ) {
    const easierQs = questions
      .filter(
        (q) =>
          q.topic.toLowerCase() === topicNorm &&
          q.difficulty === "EASY" &&
          q.slug !== input.currentQuestionSlug
      )
      .slice(0, 2);

    for (const eq of easierQs) {
      remedialDetourPack.push({
        kind: "QUESTION",
        refSlug: eq.slug,
        title: eq.title,
        url: eq.url,
        reason: `Easy ${input.topic} foundation (${eq.pattern}) to rebuild confidence.`,
      });
    }
    if (languageNote) {
      remedialDetourPack.push({
        kind: "NOTE",
        refSlug: languageNote.slug,
        title: languageNote.title,
        url: recommendedQuestion?.noteLinksByLanguage?.[langKey]
          ? `#note-${recommendedQuestion.noteLinksByLanguage[langKey]}`
          : undefined,
        reason: `${input.language}-specific concept & pitfall guide for ${input.topic}.`,
      });
    }
    remedialDetourPack.push({
      kind: "HINT",
      refSlug: `hint-${input.repeatedErrorType.toLowerCase()}`,
      title: `Hint: Fix ${input.repeatedErrorType.replaceAll("_", " ")}`,
      reason: targetedHint,
    });
    if (input.courseLink) {
      remedialDetourPack.push({
        kind: "COURSE",
        refSlug: input.courseLink.slug,
        title: input.courseLink.title,
        url: input.courseLink.url,
        reason: `Existing CodeMentor course recommended to strengthen ${input.topic}.`,
      });
    }
  }

  return {
    prediction,
    headline: ACTION_HEADLINES[prediction.action],
    explanation,
    expectedMinutes,
    timeRatio,
    masteryGateStatus,
    recommendedQuestion,
    alternativeQuestions,
    recommendedNote,
    languageNote,
    targetedHint,
    remedialDetourPack,
  };
}

function getFallbackActual(skillLevel: SkillLevel, difficulty: DifficultyLevel): number {
  const { expectedMinutes } = computeTimeRatio(1, skillLevel, difficulty, false);
  return expectedMinutes;
}
