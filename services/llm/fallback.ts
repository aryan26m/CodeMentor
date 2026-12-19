import fs from "node:fs";
import path from "node:path";
import type { LLMChatMessage, LLMGenerateResult, LLMProvider } from "./types";

function readRootEnvValue(key: string): string | undefined {
  if (process.env.VITEST || process.env.NODE_ENV === "test") {
    return undefined;
  }
  try {
    const candidates = [
      path.resolve(process.cwd(), ".env"),
      path.resolve(process.cwd(), "..", ".env"),
    ];
    for (const filePath of candidates) {
      if (!fs.existsSync(filePath)) continue;
      const content = fs.readFileSync(filePath, "utf8");
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eqIdx = line.indexOf("=");
        if (eqIdx === -1) continue;
        if (line.slice(0, eqIdx).trim() !== key) continue;
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1).trim();
        }
        if (val) return val;
      }
    }
  } catch {
    // Ignore file read errors
  }
  return undefined;
}

function getEnv(key: string): string | undefined {
  return process.env[key] || readRootEnvValue(key);
}

async function callOpenAICompatible(
  endpoint: string,
  apiKey: string,
  modelName: string,
  systemPrompt: string,
  messages: LLMChatMessage[],
  options?: { jsonMode?: boolean }
): Promise<LLMGenerateResult> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      ...(options?.jsonMode ? { response_format: { type: "json_object" } } : {}),
    }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error?.message || `LLM API error (${res.status}) for ${modelName}`);
  }

  const rawText = data?.choices?.[0]?.message?.content ?? "";
  const tokens =
    (data?.usage?.prompt_tokens ?? 0) + (data?.usage?.completion_tokens ?? 0);
  return { rawText, tokens, modelName };
}

export const FALLBACK_GROQ_MODEL = "qwen/qwen3.8-27b";
export const FALLBACK_NVIDIA_MODELS = [
  "nvidia/nemotron-3.5-lightning-30b-a3b",
  "nvidia/nemotron-3.5-super-vl-120b-a12b",
] as const;

export class FallbackLLMProvider implements LLMProvider {
  name = "gemini-with-fallback";
  modelName: string;
  private primary: LLMProvider;

  constructor(primary: LLMProvider) {
    this.primary = primary;
    this.modelName = primary.modelName;
  }

  async generate(
    systemPrompt: string,
    messages: LLMChatMessage[],
    options?: { jsonMode?: boolean }
  ): Promise<LLMGenerateResult> {
    const errors: string[] = [];

    // 1. Try primary provider (Gemini)
    try {
      return await this.primary.generate(systemPrompt, messages, options);
    } catch (err) {
      errors.push(`${this.primary.name}(${this.primary.modelName}): ${(err as Error).message}`);
    }

    // 2. Fallback: Groq
    const groqKey = getEnv("GROQ_API_KEY");
    if (groqKey) {
      try {
        return await callOpenAICompatible(
          "https://api.groq.com/openai/v1/chat/completions",
          groqKey,
          FALLBACK_GROQ_MODEL,
          systemPrompt,
          messages,
          options
        );
      } catch (err) {
        errors.push(`groq(${FALLBACK_GROQ_MODEL}): ${(err as Error).message}`);
      }
    }

    // 3. Fallback: NVIDIA NIM models (in order)
    const nvidiaKey = getEnv("NVIDIA_API_KEY");
    if (nvidiaKey) {
      for (const model of FALLBACK_NVIDIA_MODELS) {
        try {
          return await callOpenAICompatible(
            "https://integrate.api.nvidia.com/v1/chat/completions",
            nvidiaKey,
            model,
            systemPrompt,
            messages,
            options
          );
        } catch (err) {
          errors.push(`nvidia(${model}): ${(err as Error).message}`);
        }
      }
    }

    throw new Error(`All LLM providers failed: ${errors.join(" | ")}`);
  }
}
