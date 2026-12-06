import fs from "node:fs";
import path from "node:path";

export interface StruggleSample {
  passRate: number; // 0.0 to 1.0
  failedAttempts: number; // 0 to 15
  masteryScore: number; // 0 to 100
  hintsUsed: number; // 0 to 10
  daysSinceLastActive: number; // 0 to 30
  label: 0 | 1; // 1 = AT_RISK, 0 = ON_TRACK
}

// Deterministic pseudo-random generator (Mulberry32) for reproducibility
function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function generateDataset(count = 240): StruggleSample[] {
  const rng = createRng(42);
  const samples: StruggleSample[] = [];

  for (let i = 0; i < count; i++) {
    const isStrugglingProfile = i < count / 2;

    let passRate: number;
    let failedAttempts: number;
    let masteryScore: number;
    let hintsUsed: number;
    let daysSinceLastActive: number;

    if (isStrugglingProfile) {
      passRate = clamp(Number((0.05 + rng() * 0.6).toFixed(2)), 0, 1);
      failedAttempts = Math.round(1 + rng() * 10);
      masteryScore = Math.round(10 + rng() * 55);
      hintsUsed = Math.round(rng() * 8);
      daysSinceLastActive = Math.round(rng() * 22);
    } else {
      passRate = clamp(Number((0.45 + rng() * 0.55).toFixed(2)), 0, 1);
      failedAttempts = Math.round(rng() * 5);
      masteryScore = Math.round(45 + rng() * 55);
      hintsUsed = Math.round(rng() * 5);
      daysSinceLastActive = Math.round(rng() * 10);
    }

    // Underlying risk score with realistic noise for borderline learners
    const noise = (rng() - 0.5) * 2.2;
    const riskSignal =
      -2.6 * passRate +
      0.24 * failedAttempts -
      0.035 * masteryScore +
      0.22 * hintsUsed +
      0.08 * daysSinceLastActive +
      0.8 +
      noise;

    const label: 0 | 1 = riskSignal >= 0 ? 1 : 0;

    samples.push({
      passRate,
      failedAttempts,
      masteryScore,
      hintsUsed,
      daysSinceLastActive,
      label,
    });
  }

  return samples;
}

const outDir = path.resolve(process.cwd(), "ml", "dataset");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "learner-struggle-data.json");
const data = generateDataset(240);
fs.writeFileSync(outFile, JSON.stringify(data, null, 2), "utf8");

const atRiskCount = data.filter((d) => d.label === 1).length;
console.log(
  `Generated ${data.length} samples (${atRiskCount} AT_RISK, ${data.length - atRiskCount} ON_TRACK) -> ${outFile}`
);
