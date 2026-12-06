import modelArtifact from "./trained-struggle-model.json";
import type { TrainedStruggleModel } from "./train-struggle-model";

export interface StruggleFeatures {
  passRate: number; // 0.0 to 1.0
  failedAttempts: number;
  masteryScore: number; // 0 to 100
  hintsUsed: number;
  daysSinceLastActive: number;
}

export type StruggleRiskLabel = "AT_RISK" | "MODERATE" | "ON_TRACK";

export interface StrugglePrediction {
  probability: number; // 0.0 to 1.0
  riskPercent: number; // 0 to 100
  label: StruggleRiskLabel;
  topFactors: string[];
  modelInfo: {
    algorithm: string;
    version: string;
    accuracy: number;
    f1Score: number;
    datasetSize: number;
  };
}

const model = modelArtifact as TrainedStruggleModel;

function sigmoid(z: number): number {
  if (z >= 0) {
    return 1 / (1 + Math.exp(-z));
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

function formatFactorLabel(
  featureName: string,
  rawValue: number,
  contribution: number
): string {
  const isRiskIncreasing = contribution > 0;
  switch (featureName) {
    case "passRate":
      return isRiskIncreasing
        ? `Low submission pass rate (${Math.round(rawValue * 100)}%)`
        : `Strong pass rate (${Math.round(rawValue * 100)}%)`;
    case "failedAttempts":
      return isRiskIncreasing
        ? `Repeated failed attempts (${rawValue})`
        : `Low failed attempts (${rawValue})`;
    case "masteryScore":
      return isRiskIncreasing
        ? `Low topic mastery (${Math.round(rawValue)}/100)`
        : `Healthy topic mastery (${Math.round(rawValue)}/100)`;
    case "hintsUsed":
      return isRiskIncreasing
        ? `High AI hint reliance (${rawValue} hints)`
        : `Independent problem solving (${rawValue} hints)`;
    case "daysSinceLastActive":
      return isRiskIncreasing
        ? `Inactivity gap (${rawValue} days since active)`
        : `Consistent recent activity (${rawValue}d ago)`;
    default:
      return `${featureName}: ${rawValue}`;
  }
}

export function predictStruggleRisk(
  features: StruggleFeatures
): StrugglePrediction {
  const rawVector = [
    Math.max(0, Math.min(1, features.passRate)),
    Math.max(0, features.failedAttempts),
    Math.max(0, Math.min(100, features.masteryScore)),
    Math.max(0, features.hintsUsed),
    Math.max(0, features.daysSinceLastActive),
  ];

  let z = model.bias;
  const contributions: { name: string; raw: number; contrib: number }[] = [];

  for (let i = 0; i < model.weights.length; i++) {
    const std = model.featureStds[i] || 1;
    const standardized = (rawVector[i] - model.featureMeans[i]) / std;
    const contrib = model.weights[i] * standardized;
    z += contrib;
    contributions.push({
      name: model.featureNames[i],
      raw: rawVector[i],
      contrib,
    });
  }

  const probability = Number(sigmoid(z).toFixed(4));
  const riskPercent = Math.round(probability * 100);

  let label: StruggleRiskLabel = "ON_TRACK";
  if (probability >= 0.65) {
    label = "AT_RISK";
  } else if (probability >= 0.4) {
    label = "MODERATE";
  }

  const sortedFactors = [...contributions].sort((a, b) =>
    label === "ON_TRACK" ? a.contrib - b.contrib : b.contrib - a.contrib
  );

  const topFactors = sortedFactors
    .slice(0, 3)
    .map((f) => formatFactorLabel(f.name, f.raw, f.contrib));

  return {
    probability,
    riskPercent,
    label,
    topFactors,
    modelInfo: {
      algorithm: model.algorithm,
      version: model.version,
      accuracy: model.metrics.accuracy,
      f1Score: model.metrics.f1Score,
      datasetSize: model.datasetStats.totalSamples,
    },
  };
}

export function getStruggleModelMetadata() {
  return {
    algorithm: model.algorithm,
    version: model.version,
    trainedAt: model.trainedAt,
    metrics: model.metrics,
    datasetStats: model.datasetStats,
  };
}
