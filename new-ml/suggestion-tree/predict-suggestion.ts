import treeArtifact from "./trained-tree.json";
import {
  NUMERIC_FEATURE_NAMES,
  encodeFeatures,
  type SuggestionAction,
  type SuggestionFeatures,
  type TrainedTreeArtifact,
  type TreeNode,
} from "./types";

const artifact = treeArtifact as TrainedTreeArtifact;

const FEATURE_LABELS: Record<string, string> = {
  skillLevelCode: "Skill level",
  modeCode: "Mode",
  trackCode: "Track",
  languageCode: "Language",
  topicMasteryScore: "Topic mastery",
  recentPassRate: "Recent pass rate",
  sheetProgressRatio: "Sheet progress",
  timeRatio: "Time ratio (actual/expected)",
  gaveUpOrSkipped: "Gave up / skipped",
  consecutiveFailures: "Consecutive failures",
  errorTypeCode: "Repeated error type",
  errorRepeatCount: "Error repeat count",
  hintsUsedOnCurrent: "Hints used",
  daysSinceLastSolved: "Days since solved",
  solvedWithHeavyHints: "Solved with heavy hints",
  patternCode: "Pattern group",
  stageIndex: "Learning stage",
  patternMasteryScore: "Pattern mastery",
};

export interface SuggestionPrediction {
  action: SuggestionAction;
  confidence: number;
  decisionPath: string[];
  modelInfo: {
    algorithm: string;
    version: string;
    accuracy: number;
    macroF1: number;
    datasetSize: number;
  };
}

function formatReadableValue(feature: string, val: number): string {
  if (feature === "recentPassRate" || feature === "sheetProgressRatio") {
    return `${Math.round(val * 100)}%`;
  }
  if (feature === "timeRatio") {
    return `${val.toFixed(1)}x`;
  }
  if (feature === "topicMasteryScore") {
    return `${Math.round(val)}/100`;
  }
  return `${val}`;
}

export function predictSuggestionAction(features: SuggestionFeatures): SuggestionPrediction {
  const vector = encodeFeatures(features);
  const pathSteps: string[] = [];
  let node: TreeNode = artifact.tree;
  let guard = 0;

  while (node.type === "split" && node.feature && node.threshold !== undefined && guard < 20) {
    guard++;
    const idx = (NUMERIC_FEATURE_NAMES as readonly string[]).indexOf(node.feature);
    const val = idx >= 0 ? vector[idx] : 0;
    const label = FEATURE_LABELS[node.feature] ?? node.feature;
    const goLeft = val <= node.threshold;

    pathSteps.push(
      `${label} (${formatReadableValue(node.feature, val)}) ${goLeft ? "<=" : ">"} ${formatReadableValue(
        node.feature,
        node.threshold
      )}`
    );
    node = goLeft ? node.left! : node.right!;
  }

  return {
    action: node.prediction ?? "SOLVE_SIMILAR_PATTERN",
    confidence: node.confidence ?? 0.5,
    decisionPath: pathSteps,
    modelInfo: {
      algorithm: artifact.algorithm,
      version: artifact.version,
      accuracy: artifact.metrics.accuracy,
      macroF1: artifact.metrics.macroF1,
      datasetSize: artifact.datasetStats.totalSamples,
    },
  };
}

export function getSuggestionTreeMetadata() {
  return {
    algorithm: artifact.algorithm,
    version: artifact.version,
    trainedAt: artifact.trainedAt,
    hyperparameters: artifact.hyperparameters,
    datasetStats: artifact.datasetStats,
    metrics: artifact.metrics,
  };
}
