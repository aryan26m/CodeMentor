export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type LearningStage = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";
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
  // Pattern & Stage awareness (v2)
  patternCode: number; // 0=basics/general, 1=two-pointers/window, 2=hash/prefix, 3=bs/stack/ll, 4=tree/graph/dp, 5=advanced/pro
  stageIndex: number; // 0=BEGINNER, 1=INTERMEDIATE, 2=ADVANCED, 3=PROFESSIONAL
  patternMasteryScore: number; // 0 to 100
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
  "patternCode",
  "stageIndex",
  "patternMasteryScore",
] as const;

export const SKILL_MAP: Record<SkillLevel, number> = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
};

export const STAGE_MAP: Record<LearningStage, number> = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
  PROFESSIONAL: 3,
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

export function encodePatternToCode(pattern?: string): number {
  const p = (pattern ?? "").toLowerCase();
  if (!p || p.includes("basic") || p.includes("variable") || p.includes("loop") || p.includes("condition") || p.includes("counting")) return 0;
  if (p.includes("two pointer") || p.includes("sliding window")) return 1;
  if (p.includes("hash") || p.includes("prefix")) return 2;
  if (p.includes("binary search") || p.includes("stack") || p.includes("queue") || p.includes("linked") || p.includes("interval") || p.includes("sorting")) return 3;
  if (p.includes("tree") || p.includes("graph") || p.includes("dfs") || p.includes("bfs") || p.includes("dp") || p.includes("greedy") || p.includes("heap") || p.includes("backtrack")) return 4;
  return 5;
}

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
    f.patternCode,
    f.stageIndex,
    f.patternMasteryScore,
  ];
}
