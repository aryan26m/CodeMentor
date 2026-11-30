import { z } from "zod";
import type { MistakeCategory } from "@/models/MistakeLog";

export const tutorStructuredResponseSchema = z.object({
  mistakeCategory: z
    .enum([
      "SYNTAX",
      "LOGIC",
      "CONCEPT_MISUNDERSTANDING",
      "EDGE_CASE",
      "PERFORMANCE",
      "INPUT_OUTPUT_FORMAT",
      "UNKNOWN",
    ])
    .default("UNKNOWN"),
  message: z.string().min(1),
  hintLevel: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  conceptTags: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1).default(0.8),
});

export type TutorStructuredResponse = z.infer<typeof tutorStructuredResponseSchema>;

export interface LLMGenerateResult {
  rawText: string;
  tokens: number;
  modelName: string;
}

export interface LLMChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LLMProvider {
  name: string;
  modelName: string;
  generate(
    systemPrompt: string,
    messages: LLMChatMessage[],
    options?: { jsonMode?: boolean }
  ): Promise<LLMGenerateResult>;
}

export type { MistakeCategory };
