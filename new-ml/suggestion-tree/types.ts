export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type PracticeMode = "PRACTICE" | "REVISION" | "INTERVIEW_PREP";
export type DsaTrackType = "DSA" | "LANGUAGE";
export type PracticeLanguage = "PYTHON" | "CPP" | "JAVASCRIPT";
export type ErrorType =
  | "NONE"
  | "SYNTAX"
  | "RUNTIME_ERROR"
  | "TLE_COMPLEXITY"
  | "LOGIC_EDGE_CASE"
  | "WRONG_APPROACH";

export type SuggestionAction =
  | "READ_CONCEPT_NOTES"
  | "SOLVE_EASIER_FOUNDATION"
  | "SOLVE_SIMILAR_PATTERN"
  | "PRACTICE_OPTIMIZATION_VARIANT"
  | "SPACED_REVISION_RECALL"
  | "STEP_UP_CHALLENGE";

export interface SuggestionFeatures {
  skillLevel: SkillLevel;
  mode: PracticeMode;
  track: DsaTrackType;
  language: PracticeLanguage;
  topicMasteryScore: number; // 0 to 100
  recentPassRate: number; // 0.0 to 1.0
  sheetProgressRatio: number; // 0.0 to 1.0
  timeRatio: number; // actualTime / expectedMinutes(skillLevel, difficulty)
  gaveUpOrSkipped: 0 | 1;
  consecutiveFailures: number;
  repeatedErrorType: ErrorType;
  errorRepeatCount: number;
  hintsUsedOnCurrent: number;
  daysSinceLastSolved: number;
  solvedWithHeavyHints: 0 | 1;
}

export interface TreeSample extends SuggestionFeatures {
  label: SuggestionAction;
}

export interface TreeNode {
  type: "leaf" | "split";
  prediction?: SuggestionAction;
  classCounts?: Record<string, number>;
  confidence?: number;
  feature?: string;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
}

export interface ClassMetric {
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface TrainedTreeArtifact {
  algorithm: string;
  version: string;
  trainedAt: string;
  featureNames: string[];
  classes: SuggestionAction[];
  hyperparameters: {
    criterion: "gini";
    maxDepth: number;
    minSamplesSplit: number;
    trainSplitRatio: number;
  };
  datasetStats: {
    totalSamples: number;
    trainSamples: number;
    testSamples: number;
    classDistribution: Record<string, number>;
  };
  metrics: {
    accuracy: number;
    macroF1: number;
    perClass: Record<string, ClassMetric>;
    confusionMatrix: Record<string, Record<string, number>>;
  };
  tree: TreeNode;
}

export const SUGGESTION_CLASSES: SuggestionAction[] = [
  "READ_CONCEPT_NOTES",
  "SOLVE_EASIER_FOUNDATION",
  "SOLVE_SIMILAR_PATTERN",
  "PRACTICE_OPTIMIZATION_VARIANT",
  "SPACED_REVISION_RECALL",
  "STEP_UP_CHALLENGE",
];

export const NUMERIC_FEATURE_NAMES = [
  "skillLevelCode",
  "modeCode",
  "trackCode",
  "languageCode",
  "topicMasteryScore",
  "recentPassRate",
  "sheetProgressRatio",
  "timeRatio",
  "gaveUpOrSkipped",
  "consecutiveFailures",
  "errorTypeCode",
  "errorRepeatCount",
  "hintsUsedOnCurrent",
  "daysSinceLastSolved",
  "solvedWithHeavyHints",
] as const;

export const SKILL_MAP: Record<SkillLevel, number> = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
};

export const MODE_MAP: Record<PracticeMode, number> = {
  PRACTICE: 0,
  REVISION: 1,
  INTERVIEW_PREP: 2,
};

export const TRACK_MAP: Record<DsaTrackType, number> = {
  DSA: 0,
  LANGUAGE: 1,
};

export const LANGUAGE_MAP: Record<PracticeLanguage, number> = {
  PYTHON: 0,
  CPP: 1,
  JAVASCRIPT: 2,
};

export const ERROR_MAP: Record<ErrorType, number> = {
  NONE: 0,
  SYNTAX: 1,
  RUNTIME_ERROR: 2,
  TLE_COMPLEXITY: 3,
  LOGIC_EDGE_CASE: 4,
  WRONG_APPROACH: 5,
};

export function encodeFeatures(f: SuggestionFeatures): number[] {
  return [
    SKILL_MAP[f.skillLevel],
    MODE_MAP[f.mode],
    TRACK_MAP[f.track],
    LANGUAGE_MAP[f.language],
    f.topicMasteryScore,
    f.recentPassRate,
    f.sheetProgressRatio,
    f.timeRatio,
    f.gaveUpOrSkipped,
    f.consecutiveFailures,
    ERROR_MAP[f.repeatedErrorType],
    f.errorRepeatCount,
    f.hintsUsedOnCurrent,
    f.daysSinceLastSolved,
    f.solvedWithHeavyHints,
  ];
}
