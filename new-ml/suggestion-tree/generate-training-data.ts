import fs from "node:fs";
import path from "node:path";
import type {
  DsaTrackType,
  ErrorType,
  PracticeLanguage,
  PracticeMode,
  SkillLevel,
  SuggestionAction,
  TreeSample,
} from "./types";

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

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function randRange(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

export function generateTrainingDataset(total = 1200): TreeSample[] {
  const rng = createRng(2026);
  const perClass = Math.floor(total / 6);
  const samples: TreeSample[] = [];
  const skills: SkillLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
  const tracks: DsaTrackType[] = ["DSA", "LANGUAGE"];
  const langs: PracticeLanguage[] = ["PYTHON", "CPP", "JAVASCRIPT"];
  const modes: PracticeMode[] = ["PRACTICE", "REVISION", "INTERVIEW_PREP"];

  const pushSample = (s: TreeSample) => {
    // Realistic small label noise (~4%) so evaluation tests generalization, not pure memorization
    if (rng() < 0.04) {
      const alts: SuggestionAction[] = [
        "READ_CONCEPT_NOTES",
        "SOLVE_EASIER_FOUNDATION",
        "SOLVE_SIMILAR_PATTERN",
        "PRACTICE_OPTIMIZATION_VARIANT",
        "SPACED_REVISION_RECALL",
        "STEP_UP_CHALLENGE",
      ].filter((a) => a !== s.label) as SuggestionAction[];
      samples.push({ ...s, label: pick(rng, alts) });
      return;
    }
    samples.push(s);
  };

  // 1. READ_CONCEPT_NOTES
  for (let i = 0; i < perClass; i++) {
    const isBeginnerLow = rng() < 0.55;
    const errorType: ErrorType = isBeginnerLow
      ? pick(rng, ["NONE", "SYNTAX", "WRONG_APPROACH"])
      : pick(rng, ["SYNTAX", "WRONG_APPROACH"]);
    pushSample({
      skillLevel: isBeginnerLow ? "BEGINNER" : pick(rng, skills),
      mode: pick(rng, ["PRACTICE", "REVISION"]),
      track: pick(rng, tracks),
      language: pick(rng, langs),
      topicMasteryScore: Math.round(randRange(rng, 5, isBeginnerLow ? 32 : 52)),
      recentPassRate: Number(randRange(rng, 0.1, 0.55).toFixed(2)),
      sheetProgressRatio: Number(randRange(rng, 0.0, 0.45).toFixed(2)),
      timeRatio: Number(randRange(rng, 1.0, 2.8).toFixed(2)),
      gaveUpOrSkipped: 0,
      consecutiveFailures: Math.floor(randRange(rng, 0, 2)),
      repeatedErrorType: errorType,
      errorRepeatCount: isBeginnerLow ? Math.floor(randRange(rng, 0, 4)) : Math.floor(randRange(rng, 2, 5)),
      hintsUsedOnCurrent: Math.floor(randRange(rng, 1, 5)),
      daysSinceLastSolved: Math.floor(randRange(rng, 0, 12)),
      solvedWithHeavyHints: rng() < 0.5 ? 1 : 0,
      patternCode: Math.floor(randRange(rng, 0, 4)),
      stageIndex: isBeginnerLow ? 0 : Math.floor(randRange(rng, 0, 3)),
      patternMasteryScore: Math.round(randRange(rng, 5, 42)),
      label: "READ_CONCEPT_NOTES",
    });
  }

  // 2. SOLVE_EASIER_FOUNDATION (stuck / gave up / repeated failures -> Remedial Detour Pack)
  for (let i = 0; i < perClass; i++) {
    const gaveUp = rng() < 0.45;
    pushSample({
      skillLevel: pick(rng, ["BEGINNER", "INTERMEDIATE"]),
      mode: pick(rng, ["PRACTICE", "INTERVIEW_PREP"]),
      track: pick(rng, tracks),
      language: pick(rng, langs),
      topicMasteryScore: Math.round(randRange(rng, 12, 58)),
      recentPassRate: Number(randRange(rng, 0.05, 0.48).toFixed(2)),
      sheetProgressRatio: Number(randRange(rng, 0.05, 0.65).toFixed(2)),
      timeRatio: Number(randRange(rng, 1.4, 3.8).toFixed(2)),
      gaveUpOrSkipped: gaveUp ? 1 : 0,
      consecutiveFailures: gaveUp ? Math.floor(randRange(rng, 1, 5)) : Math.floor(randRange(rng, 2, 6)),
      repeatedErrorType: pick(rng, ["RUNTIME_ERROR", "LOGIC_EDGE_CASE", "WRONG_APPROACH"]),
      errorRepeatCount: Math.floor(randRange(rng, 1, 4)),
      hintsUsedOnCurrent: Math.floor(randRange(rng, 2, 6)),
      daysSinceLastSolved: Math.floor(randRange(rng, 0, 10)),
      solvedWithHeavyHints: 1,
      patternCode: Math.floor(randRange(rng, 1, 6)),
      stageIndex: Math.floor(randRange(rng, 0, 3)),
      patternMasteryScore: Math.round(randRange(rng, 10, 48)),
      label: "SOLVE_EASIER_FOUNDATION",
    });
  }

  // 3. SOLVE_SIMILAR_PATTERN (3x-4x timeRatio OR repeated LOGIC_EDGE_CASE)
  for (let i = 0; i < perClass; i++) {
    const slowSolve = rng() < 0.6;
    pushSample({
      skillLevel: pick(rng, skills),
      mode: pick(rng, ["PRACTICE", "INTERVIEW_PREP"]),
      track: pick(rng, tracks),
      language: pick(rng, langs),
      topicMasteryScore: Math.round(randRange(rng, 35, 76)),
      recentPassRate: Number(randRange(rng, 0.45, 0.9).toFixed(2)),
      sheetProgressRatio: Number(randRange(rng, 0.1, 0.85).toFixed(2)),
      timeRatio: slowSolve
        ? Number(randRange(rng, 3.0, 5.2).toFixed(2))
        : Number(randRange(rng, 1.1, 2.5).toFixed(2)),
      gaveUpOrSkipped: 0,
      consecutiveFailures: slowSolve ? Math.floor(randRange(rng, 0, 2)) : 1,
      repeatedErrorType: slowSolve ? pick(rng, ["NONE", "LOGIC_EDGE_CASE"]) : "LOGIC_EDGE_CASE",
      errorRepeatCount: slowSolve ? Math.floor(randRange(rng, 0, 2)) : Math.floor(randRange(rng, 2, 4)),
      hintsUsedOnCurrent: Math.floor(randRange(rng, 0, 3)),
      daysSinceLastSolved: Math.floor(randRange(rng, 0, 6)),
      solvedWithHeavyHints: rng() < 0.35 ? 1 : 0,
      patternCode: Math.floor(randRange(rng, 0, 5)),
      stageIndex: Math.floor(randRange(rng, 0, 3)),
      patternMasteryScore: Math.round(randRange(rng, 35, 72)),
      label: "SOLVE_SIMILAR_PATTERN",
    });
  }

  // 4. PRACTICE_OPTIMIZATION_VARIANT (TLE_COMPLEXITY)
  for (let i = 0; i < perClass; i++) {
    pushSample({
      skillLevel: pick(rng, ["INTERMEDIATE", "ADVANCED", "BEGINNER"]),
      mode: pick(rng, ["PRACTICE", "INTERVIEW_PREP"]),
      track: "DSA",
      language: pick(rng, langs),
      topicMasteryScore: Math.round(randRange(rng, 40, 82)),
      recentPassRate: Number(randRange(rng, 0.35, 0.82).toFixed(2)),
      sheetProgressRatio: Number(randRange(rng, 0.2, 0.85).toFixed(2)),
      timeRatio: Number(randRange(rng, 1.0, 2.9).toFixed(2)),
      gaveUpOrSkipped: 0,
      consecutiveFailures: Math.floor(randRange(rng, 0, 3)),
      repeatedErrorType: "TLE_COMPLEXITY",
      errorRepeatCount: Math.floor(randRange(rng, 1, 5)),
      hintsUsedOnCurrent: Math.floor(randRange(rng, 0, 3)),
      daysSinceLastSolved: Math.floor(randRange(rng, 0, 9)),
      solvedWithHeavyHints: rng() < 0.3 ? 1 : 0,
      patternCode: Math.floor(randRange(rng, 1, 6)),
      stageIndex: Math.floor(randRange(rng, 1, 4)),
      patternMasteryScore: Math.round(randRange(rng, 40, 78)),
      label: "PRACTICE_OPTIMIZATION_VARIANT",
    });
  }

  // 5. SPACED_REVISION_RECALL (REVISION mode or overdue + heavy hints)
  for (let i = 0; i < perClass; i++) {
    const overdue = rng() < 0.75;
    pushSample({
      skillLevel: pick(rng, skills),
      mode: "REVISION",
      track: pick(rng, tracks),
      language: pick(rng, langs),
      topicMasteryScore: Math.round(randRange(rng, 42, 88)),
      recentPassRate: Number(randRange(rng, 0.5, 0.95).toFixed(2)),
      sheetProgressRatio: Number(randRange(rng, 0.25, 0.95).toFixed(2)),
      timeRatio: Number(randRange(rng, 0.8, 2.4).toFixed(2)),
      gaveUpOrSkipped: 0,
      consecutiveFailures: 0,
      repeatedErrorType: pick(rng, ["NONE", "LOGIC_EDGE_CASE"]),
      errorRepeatCount: Math.floor(randRange(rng, 0, 1)),
      hintsUsedOnCurrent: Math.floor(randRange(rng, 0, 2)),
      daysSinceLastSolved: overdue ? Math.floor(randRange(rng, 7, 35)) : Math.floor(randRange(rng, 2, 10)),
      solvedWithHeavyHints: overdue ? (rng() < 0.4 ? 1 : 0) : 1,
      patternCode: Math.floor(randRange(rng, 0, 6)),
      stageIndex: Math.floor(randRange(rng, 0, 4)),
      patternMasteryScore: Math.round(randRange(rng, 42, 85)),
      label: "SPACED_REVISION_RECALL",
    });
  }

  // 6. STEP_UP_CHALLENGE (strong mastery, fast solve, 0 failures)
  for (let i = 0; i < perClass; i++) {
    pushSample({
      skillLevel: pick(rng, ["INTERMEDIATE", "ADVANCED", "BEGINNER"]),
      mode: pick(rng, ["PRACTICE", "INTERVIEW_PREP"]),
      track: pick(rng, tracks),
      language: pick(rng, langs),
      topicMasteryScore: Math.round(randRange(rng, 72, 100)),
      recentPassRate: Number(randRange(rng, 0.78, 1.0).toFixed(2)),
      sheetProgressRatio: Number(randRange(rng, 0.3, 1.0).toFixed(2)),
      timeRatio: Number(randRange(rng, 0.45, 1.65).toFixed(2)),
      gaveUpOrSkipped: 0,
      consecutiveFailures: 0,
      repeatedErrorType: "NONE",
      errorRepeatCount: 0,
      hintsUsedOnCurrent: 0,
      daysSinceLastSolved: Math.floor(randRange(rng, 0, 5)),
      solvedWithHeavyHints: 0,
      patternCode: Math.floor(randRange(rng, 0, 5)),
      stageIndex: Math.floor(randRange(rng, 0, 3)),
      patternMasteryScore: Math.round(randRange(rng, 75, 100)),
      label: "STEP_UP_CHALLENGE",
    });
  }

  // Deterministic check for mode variety isn't unused
  void modes;
  return samples;
}

if (require.main === module) {
  const outDir = path.resolve(process.cwd(), "new-ml", "suggestion-tree", "dataset");
  fs.mkdirSync(outDir, { recursive: true });
  const data = generateTrainingDataset(1200);
  const outFile = path.join(outDir, "suggestion-training-data.json");
  fs.writeFileSync(outFile, JSON.stringify(data, null, 2), "utf8");
  console.log(`Generated ${data.length} training samples -> ${outFile}`);
}
