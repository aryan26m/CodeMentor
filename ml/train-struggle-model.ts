import fs from "node:fs";
import path from "node:path";
import type { StruggleSample } from "./generate-dataset";

export const FEATURE_NAMES = [
  "passRate",
  "failedAttempts",
  "masteryScore",
  "hintsUsed",
  "daysSinceLastActive",
] as const;

export interface TrainedStruggleModel {
  algorithm: string;
  version: string;
  trainedAt: string;
  featureNames: readonly string[];
  featureMeans: number[];
  featureStds: number[];
  weights: number[];
  bias: number;
  hyperparameters: {
    learningRate: number;
    epochs: number;
    l2Lambda: number;
    trainSplitRatio: number;
  };
  datasetStats: {
    totalSamples: number;
    trainSamples: number;
    testSamples: number;
    positiveClassRatio: number;
  };
  metrics: {
    trainLoss: number;
    testLoss: number;
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    confusionMatrix: {
      tp: number;
      fp: number;
      tn: number;
      fn: number;
    };
  };
}

function sigmoid(z: number): number {
  if (z >= 0) {
    return 1 / (1 + Math.exp(-z));
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

function extractFeatures(sample: StruggleSample): number[] {
  return [
    sample.passRate,
    sample.failedAttempts,
    sample.masteryScore,
    sample.hintsUsed,
    sample.daysSinceLastActive,
  ];
}

// Deterministic shuffle so train/test split is reproducible
function deterministicShuffle<T>(items: T[], seed = 1337): T[] {
  const arr = [...items];
  let s = seed >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function computeStandardization(X: number[][]): { means: number[]; stds: number[] } {
  const numFeatures = X[0].length;
  const n = X.length;
  const means = new Array<number>(numFeatures).fill(0);
  const stds = new Array<number>(numFeatures).fill(0);

  for (const row of X) {
    for (let j = 0; j < numFeatures; j++) {
      means[j] += row[j];
    }
  }
  for (let j = 0; j < numFeatures; j++) {
    means[j] /= n;
  }

  for (const row of X) {
    for (let j = 0; j < numFeatures; j++) {
      const diff = row[j] - means[j];
      stds[j] += diff * diff;
    }
  }
  for (let j = 0; j < numFeatures; j++) {
    stds[j] = Math.sqrt(stds[j] / n) || 1;
  }

  return { means, stds };
}

function standardize(X: number[][], means: number[], stds: number[]): number[][] {
  return X.map((row) => row.map((val, j) => (val - means[j]) / stds[j]));
}

function predictProbaRow(x: number[], weights: number[], bias: number): number {
  let z = bias;
  for (let j = 0; j < weights.length; j++) {
    z += weights[j] * x[j];
  }
  return sigmoid(z);
}

function computeBinaryCrossEntropy(
  X: number[][],
  y: number[],
  weights: number[],
  bias: number
): number {
  const eps = 1e-12;
  let total = 0;
  for (let i = 0; i < X.length; i++) {
    const p = Math.min(1 - eps, Math.max(eps, predictProbaRow(X[i], weights, bias)));
    total += -(y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p));
  }
  return total / X.length;
}

function trainLogisticRegression(
  XTrain: number[][],
  yTrain: number[],
  learningRate: number,
  epochs: number,
  l2Lambda: number
): { weights: number[]; bias: number } {
  const n = XTrain.length;
  const numFeatures = XTrain[0].length;
  const weights = new Array<number>(numFeatures).fill(0);
  let bias = 0;

  for (let epoch = 0; epoch < epochs; epoch++) {
    const gradW = new Array<number>(numFeatures).fill(0);
    let gradB = 0;

    for (let i = 0; i < n; i++) {
      const pred = predictProbaRow(XTrain[i], weights, bias);
      const err = pred - yTrain[i];
      gradB += err;
      for (let j = 0; j < numFeatures; j++) {
        gradW[j] += err * XTrain[i][j];
      }
    }

    bias -= learningRate * (gradB / n);
    for (let j = 0; j < numFeatures; j++) {
      const regTerm = (l2Lambda / n) * weights[j];
      weights[j] -= learningRate * (gradW[j] / n + regTerm);
    }
  }

  return { weights, bias };
}

function evaluateModel(
  XTest: number[][],
  yTest: number[],
  weights: number[],
  bias: number
) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (let i = 0; i < XTest.length; i++) {
    const prob = predictProbaRow(XTest[i], weights, bias);
    const pred = prob >= 0.5 ? 1 : 0;
    const actual = yTest[i];

    if (pred === 1 && actual === 1) tp++;
    else if (pred === 1 && actual === 0) fp++;
    else if (pred === 0 && actual === 0) tn++;
    else fn++;
  }

  const accuracy = (tp + tn) / XTest.length;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1Score =
    precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return {
    accuracy: Number(accuracy.toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1Score: Number(f1Score.toFixed(4)),
    confusionMatrix: { tp, fp, tn, fn },
  };
}

function main() {
  const datasetPath = path.resolve(
    process.cwd(),
    "ml",
    "dataset",
    "learner-struggle-data.json"
  );
  const raw = fs.readFileSync(datasetPath, "utf8");
  const dataset = deterministicShuffle(JSON.parse(raw) as StruggleSample[]);

  const trainSplitRatio = 0.8;
  const splitIdx = Math.floor(dataset.length * trainSplitRatio);
  const trainSet = dataset.slice(0, splitIdx);
  const testSet = dataset.slice(splitIdx);

  const XTrainRaw = trainSet.map(extractFeatures);
  const yTrain = trainSet.map((d) => d.label);
  const XTestRaw = testSet.map(extractFeatures);
  const yTest = testSet.map((d) => d.label);

  // Fit standardization strictly on training data to avoid data leakage
  const { means, stds } = computeStandardization(XTrainRaw);
  const XTrain = standardize(XTrainRaw, means, stds);
  const XTest = standardize(XTestRaw, means, stds);

  const learningRate = 0.15;
  const epochs = 1000;
  const l2Lambda = 0.01;

  const { weights, bias } = trainLogisticRegression(
    XTrain,
    yTrain,
    learningRate,
    epochs,
    l2Lambda
  );

  const trainLoss = Number(
    computeBinaryCrossEntropy(XTrain, yTrain, weights, bias).toFixed(4)
  );
  const testLoss = Number(
    computeBinaryCrossEntropy(XTest, yTest, weights, bias).toFixed(4)
  );
  const evalMetrics = evaluateModel(XTest, yTest, weights, bias);

  const positiveCount = dataset.filter((d) => d.label === 1).length;

  const modelArtifact: TrainedStruggleModel = {
    algorithm: "Binary Logistic Regression (L2-Regularized Gradient Descent)",
    version: "1.0.0",
    trainedAt: new Date().toISOString(),
    featureNames: [...FEATURE_NAMES],
    featureMeans: means.map((m) => Number(m.toFixed(4))),
    featureStds: stds.map((s) => Number(s.toFixed(4))),
    weights: weights.map((w) => Number(w.toFixed(4))),
    bias: Number(bias.toFixed(4)),
    hyperparameters: {
      learningRate,
      epochs,
      l2Lambda,
      trainSplitRatio,
    },
    datasetStats: {
      totalSamples: dataset.length,
      trainSamples: trainSet.length,
      testSamples: testSet.length,
      positiveClassRatio: Number((positiveCount / dataset.length).toFixed(4)),
    },
    metrics: {
      trainLoss,
      testLoss,
      ...evalMetrics,
    },
  };

  const outPath = path.resolve(process.cwd(), "ml", "trained-struggle-model.json");
  fs.writeFileSync(outPath, JSON.stringify(modelArtifact, null, 2), "utf8");

  console.log("=== Logistic Regression Training Complete ===");
  console.log(`Dataset: ${dataset.length} samples (${trainSet.length} train / ${testSet.length} test)`);
  console.log(`Train Loss: ${trainLoss} | Test Loss: ${testLoss}`);
  console.log(
    `Test Accuracy: ${(evalMetrics.accuracy * 100).toFixed(2)}% | Precision: ${(
      evalMetrics.precision * 100
    ).toFixed(2)}% | Recall: ${(evalMetrics.recall * 100).toFixed(2)}% | F1: ${(
      evalMetrics.f1Score * 100
    ).toFixed(2)}%`
  );
  console.log("Confusion Matrix:", evalMetrics.confusionMatrix);
  console.log("Learned Weights:");
  FEATURE_NAMES.forEach((name, idx) => {
    console.log(`  ${name}: ${modelArtifact.weights[idx]}`);
  });
  console.log(`  bias: ${modelArtifact.bias}`);
  console.log(`Saved model artifact -> ${outPath}`);
}

main();
