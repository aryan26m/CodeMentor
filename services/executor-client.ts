import type { SupportedLanguage } from "@/models/User";
import type { ITestResult, SubmissionVerdict } from "@/models/Submission";

export interface ExecutorTestInput {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  weight?: number;
}

export interface ExecutorResponse {
  verdict: SubmissionVerdict;
  score: number;
  timeMs: number;
  results: ITestResult[];
}

export async function runInExecutor(payload: {
  language: SupportedLanguage;
  sourceCode: string;
  tests: ExecutorTestInput[];
  limits: {
    timeLimitMs: number;
    memoryLimitMb: number;
    strictOutput: boolean;
  };
}): Promise<ExecutorResponse> {
  const url = process.env.EXECUTOR_URL || "http://localhost:4000";
  const secret = process.env.EXECUTOR_SHARED_SECRET || "";

  const res = await fetch(`${url}/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(secret ? { "x-executor-secret": secret } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.error?.message || `Executor returned HTTP ${res.status}`
    );
  }

  return data as ExecutorResponse;
}

/**
 * Strips stdout/stderr/expectedOutput from hidden test cases so learners
 * only see pass/fail for hidden tests.
 */
export function maskHiddenResults(results: ITestResult[]): ITestResult[] {
  return results.map((r) => {
    if (!r.isHidden) return r;
    return {
      testCaseIndex: r.testCaseIndex,
      isHidden: true,
      verdict: r.verdict,
      timeMs: r.timeMs,
      memoryKb: r.memoryKb,
    };
  });
}
