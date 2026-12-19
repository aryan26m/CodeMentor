import type { ErrorType, SkillLevel } from "@/new-ml/suggestion-tree/types";

export type DifficultyLevel = "EASY" | "MEDIUM" | "HARD";

const EXPECTED_MINUTES_TABLE: Record<SkillLevel, Record<DifficultyLevel, number>> = {
  BEGINNER: { EASY: 40, MEDIUM: 65, HARD: 90 },
  INTERMEDIATE: { EASY: 25, MEDIUM: 40, HARD: 60 },
  ADVANCED: { EASY: 15, MEDIUM: 25, HARD: 45 },
};

export function getExpectedMinutes(
  skillLevel: SkillLevel,
  difficulty: DifficultyLevel,
  isFirstTimeTopic = false
): number {
  const base = EXPECTED_MINUTES_TABLE[skillLevel]?.[difficulty] ?? 30;
  return isFirstTimeTopic ? Math.round(base * 1.2) : base;
}

export function computeTimeRatio(
  actualMinutes: number,
  skillLevel: SkillLevel,
  difficulty: DifficultyLevel,
  isFirstTimeTopic = false
): { expectedMinutes: number; timeRatio: number } {
  const expectedMinutes = getExpectedMinutes(skillLevel, difficulty, isFirstTimeTopic);
  const safeActual = Math.max(0.5, actualMinutes);
  return {
    expectedMinutes,
    timeRatio: Number((safeActual / expectedMinutes).toFixed(2)),
  };
}

export interface ErrorSignalInput {
  verdict?: string;
  stderr?: string;
  passedTests?: number;
  totalTests?: number;
}

export function classifyErrorType(input: ErrorSignalInput): ErrorType {
  const verdict = (input.verdict ?? "").toUpperCase();
  const stderr = (input.stderr ?? "").toLowerCase();

  if (verdict === "ACCEPTED" || verdict === "PASSED") {
    return "NONE";
  }

  if (
    verdict === "COMPILATION_ERROR" ||
    stderr.includes("syntaxerror") ||
    stderr.includes("indentationerror") ||
    stderr.includes("unexpected token") ||
    stderr.includes("expected ';'")
  ) {
    return "SYNTAX";
  }

  if (
    verdict === "TIME_LIMIT_EXCEEDED" ||
    verdict === "TLE" ||
    stderr.includes("timeout") ||
    stderr.includes("time limit")
  ) {
    return "TLE_COMPLEXITY";
  }

  if (
    verdict === "RUNTIME_ERROR" ||
    stderr.includes("indexerror") ||
    stderr.includes("zerodivisionerror") ||
    stderr.includes("segmentation fault") ||
    stderr.includes("nullpointer") ||
    stderr.includes("typeerror") ||
    stderr.includes("referenceerror") ||
    stderr.includes("out of bounds")
  ) {
    return "RUNTIME_ERROR";
  }

  if (
    typeof input.passedTests === "number" &&
    typeof input.totalTests === "number" &&
    input.totalTests > 0
  ) {
    const ratio = input.passedTests / input.totalTests;
    if (ratio >= 0.4 && ratio < 1) {
      return "LOGIC_EDGE_CASE";
    }
    if (ratio < 0.4) {
      return "WRONG_APPROACH";
    }
  }

  if (verdict === "WRONG_ANSWER" || verdict === "FAILED") {
    return "LOGIC_EDGE_CASE";
  }

  return "NONE";
}

// Tie-breaker priority: severe blockers first
const ERROR_PRIORITY: Record<ErrorType, number> = {
  SYNTAX: 5,
  RUNTIME_ERROR: 4,
  TLE_COMPLEXITY: 3,
  WRONG_APPROACH: 2,
  LOGIC_EDGE_CASE: 1,
  NONE: 0,
};

export function pickRepeatedErrorType(recentErrors: ErrorType[]): {
  repeatedErrorType: ErrorType;
  errorRepeatCount: number;
} {
  const counts = new Map<ErrorType, number>();
  for (const err of recentErrors.slice(-5)) {
    if (err === "NONE") continue;
    counts.set(err, (counts.get(err) ?? 0) + 1);
  }
  if (counts.size === 0) {
    return { repeatedErrorType: "NONE", errorRepeatCount: 0 };
  }

  let bestErr: ErrorType = "NONE";
  let bestCount = 0;
  for (const [err, count] of counts.entries()) {
    if (
      count > bestCount ||
      (count === bestCount && ERROR_PRIORITY[err] > ERROR_PRIORITY[bestErr])
    ) {
      bestErr = err;
      bestCount = count;
    }
  }

  return { repeatedErrorType: bestErr, errorRepeatCount: bestCount };
}

export function getTargetedHintForError(errorType: ErrorType, topic: string): string {
  switch (errorType) {
    case "SYNTAX":
      return `Focus on clean ${topic} syntax first: check indentation, variable names, brackets, and return types before optimizing.`;
    case "RUNTIME_ERROR":
      return `Guard your ${topic} boundaries: check empty inputs, array indices (< n), and null pointers before reading elements.`;
    case "TLE_COMPLEXITY":
      return `Your current approach is likely too slow. Try replacing nested loops in ${topic} with a HashMap, Two Pointers, Sliding Window, or DP memoization.`;
    case "WRONG_APPROACH":
      return `Pause coding and dry-run a tiny 3-element example on paper to confirm the right ${topic} pattern before rewriting.`;
    case "LOGIC_EDGE_CASE":
      return `Test edge cases explicitly: empty input, 1 element, duplicates, negative numbers, and all-same values in ${topic}.`;
    default:
      return `Break the ${topic} problem into brute-force first, verify edge cases, and then optimize.`;
  }
}
