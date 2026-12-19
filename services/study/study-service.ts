import { z } from "zod";
import { getLLMProvider } from "@/services/llm";
import type { Difficulty } from "@/models/Course";

// ─── Schemas ──────────────────────────────────────────────────────────────────

export const lectureNotesSchema = z.object({
  summary: z.string().min(1),
  keyConcepts: z
    .array(
      z.object({
        term: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  codeExamples: z
    .array(
      z.object({
        title: z.string().min(1),
        language: z.string().default("python"),
        code: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .default([]),
  commonPitfalls: z.array(z.string()).default([]),
  quickTakeaways: z.array(z.string()).default([]),
});

export type GeneratedLectureNotes = z.infer<typeof lectureNotesSchema>;

export const quizPayloadSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        codeSnippet: z.string().optional(),
        options: z.array(z.string().min(1)).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(1),
      })
    )
    .min(1),
});

export type GeneratedQuizPayload = z.infer<typeof quizPayloadSchema>;

export const flashcardsPayloadSchema = z.object({
  cards: z
    .array(
      z.object({
        front: z.string().min(1),
        back: z.string().min(1),
        category: z.string().default("Concept"),
      })
    )
    .min(1),
});

export type GeneratedFlashcards = z.infer<typeof flashcardsPayloadSchema>;

export const codeAnalysisSchema = z.object({
  timeComplexity: z.string().min(1),
  spaceComplexity: z.string().min(1),
  readabilityScore: z.number().min(1).max(10),
  summary: z.string().min(1),
  issues: z.array(z.string()).default([]),
  optimizations: z.array(z.string()).default([]),
  refactoredHint: z.string().default(""),
});

export type GeneratedCodeAnalysis = z.infer<typeof codeAnalysisSchema>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

export function formatNotesToMarkdown(
  title: string,
  notes: GeneratedLectureNotes
): string {
  const sections: string[] = [
    `# ${title}`,
    "",
    "## Overview",
    notes.summary,
    "",
    "## Key Concepts",
    ...notes.keyConcepts.map((c) => `- **${c.term}**: ${c.explanation}`),
  ];

  if (notes.codeExamples.length > 0) {
    sections.push("", "## Code Examples");
    for (const ex of notes.codeExamples) {
      sections.push(
        "",
        `### ${ex.title}`,
        `\`\`\`${ex.language || "python"}`,
        ex.code,
        "```",
        ex.explanation
      );
    }
  }

  if (notes.commonPitfalls.length > 0) {
    sections.push(
      "",
      "## Common Pitfalls",
      ...notes.commonPitfalls.map((p) => `- ${p}`)
    );
  }

  if (notes.quickTakeaways.length > 0) {
    sections.push(
      "",
      "## Quick Takeaways",
      ...notes.quickTakeaways.map((t) => `- ${t}`)
    );
  }

  return sections.join("\n");
}

// ─── 1. Lecture Notes Generator ───────────────────────────────────────────────

export async function generateLectureNotes(params: {
  title: string;
  contextText: string;
  language?: string;
  topicTags?: string[];
}): Promise<{
  notes: GeneratedLectureNotes;
  markdownContent: string;
  provider: "gemini" | "openai" | "fallback";
}> {
  const lang = params.language || "python";
  const systemPrompt = `You are an expert computer science professor creating crisp, structured, exam-ready lecture notes.
Return ONLY valid JSON matching this schema:
{
  "summary": "2-4 sentence clear overview of the lecture",
  "keyConcepts": [{ "term": "Concept Name", "explanation": "Clear explanation" }],
  "codeExamples": [{ "title": "Example Title", "language": "${lang}", "code": "clean runnable code", "explanation": "What this demonstrates" }],
  "commonPitfalls": ["Common mistake learners make and how to avoid it"],
  "quickTakeaways": ["Concise bullet-point takeaway for quick revision"]
}
Provide 4-6 keyConcepts, 1-2 practical codeExamples, 3 commonPitfalls, and 3-4 quickTakeaways.`;

  const userPrompt = `Generate comprehensive lecture notes for:
Title: ${params.title}
Topics: ${(params.topicTags ?? []).join(", ") || "Programming fundamentals"}
Source Context:
${params.contextText.slice(0, 5000)}`;

  try {
    const provider = getLLMProvider();
    const res = await provider.generate(
      systemPrompt,
      [{ role: "user", content: userPrompt }],
      { jsonMode: true }
    );
    const parsed = lectureNotesSchema.parse(
      JSON.parse(stripJsonFences(res.rawText))
    );
    return {
      notes: parsed,
      markdownContent: formatNotesToMarkdown(params.title, parsed),
      provider: provider.name === "openai" ? "openai" : "gemini",
    };
  } catch {
    const fallback = buildFallbackNotes(params.title, params.contextText, lang, params.topicTags);
    return {
      notes: fallback,
      markdownContent: formatNotesToMarkdown(params.title, fallback),
      provider: "fallback",
    };
  }
}

function buildFallbackNotes(
  title: string,
  contextText: string,
  language: string,
  topicTags?: string[]
): GeneratedLectureNotes {
  const tags = topicTags && topicTags.length > 0 ? topicTags : ["Core Syntax", "Problem Solving", "Best Practices"];
  const snippet = contextText.slice(0, 260).replace(/\s+/g, " ").trim();
  return {
    summary: `Structured study notes for "${title}". ${snippet ? `Focus areas: ${snippet}.` : "Covers core concepts, clean code patterns, and common mistakes to avoid."}`,
    keyConcepts: tags.slice(0, 4).map((tag) => ({
      term: tag,
      explanation: `Fundamental building block in ${title}. Understand how ${tag.toLowerCase()} behaves on typical and edge-case inputs.`,
    })),
    codeExamples: [
      {
        title: `${title} — Starter Pattern`,
        language,
        code:
          language === "javascript"
            ? `function solve(items) {\n  return items.filter(Boolean);\n}\nconsole.log(solve([1, 0, 2, 3]));`
            : `def solve(items):\n    return [x for x in items if x]\n\nprint(solve([1, 0, 2, 3]))`,
        explanation: "A clean, readable pattern illustrating input validation and transformation.",
      },
    ],
    commonPitfalls: [
      "Forgetting to test empty, single-element, or boundary inputs.",
      "Mutating shared data structures unexpectedly during iteration.",
      "Overcomplicating logic before verifying the base case.",
    ],
    quickTakeaways: [
      `Break "${title}" problems into input, transformation, and output steps.`,
      "Trace your code on a small example by hand before submitting.",
      "Keep functions small, focused, and easy to test.",
    ],
  };
}

// ─── 2. Quiz Generator ────────────────────────────────────────────────────────

export async function generateQuizQuestions(params: {
  title: string;
  contextText: string;
  difficulty: Difficulty;
  count: number;
}): Promise<{
  questions: GeneratedQuizPayload["questions"];
  provider: "gemini" | "openai" | "fallback";
}> {
  const count = Math.min(Math.max(params.count, 3), 10);
  const systemPrompt = `You are a technical CS instructor creating multiple-choice quizzes.
Return ONLY valid JSON matching this schema:
{
  "questions": [
    {
      "question": "Clear, unambiguous question text",
      "codeSnippet": "Optional short code snippet if the question asks about code output or bugs",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Concise explanation of why the correct option is right and why others are wrong"
    }
  ]
}
Generate exactly ${count} questions at ${params.difficulty} difficulty. Always provide exactly 4 options and correctIndex between 0 and 3.`;

  const userPrompt = `Create a ${count}-question ${params.difficulty} quiz for:
Title: ${params.title}
Context:
${params.contextText.slice(0, 4500)}`;

  try {
    const provider = getLLMProvider();
    const res = await provider.generate(
      systemPrompt,
      [{ role: "user", content: userPrompt }],
      { jsonMode: true }
    );
    const parsed = quizPayloadSchema.parse(
      JSON.parse(stripJsonFences(res.rawText))
    );
    return {
      questions: parsed.questions.slice(0, count),
      provider: provider.name === "openai" ? "openai" : "gemini",
    };
  } catch {
    return {
      questions: buildFallbackQuiz(params.title, count),
      provider: "fallback",
    };
  }
}

function buildFallbackQuiz(
  title: string,
  count: number
): GeneratedQuizPayload["questions"] {
  const bank: GeneratedQuizPayload["questions"] = [
    {
      question: `When studying "${title}", which practice best prevents edge-case bugs?`,
      options: [
        "Testing empty, single-item, and boundary inputs",
        "Skipping small test cases and only testing large inputs",
        "Using global variables for every helper function",
        "Ignoring return types and error handling",
      ],
      correctIndex: 0,
      explanation:
        "Boundary and empty-input checks catch off-by-one and null/empty errors early.",
    },
    {
      question: "What is the time complexity of looking up a key in a hash map / dictionary on average?",
      options: ["O(1)", "O(n)", "O(n log n)", "O(n^2)"],
      correctIndex: 0,
      explanation:
        "Hash tables compute the bucket index directly from the key hash, giving O(1) average lookup.",
    },
    {
      question: "What will this Python snippet print?",
      codeSnippet: "nums = [1, 2, 3, 4]\nprint(nums[1:3])",
      options: ["[2, 3]", "[1, 2, 3]", "[2, 3, 4]", "[1, 2]"],
      correctIndex: 0,
      explanation:
        "Python slicing [start:end] includes start (index 1 -> 2) and excludes end (index 3 -> 4).",
    },
    {
      question: "Why should a recursive function always define a base case?",
      options: [
        "To stop recursion and prevent infinite calls / stack overflow",
        "To make the function run in O(1) space",
        "To convert iteration into a syntax error",
        "To avoid returning any value",
      ],
      correctIndex: 0,
      explanation:
        "Without a reachable base case, recursion continues until the call stack overflows.",
    },
    {
      question: "Which statement is true about Big-O notation?",
      options: [
        "It describes how runtime or memory grows as input size n increases",
        "It measures exact CPU clock cycles on one machine",
        "It only applies to Python programs",
        "O(n^2) is always faster than O(n) for large n",
      ],
      correctIndex: 0,
      explanation:
        "Big-O captures asymptotic growth rate independent of specific hardware.",
    },
    {
      question: "In JavaScript, what does `===` check compared to `==`?",
      options: [
        "Both value and type without type coercion",
        "Only value after converting types",
        "Reference equality for numbers only",
        "Assignment of a constant",
      ],
      correctIndex: 0,
      explanation:
        "Strict equality (`===`) avoids unexpected type coercion bugs.",
    },
  ];
  return bank.slice(0, count);
}

// ─── 3. Flashcards Generator ──────────────────────────────────────────────────

export async function generateFlashcards(params: {
  title: string;
  contextText: string;
  count?: number;
}): Promise<{
  cards: GeneratedFlashcards["cards"];
  provider: "gemini" | "openai" | "fallback";
}> {
  const count = Math.min(Math.max(params.count ?? 6, 3), 12);
  const systemPrompt = `You are a computer science tutor creating concise active-recall flashcards.
Return ONLY valid JSON:
{
  "cards": [
    { "front": "Short question or concept prompt", "back": "Crisp, memorable answer", "category": "Concept | Syntax | Complexity | Pitfall" }
  ]
}
Generate exactly ${count} flashcards.`;

  try {
    const provider = getLLMProvider();
    const res = await provider.generate(
      systemPrompt,
      [
        {
          role: "user",
          content: `Create ${count} flashcards for "${params.title}".\nContext:\n${params.contextText.slice(0, 3500)}`,
        },
      ],
      { jsonMode: true }
    );
    const parsed = flashcardsPayloadSchema.parse(
      JSON.parse(stripJsonFences(res.rawText))
    );
    return {
      cards: parsed.cards.slice(0, count),
      provider: provider.name === "openai" ? "openai" : "gemini",
    };
  } catch {
    return {
      cards: [
        {
          front: `Core goal of ${params.title}`,
          back: "Write clean, deterministic logic that handles both standard inputs and edge cases.",
          category: "Concept",
        },
        {
          front: "Why check edge cases first?",
          back: "Empty arrays, zero values, and single-element inputs are the #1 source of off-by-one bugs.",
          category: "Pitfall",
        },
        {
          front: "Hash Map vs Linear Search",
          back: "Hash Map lookup is O(1) average; linear scan is O(n).",
          category: "Complexity",
        },
        {
          front: "Dry-run technique",
          back: "Trace variable values line-by-line on a 3-element input before running tests.",
          category: "Concept",
        },
      ].slice(0, count),
      provider: "fallback",
    };
  }
}

// ─── 4. Code & Complexity Analyzer ────────────────────────────────────────────

export async function analyzeCodeComplexity(params: {
  code: string;
  language: string;
  goal?: string;
}): Promise<{
  analysis: GeneratedCodeAnalysis;
  provider: "gemini" | "openai" | "fallback";
}> {
  const systemPrompt = `You are a senior software engineer reviewing student code.
Return ONLY valid JSON:
{
  "timeComplexity": "e.g. O(n)",
  "spaceComplexity": "e.g. O(1)",
  "readabilityScore": 8,
  "summary": "2-3 sentence review of what the code does and its quality",
  "issues": ["Potential bug, edge case, or anti-pattern"],
  "optimizations": ["Actionable way to improve speed, memory, or clarity"],
  "refactoredHint": "Short guidance on a cleaner structure without giving away full homework solutions if unnecessary"
}`;

  try {
    const provider = getLLMProvider();
    const res = await provider.generate(
      systemPrompt,
      [
        {
          role: "user",
          content: `Analyze this ${params.language} code${params.goal ? ` (Goal: ${params.goal})` : ""}:\n\n\`\`\`${params.language}\n${params.code.slice(0, 6000)}\n\`\`\``,
        },
      ],
      { jsonMode: true }
    );
    const parsed = codeAnalysisSchema.parse(
      JSON.parse(stripJsonFences(res.rawText))
    );
    return {
      analysis: parsed,
      provider: provider.name === "openai" ? "openai" : "gemini",
    };
  } catch {
    const lines = params.code.split("\n").length;
    const hasNestedLoop =
      /for\s+[\s\S]*for\s+|while\s+[\s\S]*while\s+/.test(params.code);
    return {
      analysis: {
        timeComplexity: hasNestedLoop ? "O(n^2) (estimated)" : "O(n) (estimated)",
        spaceComplexity: "O(1) to O(n) (estimated)",
        readabilityScore: lines <= 40 ? 8 : 7,
        summary: `Static fallback analysis of your ${params.language} snippet (${lines} lines). Configure GEMINI_API_KEY in web/.env.local for deep AI code review.`,
        issues: [
          "Verify behavior on empty or null inputs.",
          hasNestedLoop
            ? "Nested loops detected — check if a hash map or two-pointer approach can reduce complexity."
            : "Check variable naming and function decomposition for clarity.",
        ],
        optimizations: [
          "Add early returns for invalid or trivial base cases.",
          "Extract repeated logic into a small, well-named helper function.",
        ],
        refactoredHint:
          "Keep each function focused on a single responsibility and document non-obvious invariants.",
      },
      provider: "fallback",
    };
  }
}
