import type { LLMChatMessage, LLMGenerateResult, LLMProvider } from "./types";

export class OpenAIProvider implements LLMProvider {
  name = "openai";
  modelName: string;

  constructor() {
    this.modelName = process.env.OPENAI_MODEL || "gpt-4o-mini";
  }

  async generate(
    systemPrompt: string,
    messages: LLMChatMessage[],
    options?: { jsonMode?: boolean }
  ): Promise<LLMGenerateResult> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: this.modelName,
        temperature: 0.4,
        ...(options?.jsonMode
          ? { response_format: { type: "json_object" } }
          : {}),
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(
        data?.error?.message || `OpenAI API error (${res.status})`
      );
    }

    const rawText = data?.choices?.[0]?.message?.content ?? "";
    const tokens = data?.usage?.total_tokens ?? 0;

    return { rawText, tokens, modelName: this.modelName };
  }
}
