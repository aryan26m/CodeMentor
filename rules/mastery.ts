export interface MasteryInputs {
  /** Fraction of test cases passed across attempts (0..1) */
  accuracy: number;
  /** Fraction of solved exercises passed on first attempt (0..1) */
  firstTryRate: number;
  /** Total AI hints requested in this topic */
  hintsUsed: number;
  /** Number of attempts in this topic (used to normalize hints per attempt) */
  attempts: number;
  /** Normalized time efficiency (0..1), where 1 = fast solve */
  timeEfficiency: number;
}

/**
 * Computes Topic Mastery Score (0-100) using the transparent weighted formula:
 * mastery = 100 * (
 *   0.50 * accuracy +
 *   0.20 * first_try_rate +
 *   0.15 * (1 - normalized_hint_usage) +
 *   0.15 * time_efficiency
 * )
 *
 * Hint usage is normalized as min(1, hintsUsed / max(1, attempts * 3)),
 * assuming 3 hints per attempt represents maximum hint reliance.
 */
export function computeMasteryScore(inputs: MasteryInputs): number {
  const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
  const accuracy = clamp01(inputs.accuracy);
  const firstTryRate = clamp01(inputs.firstTryRate);
  const timeEfficiency = clamp01(inputs.timeEfficiency);

  const maxExpectedHints = Math.max(1, inputs.attempts * 3);
  const normalizedHintUsage = clamp01(inputs.hintsUsed / maxExpectedHints);

  const raw =
    0.5 * accuracy +
    0.2 * firstTryRate +
    0.15 * (1 - normalizedHintUsage) +
    0.15 * timeEfficiency;

  return Math.round(clamp01(raw) * 100);
}

/**
 * Computes time efficiency (0..1) relative to a 5-minute target per exercise.
 */
export function computeTimeEfficiency(activeSeconds: number): number {
  const TARGET_SECONDS = 300;
  if (activeSeconds <= TARGET_SECONDS) return 1;
  const ratio = TARGET_SECONDS / activeSeconds;
  return Math.max(0.2, Math.min(1, ratio));
}
