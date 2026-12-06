# Socratic Tutor (LLM): Concepts From Zero (Zero to Hero)

> **Who this guide is for:** Beginners with no ML/AI background who want to understand **how CodeMentor's AI Socratic Tutor works**, **why it does NOT train its own LLM**, and **what concepts like tokens, prompts, temperature, and fine-tuning mean**.

---

## 1. First Distinction: Using an LLM vs. Training an LLM

This is the most important concept to explain in a project review or viva:

| Concept | What It Means | Does CodeMentor Do This? |
| :--- | :--- | :--- |
| **Inference (Prompting an API)** | Sending instructions + context to an already-trained model (like Google Gemini or OpenAI GPT) and receiving a reply. **Weights do not change.** | **Yes** — CodeMentor calls `gemini-2.5-flash` (default) or `gpt-4o-mini` via `services/llm/`. |
| **Training / Fine-Tuning** | Updating the neural network's internal weights using thousands of examples on GPUs. | **No** — CodeMentor does not train or host its own LLM weights. |

> **Real-Life Analogy:** Calling Gemini/OpenAI is like **hiring an experienced tutor and giving them a rulebook** (*"Only give hints, never give the full answer"*). Training a model from scratch would be like **raising and educating a tutor from birth**.

---

## 2. How an LLM Works (From Zero)

1. **Tokens, Not Words:** An LLM breaks text into small chunks called **tokens** (roughly ¾ of a word on average, or parts of code like `for`, `(`, `i`, `=`, `0`).
2. **Next-Token Prediction:** Under the hood, a Transformer neural network reads all previous tokens in the conversation and predicts the **most probable next token**, one token at a time, until the reply is complete.
3. **System Prompt vs. User Context:**
   - **System Prompt (`prompts/tutor.v1.ts`):** Hidden rules that tell the AI *who it is* (a Socratic coding tutor), *how to behave* (follow Hint Level 1, 2, or 3; never leak the full solution), and *what JSON format to return*.
   - **User Context (`services/tutor/context-builder.ts`):** The student's question, their current code, the exercise description, and the latest failed test case.

---

## 3. Small Example of Request-Time Parameters

CodeMentor does not have LLM training parameters (no epochs, batch size, or learning rate for the tutor). Instead, it uses **request-time generation settings**:

### A. Temperature (`0.4`)
Temperature controls how creative vs. predictable the next-token choices are:
- `temperature = 0.0`: Very deterministic, picks the single safest token every time.
- `temperature = 0.4` *(CodeMentor's setting)*: Balanced—focused and reliable for debugging, with slight natural phrasing variation.
- `temperature = 1.0+`: Very creative, higher risk of going off-topic or hallucinating.

### B. JSON Mode (`jsonMode: true`) + Zod Validation
Instead of letting the AI reply with free-form paragraphs, CodeMentor asks for **strict JSON** and validates it with Zod (`tutorStructuredResponseSchema`):

```json
{
  "mistakeCategory": "OFF_BY_ONE",
  "message": "Look at your loop condition `i <= arr.length`. What happens on the last iteration when `i` equals `arr.length`?",
  "hintLevel": 1,
  "conceptTags": ["arrays", "loop-bounds"],
  "confidence": 0.9
}
```

### C. Graduated Hint Ladder (L1 → L2 → L3)
- **Level 1 (Gentle Nudge):** Points to the area/line and asks one guiding question.
- **Level 2 (Targeted Hint):** Explains the likely misconception with at most a 1–3 line generic snippet.
- **Level 3 (Concept Explanation):** Explains the underlying concept using an unrelated ≤3-line worked example.

---

## 4. What If We Wanted to Train Our Own Tutor?

If CodeMentor later trained or fine-tuned its own open-weights model (for example, using **Supervised Fine-Tuning (SFT)** or **QLoRA**), it would need:
1. A curated, consented dataset of `(student_code, error, hint_level) → ideal_socratic_hint` pairs.
2. GPU training infrastructure (PyTorch / Hugging Face / LoRA adapters).
3. Automated evaluation comparing the fine-tuned model against `gemini-2.5-flash` on hint helpfulness and solution-leakage rate.

👉 **Next:** Read [02 — Complete Training Guide](./02-Complete-Training-Guide.md) to see CodeMentor's full runtime tutor pipeline, data storage, and how a future fine-tuning dataset and pipeline would be built.
