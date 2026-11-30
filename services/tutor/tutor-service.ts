import { connectDB } from "@/lib/db";
import { AIInteraction } from "@/models/AIInteraction";
import { Exercise } from "@/models/Exercise";
import { Lesson } from "@/models/Lesson";
import { MistakeLog } from "@/models/MistakeLog";
import { Submission } from "@/models/Submission";
import { TopicMastery } from "@/models/TopicMastery";
import { TutorConversation } from "@/models/TutorConversation";
import { buildTutorSystemPrompt, TUTOR_PROMPT_VERSION } from "@/prompts/tutor.v1";
import { getLLMProvider } from "@/services/llm";
import {
  tutorStructuredResponseSchema,
  type LLMChatMessage,
  type TutorStructuredResponse,
} from "@/services/llm/types";
import { buildTutorUserPrompt } from "./context-builder";
import { checkSolutionLeak } from "./leak-checker";

export interface TutorReplyResult {
  interactionId: string;
  response: TutorStructuredResponse;
  fallbackUsed: boolean;
  leakFlagged: boolean;
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

function buildFallbackResponse(
  hintLevel: 1 | 2 | 3,
  failedTest?: {
    expectedOutput: string;
    actualOutput: string;
    stderr: string;
    verdict: string;
  }
): TutorStructuredResponse {
  const diffLines: string[] = [
    "The AI Tutor is temporarily unavailable, so here is a structured debugging checklist:",
  ];
  if (failedTest) {
    diffLines.push(`- Verdict: ${failedTest.verdict}`);
    if (failedTest.stderr) {
      diffLines.push(`- Error output: ${failedTest.stderr.slice(0, 300)}`);
    } else {
      diffLines.push(
        `- Expected: "${failedTest.expectedOutput}" vs Actual: "${failedTest.actualOutput}"`
      );
    }
  }
  diffLines.push(
    "1. Check edge cases (0, negative numbers, empty input).",
    "2. Verify output formatting (extra spaces, capitalization, newlines).",
    "3. Trace your loop bounds and variable updates on the sample input by hand."
  );

  return {
    mistakeCategory: "UNKNOWN",
    message: diffLines.join("\n"),
    hintLevel,
    conceptTags: [],
    confidence: 0.4,
  };
}

export async function checkDailyFreeLimit(
  userId: string,
  plan: string
): Promise<{ allowed: boolean; used: number; limit: number }> {
  if (plan !== "FREE") {
    return { allowed: true, used: 0, limit: Infinity };
  }
  await connectDB();
  const limit = Number(process.env.FREE_PLAN_DAILY_AI_LIMIT ?? 15);
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const used = await AIInteraction.countDocuments({
    userId,
    createdAt: { $gte: startOfDay },
  });

  return { allowed: used < limit, used, limit };
}

export async function generateTutorReply(params: {
  userId: string;
  exerciseId?: string;
  language: string;
  learnerCode?: string;
  hintLevel: 1 | 2 | 3;
  userQuestion?: string;
}): Promise<TutorReplyResult> {
  await connectDB();

  let exerciseTitle: string | undefined;
  let exerciseDescription: string | undefined;
  let lessonExcerpt: string | undefined;
  let referenceSolution: string | undefined;
  let topicId: string | undefined;
  let attemptCount = 0;
  let failedTest:
    | {
        input: string;
        expectedOutput: string;
        actualOutput: string;
        stderr: string;
        verdict: string;
      }
    | undefined;

  if (params.exerciseId) {
    const exercise = await Exercise.findById(params.exerciseId)
      .select("+referenceSolution")
      .lean();
    if (exercise) {
      exerciseTitle = exercise.title;
      exerciseDescription = exercise.description;
      topicId = String(exercise.topicId);
      const refMap = exercise.referenceSolution as
        | Record<string, string>
        | undefined;
      referenceSolution = refMap?.[params.language];

      const [lesson, subCount, lastSub] = await Promise.all([
        Lesson.findOne({ topicId: exercise.topicId })
          .sort({ order: 1 })
          .select("markdownContent")
          .lean(),
        Submission.countDocuments({
          userId: params.userId,
          exerciseId: exercise._id,
          mode: "SUBMIT",
        }),
        Submission.findOne({
          userId: params.userId,
          exerciseId: exercise._id,
        })
          .sort({ createdAt: -1 })
          .lean(),
      ]);

      lessonExcerpt = lesson?.markdownContent;
      attemptCount = subCount;

      const failed = lastSub?.results?.find((r) => r.verdict !== "PASSED");
      if (failed && !failed.isHidden) {
        const tc = exercise.testCases?.[failed.testCaseIndex];
        failedTest = {
          input: tc?.input ?? "",
          expectedOutput: failed.expectedOutput ?? tc?.expectedOutput ?? "",
          actualOutput: failed.stdout ?? "",
          stderr: failed.stderr ?? "",
          verdict: failed.verdict,
        };
      } else if (failed) {
        failedTest = {
          input: "(hidden test)",
          expectedOutput: "(hidden)",
          actualOutput: "(hidden)",
          stderr: "",
          verdict: failed.verdict,
        };
      }
    }
  }

  // Load recent conversation history
  const convo = await TutorConversation.findOne({
    userId: params.userId,
    ...(params.exerciseId ? { exerciseId: params.exerciseId } : { exerciseId: { $exists: false } }),
  });

  const historyMessages: LLMChatMessage[] = (convo?.messages ?? [])
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.content }));

  const userPrompt = buildTutorUserPrompt({
    exerciseTitle,
    exerciseDescription,
    lessonExcerpt,
    language: params.language,
    learnerCode: params.learnerCode,
    failedTest,
    attemptCount,
    hintLevel: params.hintLevel,
    userQuestion: params.userQuestion,
  });

  const provider = getLLMProvider();
  const start = Date.now();
  let tokens = 0;
  let modelName = provider.modelName;
  let leakFlagged = false;
  let fallbackUsed = false;
  let structured: TutorStructuredResponse;

  try {
    const firstPass = await provider.generate(
      buildTutorSystemPrompt({
        hintLevel: params.hintLevel,
        language: params.language,
      }),
      [...historyMessages, { role: "user", content: userPrompt }],
      { jsonMode: true }
    );
    tokens += firstPass.tokens;
    modelName = firstPass.modelName;

    const parsed = tutorStructuredResponseSchema.parse(
      JSON.parse(stripJsonFences(firstPass.rawText))
    );
    const leak = checkSolutionLeak(parsed.message, referenceSolution);

    if (leak.leaked) {
      leakFlagged = true;
      const retryPass = await provider.generate(
        buildTutorSystemPrompt({
          hintLevel: params.hintLevel,
          language: params.language,
          stricterNoLeak: true,
        }),
        [...historyMessages, { role: "user", content: userPrompt }],
        { jsonMode: true }
      );
      tokens += retryPass.tokens;
      const retryParsed = tutorStructuredResponseSchema.parse(
        JSON.parse(stripJsonFences(retryPass.rawText))
      );
      const secondLeak = checkSolutionLeak(
        retryParsed.message,
        referenceSolution
      );
      structured = secondLeak.leaked
        ? {
            ...retryParsed,
            message:
              "Focus on tracing your logic step-by-step on a small input. Where does your variable state diverge from the expected output?",
          }
        : retryParsed;
    } else {
      structured = parsed;
    }
  } catch {
    fallbackUsed = true;
    structured = buildFallbackResponse(params.hintLevel, failedTest);
  }

  const latencyMs = Date.now() - start;

  const interaction = await AIInteraction.create({
    userId: params.userId,
    ...(params.exerciseId ? { exerciseId: params.exerciseId } : {}),
    promptVersion: TUTOR_PROMPT_VERSION,
    provider: provider.name,
    modelName,
    tokens,
    latencyMs,
    mistakeCategory: structured.mistakeCategory,
    hintLevel: structured.hintLevel,
    leakFlagged,
  });

  // Persist conversation messages
  const userLabel =
    params.userQuestion || `Requesting L${params.hintLevel} hint`;
  if (convo) {
    convo.messages.push(
      { role: "user", content: userLabel, createdAt: new Date() },
      {
        role: "assistant",
        content: structured.message,
        hintLevel: structured.hintLevel,
        mistakeCategory: structured.mistakeCategory,
        createdAt: new Date(),
      }
    );
    await convo.save();
  } else {
    await TutorConversation.create({
      userId: params.userId,
      ...(params.exerciseId ? { exerciseId: params.exerciseId } : {}),
      messages: [
        { role: "user", content: userLabel, createdAt: new Date() },
        {
          role: "assistant",
          content: structured.message,
          hintLevel: structured.hintLevel,
          mistakeCategory: structured.mistakeCategory,
          createdAt: new Date(),
        },
      ],
    });
  }

  // Update adaptive engine signals (MistakeLog & TopicMastery.hintsUsed)
  if (topicId) {
    await Promise.all([
      TopicMastery.findOneAndUpdate(
        { userId: params.userId, topicId },
        { $inc: { hintsUsed: 1 } },
        { upsert: true }
      ),
      structured.mistakeCategory !== "UNKNOWN"
        ? MistakeLog.findOneAndUpdate(
            {
              userId: params.userId,
              topicId,
              category: structured.mistakeCategory,
            },
            { $inc: { count: 1 } },
            { upsert: true }
          )
        : Promise.resolve(),
    ]);
  }

  return {
    interactionId: String(interaction._id),
    response: structured,
    fallbackUsed,
    leakFlagged,
  };
}
