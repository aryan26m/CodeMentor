# Future Scope

This is a **proposed roadmap** of upcoming work beyond the current build. The current product already includes the Decision Tree Suggestion Engine (`new-ml/suggestion-tree/`), curated DSA sheets with an in-app Monaco workspace, automated error classification, an API-based Socratic tutor (with Gemini → Groq → NVIDIA fallback), and AI-generated study tools.

| Proposed addition | Student value | Suggested scope |
| :--- | :--- | :--- |
| **Custom Fine-Tuned Socratic Tutor Model (Replacing Paid LLM APIs)** | Zero per-token API cost, better privacy, and strict Socratic hints with lower solution leakage | Collect anonymized, high-rated `(code, failedTest, hintLevel, reply)` pairs from `AIInteraction`, fine-tune an open-weights coding model (e.g., Qwen-2.5-Coder / Llama-3.1-8B) using **LoRA / QLoRA**, validate JSON pass rate & leak rate, and serve it behind the existing `LLMProvider` interface (`LocalVllmProvider`) to replace paid Gemini/Groq/NVIDIA APIs |
| Evidence-based learning support | More relevant help validated on real outcomes | Retrain the Decision Tree (`new-ml/suggestion-tree/`) on consented real learner outcomes from `DsaSuggestionFeedback` |
| Adaptive tutor hints | Hints better matched to a learner's current need | Use feedback and learning outcomes to evaluate hint-level selection; consider a contextual bandit only after collecting suitable data |
| Mistake and bug localization | Faster understanding of recurring errors and where they occur | Classify submission errors and highlight likely lines; compare against tutor-only feedback |
| Classroom code similarity | Fairer review of potentially copied work | Compare code structure and behavior, then provide teacher-facing review signals rather than automatic misconduct decisions |
| Spaced-repetition review | Timely practice of concepts that are fading | Track recall and schedule existing flashcards; evaluate retention and learner workload |
| Visual and collaborative practice | More support for debugging and peer learning | Add step-by-step execution views, then explore live shared coding if classroom demand justifies it |
| Richer projects and content | Practice closer to real software work | Add multi-file assessments and video-to-notes/quiz workflows with clear test and content-quality checks |
| Career and community practice | Practice interviews, compete with peers, and showcase completed work | Explore voice-based mock interviews, timed contests, and an opt-in GitHub portfolio |

## Improvement scope and sequence

1. **Build trustworthy measurement:** Define student-centered outcomes; obtain appropriate consent; minimize and protect data; evaluate on learners or later time periods not used for development.
2. **Improve learning quality:** Review tutor correctness, hint usefulness, answer leakage, and content quality. Measure outcomes such as concept retention and successful independent problem solving.
3. **Add features incrementally:** Pilot the highest-value student and teacher requests, make automated signals explainable, and keep educators in control of consequential decisions.
4. **Strengthen delivery:** Plan for accessibility, privacy, abuse prevention, latency, operating cost, and maintainability before adding real-time services or model hosting.

No new ML model or product feature should be presented as implemented until its code, evaluation, and safeguards are in place.
