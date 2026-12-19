import { FallbackLLMProvider } from "./fallback";
import { GeminiProvider } from "./gemini";
import { OpenAIProvider } from "./openai";
import type { LLMProvider } from "./types";

export function getLLMProvider(): LLMProvider {
  const provider = (process.env.LLM_PROVIDER || "gemini").toLowerCase();
  if (provider === "openai") {
    return new OpenAIProvider();
  }
  return new FallbackLLMProvider(new GeminiProvider());
}
