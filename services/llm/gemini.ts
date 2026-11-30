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
        const k = line.slice(0, eqIdx).trim();
        if (k !== key) continue;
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
    // Ignore file read errors and fall back to process.env only
  }
  return undefined;
}

export class GeminiProvider implements LLMProvider {
  name = "gemini";
  modelName: string;

  constructor() {
    this.modelName =
      process.env.GEMINI_MODEL ||
      readRootEnvValue("GEMINI_MODEL") ||
      "gemini-2.5-flash";
  }

  async generate(
    systemPrompt: string,
    messages: LLMChatMessage[],
    options?: { jsonMode?: boolean }
  ): Promise<LLMGenerateResult> {
    const apiKey =
      process.env.GEMINI_API_KEY || readRootEnvValue("GEMINI_API_KEY");
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.modelName}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: 0.4,
          ...(options?.jsonMode
            ? { responseMimeType: "application/json" }
            : {}),
        },
      }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(
        data?.error?.message || `Gemini API error (${res.status})`
      );
    }

    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const tokens =
      (data?.usageMetadata?.promptTokenCount ?? 0) +
      (data?.usageMetadata?.candidatesTokenCount ?? 0);

    return { rawText, tokens, modelName: this.modelName };
  }
}
