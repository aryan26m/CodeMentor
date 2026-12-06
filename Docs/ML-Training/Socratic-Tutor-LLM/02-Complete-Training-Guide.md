# Socratic Tutor (LLM): Complete Training & Pipeline Guide

> **What this guide covers:** How CodeMentor's Socratic AI Tutor works in production (**inputs, prompt pipeline, leak-checker safeguard, structured output, and database logging**), plus a **complete roadmap for how you could train/fine-tune a custom tutor model** in the future.

---

## 1. Current Tutor Architecture (Prompt-Based Inference)

CodeMentor does **not** run a custom training loop for the Socratic Tutor. Instead, `services/tutor/tutor-service.ts` orchestrates a structured inference pipeline around `GeminiProvider` (`gemini-2.5-flash`) or `OpenAIProvider` (`gpt-4o-mini`):

```mermaid
sequenceDiagram
  participant S as Student
  participant API as POST /api/tutor/chat
  participant TS as tutor-service.ts
  participant LLM as Gemini / OpenAI (temp=0.4)
  participant LC as leak-checker.ts
  participant DB as MongoDB

  S->>API: Question + Code + Hint Level (1, 2, or 3)
  API->>TS: generateTutorReply()
  TS->>DB: Load Exercise (+referenceSolution), Lesson, Last Failed Test, History
  TS->>LLM: System Prompt (tutor.v1) + Context (JSON mode)
  LLM-->>TS: Structured JSON Reply
  TS->>LC: checkSolutionLeak(reply, referenceSolution)
  alt Solution Leak Flagged
    TS->>LLM: Retry with stricterNoLeak=true
  end
  TS->>DB: Save AIInteraction, TutorConversation, MistakeLog
  TS-->>S: Validated Hint + interactionId
```

---

## 2. Inputs, Settings, and Output

### A. Inputs Sent to the Model
| Input | Source | Purpose |
| :--- | :--- | :--- |
| `hintLevel` (`1 \| 2 \| 3`) | Student UI | Controls how direct the hint should be |
| `learnerCode` & `language` | Monaco Editor | Shows what the student actually wrote |
| `exerciseTitle` & `description` | `Exercise` model | Gives problem requirements |
| `failedTest` | Latest `Submission` | Shows expected vs. actual output or `stderr` |
| `lessonExcerpt` | `Lesson` model | Aligns hint terminology with the course |
| `recentHistory` | `TutorConversation` | Keeps multi-turn context |

### B. Request-Time Configuration (`services/llm/`)
- **Default Provider:** Google Gemini (`gemini-2.5-flash` unless `GEMINI_MODEL` is set)
- **Optional Provider:** OpenAI (`gpt-4o-mini` when `LLM_PROVIDER=openai`)
- **Temperature:** `0.4`
- **Output Format:** `jsonMode: true` validated with `tutorStructuredResponseSchema` (Zod)
- **Offline Fallback:** If no API key is configured or the provider fails, `buildFallbackResponse()` returns a deterministic debugging checklist so the app never crashes.

### C. Output & Database Storage
Every successful or fallback reply returns:
- `mistakeCategory` (e.g., `SYNTAX`, `LOGIC`, `OFF_BY_ONE`, `EDGE_CASE`, `COMPLEXITY`, `UNKNOWN`)
- `message` (the Socratic hint)
- `hintLevel` (`1`, `2`, or `3`)
- `conceptTags` (e.g., `["loops", "arrays"]`)
- `confidence` (`0.0` – `1.0`)

These are saved in MongoDB (`AIInteraction`, `TutorConversation`, `MistakeLog`, and `TopicMastery.hintsUsed`) and can be rated by students via `POST /api/tutor/rate`.

---

## 3. Guardrails: Solution-Leak Prevention (`services/tutor/leak-checker.ts`)

Because LLMs naturally try to be helpful by writing full code, CodeMentor runs a heuristic `checkSolutionLeak()` check against the exercise's `referenceSolution`:
- Flags multi-line code blocks or high token overlap with the reference solution.
- If flagged, `tutor-service.ts` automatically retries once with `stricterNoLeak = true` (forbidding multi-line code blocks).
- *Note:* Heuristic leak checking reduces accidental answer-giving, but is a safeguard rather than a 100% mathematical guarantee.

---

## 4. How We Could Train / Fine-Tune Our Own Tutor Model (Future Guide)

If you want to extend this final-year project into **actual LLM fine-tuning**, here is the exact 5-step pipeline you would build:

1. **Collect & Anonymize Dataset:** Export consented `(exerciseDescription, learnerCode, failedTest, hintLevel)` inputs paired with highly-rated tutor responses (`POST /api/tutor/rate`) from `AIInteraction`, removing any PII.
2. **Format as Instruction/Chat JSONL:** Convert each example into `{ "messages": [system, user, assistant] }` format, ensuring every `assistant` example strictly follows the Socratic JSON schema without leaking solutions.
3. **Train With LoRA / QLoRA:** Fine-tune an open-weights coding model (e.g., Qwen-2.5-Coder or Llama-3.1-8B) using Parameter-Efficient Fine-Tuning (PEFT / QLoRA) so it runs on a single consumer/cloud GPU.
4. **Evaluate Against Baseline:** Measure:
   - **JSON Schema Pass Rate** (% of replies that parse cleanly)
   - **Solution-Leak Rate** (% flagged by `leak-checker.ts` + human review)
   - **Pedagogical Quality** (human/educator rating of hint usefulness)
5. **Serve Behind `LLMProvider`:** Add a new provider class in `services/llm/` (e.g., `LocalVllmProvider`) implementing the same `LLMProvider` interface—zero changes needed in `tutor-service.ts`!

---

## 5. Further Improvements & Add-ons

- **Adaptive Hint-Level Selection:** Use past mistake history and rating feedback to suggest whether a student needs Level 1 vs. Level 2 automatically.
- **Line-Level Bug Localization:** Highlight the exact line in Monaco Editor alongside the Socratic question.
- **Automated Tutor Evaluation Suite:** Run a regression test suite of 50+ common student bugs whenever `prompts/tutor.v1.ts` is updated.
- See [Future Scope](../../Future-Addons/01-Future-Scope.md) for more proposed add-ons.
