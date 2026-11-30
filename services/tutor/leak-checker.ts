export interface LeakCheckResult {
  leaked: boolean;
  reason?: string;
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 1)
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Checks whether an AI tutor reply leaks the solution via a large code block
 * or high token overlap with the exercise's reference solution.
 */
export function checkSolutionLeak(
  replyMessage: string,
  referenceSolution?: string
): LeakCheckResult {
  const codeBlockRegex = /```[\s\S]*?\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(replyMessage)) !== null) {
    const code = (match[1] ?? "").trim();
    const lines = code.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length > 3 || code.length > 180) {
      return {
        leaked: true,
        reason: `Code block exceeds 3-line tutor limit (${lines.length} lines)`,
      };
    }
  }

  if (referenceSolution && referenceSolution.trim().length > 20) {
    const refTokens = tokenize(referenceSolution);
    const replyTokens = tokenize(replyMessage);
    const sim = jaccardSimilarity(refTokens, replyTokens);
    if (sim >= 0.6 && refTokens.size >= 6) {
      return {
        leaked: true,
        reason: `High token similarity (${sim.toFixed(2)}) to reference solution`,
      };
    }
  }

  return { leaked: false };
}
