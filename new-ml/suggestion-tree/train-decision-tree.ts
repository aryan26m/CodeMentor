import fs from "node:fs";
import path from "node:path";
import { generateTrainingDataset } from "./generate-training-data";
import {
  NUMERIC_FEATURE_NAMES,
  SUGGESTION_CLASSES,
  encodeFeatures,
  type ClassMetric,
  type SuggestionAction,
  type TrainedTreeArtifact,
  type TreeNode,
  type TreeSample,
} from "./types";

interface EncodedRow {
  x: number[];
  y: SuggestionAction;
}

function deterministicShuffle<T>(items: T[], seed = 4242): T[] {
  const arr = [...items];
  let s = seed >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function countClasses(rows: EncodedRow[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const r of rows) {
    counts[r.y] = (counts[r.y] ?? 0) + 1;
  }
  return counts;
}

function majorityClass(counts: Record<string, number>): {
  prediction: SuggestionAction;
  confidence: number;
} {
  let bestClass: SuggestionAction = "SOLVE_SIMILAR_PATTERN";
  let bestCount = -1;
  let total = 0;
  for (const [cls, count] of Object.entries(counts)) {
    total += count;
    if (count > bestCount) {
      bestCount = count;
      bestClass = cls as SuggestionAction;
    }
  }
  return {
    prediction: bestClass,
    confidence: total > 0 ? Number((bestCount / total).toFixed(4)) : 1,
  };
}

function giniImpurity(counts: Record<string, number>, total: number): number {
  if (total === 0) return 0;
  let sumSq = 0;
  for (const count of Object.values(counts)) {
    const p = count / total;
    sumSq += p * p;
  }
  return 1 - sumSq;
}

function buildTree(
  rows: EncodedRow[],
  depth: number,
  maxDepth: number,
  minSamplesSplit: number
): TreeNode {
  const counts = countClasses(rows);
  const { prediction, confidence } = majorityClass(counts);
  const numClasses = Object.keys(counts).length;

  if (depth >= maxDepth || rows.length < minSamplesSplit || numClasses <= 1) {
    return { type: "leaf", prediction, classCounts: counts, confidence };
  }

  const parentGini = giniImpurity(counts, rows.length);
  let bestGain = 0;
  let bestFeatureIdx = -1;
  let bestThreshold = 0;
  let bestLeft: EncodedRow[] = [];
  let bestRight: EncodedRow[] = [];

  for (let fIdx = 0; fIdx < NUMERIC_FEATURE_NAMES.length; fIdx++) {
    const uniqueVals = Array.from(new Set(rows.map((r) => r.x[fIdx]))).sort((a, b) => a - b);
    if (uniqueVals.length <= 1) continue;

    // Limit candidate thresholds for continuous features to keep training super fast
    const step = Math.max(1, Math.floor(uniqueVals.length / 20));
    for (let i = 0; i < uniqueVals.length - 1; i += step) {
      const threshold = Number(((uniqueVals[i] + uniqueVals[i + 1]) / 2).toFixed(4));
      const left: EncodedRow[] = [];
      const right: EncodedRow[] = [];

      for (const r of rows) {
        if (r.x[fIdx] <= threshold) left.push(r);
        else right.push(r);
      }

      if (left.length === 0 || right.length === 0) continue;

      const leftGini = giniImpurity(countClasses(left), left.length);
      const rightGini = giniImpurity(countClasses(right), right.length);
      const weightedGini =
        (left.length / rows.length) * leftGini + (right.length / rows.length) * rightGini;
      const gain = parentGini - weightedGini;

      if (gain > bestGain) {
        bestGain = gain;
        bestFeatureIdx = fIdx;
        bestThreshold = threshold;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  if (bestFeatureIdx === -1 || bestGain <= 1e-6) {
    return { type: "leaf", prediction, classCounts: counts, confidence };
  }

  return {
    type: "split",
    feature: NUMERIC_FEATURE_NAMES[bestFeatureIdx],
    threshold: bestThreshold,
    left: buildTree(bestLeft, depth + 1, maxDepth, minSamplesSplit),
    right: buildTree(bestRight, depth + 1, maxDepth, minSamplesSplit),
  };
}

function predictNode(node: TreeNode, x: number[]): SuggestionAction {
  if (node.type === "leaf" || !node.feature || node.threshold === undefined) {
    return node.prediction ?? "SOLVE_SIMILAR_PATTERN";
  }
  const fIdx = (NUMERIC_FEATURE_NAMES as readonly string[]).indexOf(node.feature);
  const val = fIdx >= 0 ? x[fIdx] : 0;
  return val <= node.threshold
    ? predictNode(node.left!, x)
    : predictNode(node.right!, x);
}

function stratifiedSplit(rows: EncodedRow[], trainRatio = 0.8): {
  train: EncodedRow[];
  test: EncodedRow[];
} {
  const byClass = new Map<string, EncodedRow[]>();
  for (const r of rows) {
    const arr = byClass.get(r.y) ?? [];
    arr.push(r);
    byClass.set(r.y, arr);
  }
  const train: EncodedRow[] = [];
  const test: EncodedRow[] = [];
  for (const [, group] of byClass.entries()) {
    const shuffled = deterministicShuffle(group, 1337);
    const splitIdx = Math.floor(shuffled.length * trainRatio);
    train.push(...shuffled.slice(0, splitIdx));
    test.push(...shuffled.slice(splitIdx));
  }
  return {
    train: deterministicShuffle(train, 777),
    test: deterministicShuffle(test, 999),
  };
}

function main() {
  const maxDepth = 6;
  const minSamplesSplit = 8;
  const trainSplitRatio = 0.8;

  const datasetDir = path.resolve(process.cwd(), "new-ml", "suggestion-tree", "dataset");
  fs.mkdirSync(datasetDir, { recursive: true });
  const datasetPath = path.join(datasetDir, "suggestion-training-data.json");

  let samples: TreeSample[];
  if (fs.existsSync(datasetPath)) {
    samples = JSON.parse(fs.readFileSync(datasetPath, "utf8")) as TreeSample[];
  } else {
    samples = generateTrainingDataset(1200);
    fs.writeFileSync(datasetPath, JSON.stringify(samples, null, 2), "utf8");
  }

  const encoded: EncodedRow[] = samples.map((s) => ({
    x: encodeFeatures(s),
    y: s.label,
  }));

  const { train, test } = stratifiedSplit(encoded, trainSplitRatio);
  const tree = buildTree(train, 0, maxDepth, minSamplesSplit);

  // Confusion matrix & metrics
  const confusionMatrix: Record<string, Record<string, number>> = {};
  for (const actual of SUGGESTION_CLASSES) {
    confusionMatrix[actual] = {};
    for (const pred of SUGGESTION_CLASSES) {
      confusionMatrix[actual][pred] = 0;
    }
  }

  let correct = 0;
  for (const row of test) {
    const pred = predictNode(tree, row.x);
    confusionMatrix[row.y][pred] = (confusionMatrix[row.y][pred] ?? 0) + 1;
    if (pred === row.y) correct++;
  }

  const perClass: Record<string, ClassMetric> = {};
  let f1Sum = 0;
  for (const cls of SUGGESTION_CLASSES) {
    const tp = confusionMatrix[cls][cls] ?? 0;
    let fp = 0;
    let fn = 0;
    let support = 0;
    for (const other of SUGGESTION_CLASSES) {
      support += confusionMatrix[cls][other] ?? 0;
      if (other !== cls) {
        fp += confusionMatrix[other][cls] ?? 0;
        fn += confusionMatrix[cls][other] ?? 0;
      }
    }
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    perClass[cls] = {
      precision: Number(precision.toFixed(4)),
      recall: Number(recall.toFixed(4)),
      f1: Number(f1.toFixed(4)),
      support,
    };
    f1Sum += f1;
  }

  const artifact: TrainedTreeArtifact = {
    algorithm: "CART Decision Tree (Gini Impurity)",
    version: "1.0.0",
    trainedAt: new Date().toISOString(),
    featureNames: [...NUMERIC_FEATURE_NAMES],
    classes: [...SUGGESTION_CLASSES],
    hyperparameters: {
      criterion: "gini",
      maxDepth,
      minSamplesSplit,
      trainSplitRatio,
    },
    datasetStats: {
      totalSamples: samples.length,
      trainSamples: train.length,
      testSamples: test.length,
      classDistribution: countClasses(encoded),
    },
    metrics: {
      accuracy: Number((correct / test.length).toFixed(4)),
      macroF1: Number((f1Sum / SUGGESTION_CLASSES.length).toFixed(4)),
      perClass,
      confusionMatrix,
    },
    tree,
  };

  const outPath = path.resolve(process.cwd(), "new-ml", "suggestion-tree", "trained-tree.json");
  fs.writeFileSync(outPath, JSON.stringify(artifact, null, 2), "utf8");

  console.log("=== Decision Tree Training Complete ===");
  console.log(`Dataset: ${samples.length} total (${train.length} train / ${test.length} test)`);
  console.log(`Accuracy: ${(artifact.metrics.accuracy * 100).toFixed(2)}%`);
  console.log(`Macro F1: ${(artifact.metrics.macroF1 * 100).toFixed(2)}%`);
  console.log(`Saved -> ${outPath}`);
}

main();
