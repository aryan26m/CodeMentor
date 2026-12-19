import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { buildSuggestion, loadLocalCatalog } from "@/lib/dsa-suggester";
import {
  classifyErrorType,
  computeTimeRatio,
  pickRepeatedErrorType,
} from "@/lib/error-classifier";
import { DsaSuggestionFeedback, RemedialQueue } from "@/models";
import type { ErrorType } from "@/new-ml/suggestion-tree/types";
import { getLLMProvider } from "@/services/llm";

const EvaluateSchema = z.object({
  slug: z.string().min(1),
  mode: z.enum(["RUN", "SUBMIT"]).default("SUBMIT"),
  practiceMode: z.enum(["PRACTICE", "REVISION", "INTERVIEW_PREP"]).default("PRACTICE"),
  language: z.enum(["PYTHON", "CPP", "JAVASCRIPT"]).default("PYTHON"),
  skillLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  code: z.string().min(1).max(65536),
  elapsedSeconds: z.number().min(1).max(36000).default(60),
  hintsUsed: z.number().min(0).max(50).default(0),
  consecutiveFailures: z.number().min(0).max(50).default(0),
  recentErrors: z
    .array(
      z.enum([
        "NONE",
        "SYNTAX",
        "RUNTIME_ERROR",
        "TLE_COMPLEXITY",
        "LOGIC_EDGE_CASE",
        "WRONG_APPROACH",
      ])
    )
    .default([]),
  testCases: z
    .array(
      z.object({
        input: z.string(),
        expectedOutput: z.string(),
        isHidden: z.boolean().optional(),
      })
    )
    .default([]),
  problemDescription: z.string().optional(),
  solvedSlugs: z.array(z.string()).default([]),
});

interface TestCaseOutcome {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  isHidden: boolean;
  note?: string;
}

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = EvaluateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const local = loadLocalCatalog();
  const question = local.questions.find((q) => q.slug === input.slug.toLowerCase());
  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  type JudgeVerdict =
    | "ACCEPTED"
    | "WRONG_ANSWER"
    | "TIME_LIMIT_EXCEEDED"
    | "RUNTIME_ERROR"
    | "COMPILATION_ERROR";
  let verdict = "WRONG_ANSWER" as JudgeVerdict;
  let stderr = "";
  let feedbackSummary = "";
  let testResults: TestCaseOutcome[] = [];
  let timeComplexity = "Unknown";
  let spaceComplexity = "Unknown";
  let evaluatedBy = "fallback-llm";

  // Evaluate code against test cases via Gemini -> Groq -> NVIDIA fallback LLM judge
  try {
    const llm = getLLMProvider();
    const res = await llm.generate(
      `You are a strict, accurate coding judge. Evaluate the user's code mentally step-by-step against the problem and test cases.
Return ONLY valid JSON with:
- verdict: one of "ACCEPTED", "WRONG_ANSWER", "TIME_LIMIT_EXCEEDED", "RUNTIME_ERROR", "COMPILATION_ERROR"
- stderr: string (empty if ACCEPTED, otherwise exact error description like SyntaxError, IndexError, TLE reason, or failing edge case)
- feedbackSummary: short 1-2 sentence helpful feedback without giving the full solution
- timeComplexity: e.g. "O(n)"
- spaceComplexity: e.g. "O(1)"
- testResults: array matching each input test case with { input, expectedOutput, actualOutput, passed (boolean), isHidden (boolean), note (short string) }`,
      [
        {
          role: "user",
          content: `Problem: ${question.title} (${question.difficulty}, ${question.topic}, ${question.pattern})
Description: ${input.problemDescription ?? ""}
Language: ${input.language}
Code:
\`\`\`
${input.code}
\`\`\`
Test cases:
${JSON.stringify(input.testCases)}`,
        },
      ],
      { jsonMode: true }
    );

    evaluatedBy = res.modelName;
    const rawTrimmed = res.rawText.trim();
    const fenced = rawTrimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const judge = JSON.parse(fenced ? fenced[1].trim() : rawTrimmed) as {
      verdict?: typeof verdict;
      stderr?: string;
      feedbackSummary?: string;
      timeComplexity?: string;
      spaceComplexity?: string;
      testResults?: TestCaseOutcome[];
    };

    if (judge.verdict) verdict = judge.verdict;
    stderr = judge.stderr ?? "";
    feedbackSummary = judge.feedbackSummary ?? "";
    timeComplexity = judge.timeComplexity ?? "Unknown";
    spaceComplexity = judge.spaceComplexity ?? "Unknown";
    if (Array.isArray(judge.testResults)) {
      testResults = judge.testResults.map((t, idx) => ({
        input: input.testCases[idx]?.isHidden ? "Hidden Test" : String(t.input ?? input.testCases[idx]?.input ?? ""),
        expectedOutput: input.testCases[idx]?.isHidden ? "Hidden" : String(t.expectedOutput ?? input.testCases[idx]?.expectedOutput ?? ""),
        actualOutput: input.testCases[idx]?.isHidden ? (t.passed ? "Matched" : "Mismatch") : String(t.actualOutput ?? ""),
        passed: Boolean(t.passed),
        isHidden: Boolean(input.testCases[idx]?.isHidden ?? t.isHidden),
        note: t.note,
      }));
    }
  } catch (err) {
    // Graceful offline check if all LLMs are unreachable
    const codeLower = input.code.toLowerCase();
    const looksEmpty =
      codeLower.trim().length < 25 ||
      codeLower.includes("write your solution here") && codeLower.split("\n").length <= 6;
    if (looksEmpty) {
      verdict = "WRONG_ANSWER";
      stderr = "Solution appears incomplete.";
      feedbackSummary = "Write your implementation logic before submitting.";
    } else {
      verdict = "WRONG_ANSWER";
      stderr = `Judge unavailable: ${(err as Error).message}`;
      feedbackSummary = "Could not reach the AI judge right now. Please try again in a moment.";
    }
    testResults = input.testCases.map((t) => ({
      input: t.isHidden ? "Hidden Test" : t.input,
      expectedOutput: t.isHidden ? "Hidden" : t.expectedOutput,
      actualOutput: "Not evaluated",
      passed: false,
      isHidden: Boolean(t.isHidden),
    }));
  }

  const passedTests = testResults.filter((t) => t.passed).length;
  const totalTests = testResults.length;
  const errorType: ErrorType = classifyErrorType({
    verdict,
    stderr,
    passedTests,
    totalTests,
  });

  const nextRecentErrors = [...input.recentErrors, errorType].slice(-5);
  const { repeatedErrorType, errorRepeatCount } = pickRepeatedErrorType(nextRecentErrors);
  const nextConsecutiveFailures = verdict === "ACCEPTED" ? 0 : input.consecutiveFailures + 1;
  const actualTimeMinutes = Number((input.elapsedSeconds / 60).toFixed(2));
  const { expectedMinutes, timeRatio } = computeTimeRatio(
    actualTimeMinutes,
    input.skillLevel,
    question.difficulty
  );

  // Compute live Decision Tree recommendation using real attempt telemetry!
  const suggestion = buildSuggestion({
    skillLevel: input.skillLevel,
    mode: input.practiceMode,
    track: question.track,
    language: input.language,
    topic: question.topic,
    sheetTag: question.sheetTags[0],
    currentQuestionSlug: question.slug,
    currentDifficulty: question.difficulty,
    actualTimeMinutes,
    topicMasteryScore:
      verdict === "ACCEPTED"
        ? Math.min(95, timeRatio <= 1.5 ? 78 : 58)
        : Math.max(15, 45 - nextConsecutiveFailures * 10),
    recentPassRate: totalTests > 0 ? passedTests / totalTests : verdict === "ACCEPTED" ? 1 : 0,
    sheetProgressRatio: Math.min(1, input.solvedSlugs.length / 40),
    gaveUpOrSkipped: false,
    consecutiveFailures: nextConsecutiveFailures,
    repeatedErrorType,
    errorRepeatCount,
    hintsUsedOnCurrent: input.hintsUsed,
    daysSinceLastSolved: 0,
    solvedWithHeavyHints: input.hintsUsed >= 2,
    passedFirstTry: verdict === "ACCEPTED" && input.consecutiveFailures === 0,
    solvedSlugs:
      verdict === "ACCEPTED"
        ? Array.from(new Set([...input.solvedSlugs, question.slug]))
        : input.solvedSlugs,
  });

  // Save real-time telemetry to MongoDB for future ML retraining
  if (input.mode === "SUBMIT" && process.env.MONGODB_URI) {
    try {
      await connectDB();
      const session = await getServerSession(authOptions);
      const userId = (session?.user as { id?: string } | undefined)?.id;
      if (userId) {
        await DsaSuggestionFeedback.create({
          userId,
          questionSlug: question.slug,
          recommendedSlug: suggestion.recommendedQuestion?.slug,
          recommendedAction: suggestion.prediction.action,
          decisionPath: suggestion.prediction.decisionPath,
          featuresSnapshot: {
            skillLevel: input.skillLevel,
            language: input.language,
            topic: question.topic,
            errorType,
            repeatedErrorType,
            errorRepeatCount,
            consecutiveFailures: nextConsecutiveFailures,
            timeRatio,
          },
          accepted: true,
          solved: verdict === "ACCEPTED",
          errorType,
          actualTimeMinutes,
          expectedTimeMinutes: expectedMinutes,
          timeRatio,
          hintsUsed: input.hintsUsed,
          passedFirstTry: verdict === "ACCEPTED" && input.consecutiveFailures === 0,
          mastered: suggestion.masteryGateStatus === "MASTERED",
        });

        if (suggestion.remedialDetourPack.length > 0) {
          await RemedialQueue.findOneAndUpdate(
            { userId, stuckQuestionSlug: question.slug, status: "ACTIVE" },
            {
              $set: {
                sheetTag: question.sheetTags[0] ?? "CUSTOM",
                topic: question.topic,
                pattern: question.pattern,
                triggerReason: suggestion.explanation,
                errorType: repeatedErrorType,
                items: suggestion.remedialDetourPack.map((item) => ({
                  ...item,
                  completed: false,
                })),
              },
            },
            { upsert: true, new: true }
          );
        }
      }
    } catch {
      // Non-fatal
    }
  }

  return NextResponse.json({
    verdict,
    stderr,
    feedbackSummary,
    timeComplexity,
    spaceComplexity,
    evaluatedBy,
    testResults,
    passedTests,
    totalTests,
    telemetry: {
      detectedErrorType: errorType,
      repeatedErrorType,
      errorRepeatCount,
      consecutiveFailures: nextConsecutiveFailures,
      actualTimeMinutes,
      expectedMinutes,
      timeRatio,
      nextRecentErrors,
    },
    suggestion,
  });
}
