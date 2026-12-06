# Architecture Overview

CodeMentor separates **deterministic code grading** from **pedagogical AI assistance** and uses explicit rules for recommendations:

- **Deterministic Code Grading**: Correctness is not decided by an LLM. Learner code is sent to the configured external code-execution service (`EXECUTOR_URL`) and evaluated against test cases.
- **Socratic AI Tutor**: The tutor uses Gemini or OpenAI through `services/llm/`, validates structured responses, checks for solution leakage, and has a deterministic fallback. The leak checker is a safeguard, not a guarantee of zero leaks.
- **Transparent Recommendations**: Topic mastery and recommendations use inspectable rules (`rules/mastery.ts` and `rules/recommendations.ts`). Separately, the dashboard displays an experimental TypeScript struggle-risk model trained on generated synthetic data; it is not used to generate recommendations.

---

## High-Level System Architecture

```mermaid
flowchart LR
  User["Learner / Admin Browser"] --> NextApp["Next.js 16 App Router<br/>(UI + API Route Handlers)"]
  NextApp --> MW["middleware.ts<br/>(NextAuth JWT + Role Guard)"]
  NextApp --> DB["MongoDB / Mongoose<br/>(24 Models)"]
  NextApp --> Executor["Code Executor Service<br/>(EXECUTOR_URL /execute)"]
  NextApp --> LLM["LLM Provider Abstraction<br/>(Gemini / OpenAI / Fallback)"]
  NextApp --> Rules["Adaptive Engine<br/>(rules/mastery.ts & recommendations.ts)"]
  NextApp --> ML["Experimental Risk Predictor<br/>(TypeScript logistic regression; dashboard only)"]
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js `16.4.6` (App Router, Turbopack), React `19.3.0`, TypeScript `5` |
| Styling & UI | Tailwind CSS `4.3.3`, custom CSS design tokens (`styles/tokens.css`), `lucide-react`, `framer-motion`, `recharts`, `sonner`, `cmdk` |
| Code Editor | `@monaco-editor/react` (`python`, `javascript`, `cpp`, `java`) |
| Markdown & PDF | `react-markdown`, `remark-gfm`, `rehype-highlight`, `rehype-sanitize`, `jspdf` |
| Database | MongoDB with Mongoose `9.13.1` (cached connection in `lib/db.ts`) |
| Authentication | NextAuth `4.24.15` (JWT strategy, Credentials + optional Google OAuth) |
| Validation | Zod `4.6.7` |
| AI / LLM | Pluggable `LLMProvider` (`services/llm/`): Google Gemini or OpenAI, with deterministic fallbacks |
| ML experiment | TypeScript binary logistic regression (`ml/`), trained on generated synthetic data and surfaced on the learner dashboard |
| Testing | Vitest `3.2.7` (unit/API), Playwright `1.65.1` (E2E) |

---

## Core Subsystems

### 1. Authentication & Authorization (`lib/auth.ts`, `middleware.ts`, `lib/admin-guard.ts`)
- **Session Strategy**: NextAuth JWT (`maxAge: 7 days`) storing `id`, `role` (`LEARNER` | `ADMIN`), `plan` (`FREE` | `PRO` | `INSTITUTION`), and `preferredLanguage`.
- **Providers**:
  - **Credentials**: Email + `bcryptjs` password verification, rate-limited (`10` attempts per `15` minutes per email).
  - **Google OAuth**: Enabled automatically when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured; auto-provisions new users as `LEARNER` on `FREE` plan.
- **Route Protection**: `middleware.ts` protects `/dashboard`, `/profile`, `/practice`, `/tutor`, `/recommendations`, `/classrooms`, `/certificates`, `/admin`, and `/api/admin/*`. Admin routes require `token.role === "ADMIN"`.

### 2. Code Execution & Grading (`services/executor-client.ts`, `app/api/submissions/*`)
- Supports **Run** (`/api/submissions/run`) and **Submit** (`/api/submissions/submit`) modes for `python`, `javascript`, `cpp`, and `java`.
- `runInExecutor()` posts `{ language, sourceCode, tests, limits }` to `${EXECUTOR_URL}/execute` with an optional `x-executor-secret` header.
- Hidden test case outputs (`stdout`, `stderr`, `expectedOutput`) are stripped by `maskHiddenResults()` before returning results to the client.
- On `SUBMIT`, `updateProgressAfterSubmission()` in `services/progress-service.ts` updates the learner's daily streak, recomputes `TopicMastery`, and awards eligible badges (`FIRST_SOLVE`, `STREAK_7`, `EXERCISES_10`, `TOPIC_MASTER`).

### 3. Socratic AI Tutor & Leak Prevention (`services/tutor/`, `prompts/tutor.v1.ts`)

```mermaid
sequenceDiagram
  participant L as Learner
  participant API as POST /api/tutor/chat
  participant TS as tutor-service.ts
  participant LLM as Gemini / OpenAI
  participant LC as leak-checker.ts
  participant DB as MongoDB

  L->>API: Question + Code + Hint Level (1|2|3)
  API->>API: Rate limit & FREE daily quota check
  API->>TS: generateTutorReply()
  TS->>DB: Load Exercise (+referenceSolution), Lesson, Last Failed Test, History
  TS->>LLM: System prompt (tutor.v1) + untrusted-tagged context
  LLM-->>TS: Structured JSON response
  TS->>LC: checkSolutionLeak(message, referenceSolution)
  alt Solution Leak Detected
    TS->>LLM: Retry with stricterNoLeak=true (0 multi-line code blocks)
    TS->>LC: Re-check response
  end
  TS->>DB: Save AIInteraction, TutorConversation, MistakeLog, TopicMastery.hintsUsed
  TS-->>API: Structured reply + interactionId
```

- **Hint Ladder**:
  - `L1` (Gentle Nudge): Points to the general area/line and asks one guiding question.
  - `L2` (Targeted Hint): Explains the likely misconception with at most a 1–3 line generic snippet.
  - `L3` (Concept Explanation): Explains the underlying concept using an unrelated ≤3-line worked example.
- **Leak Checker (`services/tutor/leak-checker.ts`)**: Heuristically flags long code blocks or high token similarity to the exercise's reference solution; it reduces risk but cannot guarantee that no response reveals a solution.
- **Resilience**: If the LLM provider is unconfigured or fails, `buildFallbackResponse()` returns a deterministic debugging checklist.

### 4. AI Study Hub (`services/study/study-service.ts`, `app/api/study/*`)
Provides four study tools backed by the configured `LLMProvider` (each with a deterministic offline fallback):
- **Lecture Notes Generator**: Generates structured summary, key concepts, code examples, common pitfalls, and quick takeaways; persisted in `LectureNote`.
- **Quiz Generator**: Creates 3–10 MCQs at `BEGINNER`/`INTERMEDIATE`/`ADVANCED` difficulty; attempts and scores are saved in `QuizAttempt`.
- **Flashcards Generator**: Produces 3–12 active-recall flashcards (`Concept`, `Syntax`, `Complexity`, `Pitfall`).
- **Code & Complexity Analyzer**: Estimates time/space complexity, readability score (`1–10`), issues, optimizations, and refactoring hints.

### 5. Adaptive Mastery & Recommendation Engine (`rules/mastery.ts`, `rules/recommendations.ts`)

**Topic Mastery Score (`0–100`)**:
$$\text{mastery} = 100 \times \left(0.50 \cdot \text{accuracy} + 0.20 \cdot \text{firstTryRate} + 0.15 \cdot (1 - \text{normalizedHintUsage}) + 0.15 \cdot \text{timeEfficiency}\right)$$
- `normalizedHintUsage = min(1, hintsUsed / max(1, attempts * 3))`
- `timeEfficiency`: `1.0` if `activeSeconds <= 300`, otherwise `max(0.2, min(1, 300 / activeSeconds))`.

**Rule-Based Recommendations** (`evaluateRecommendationRules`):
Produces up to 8 prioritized, explainable recommendations (`reasonText` + `href`):
1. `PLACEMENT_QUIZ` (Priority 100): New learners.
2. `STREAK_WARMUP` (Priority 95): Inactive `3+` days.
3. `PREREQUISITE_LESSON` (90) / `EASIER_EXERCISE` (88): `3+` failed attempts on an exercise.
4. `TARGETED_MINI_LESSON` (85): Same `MistakeLog` category `>= 3` times in a topic.
5. `REVISION_LESSON` (80) / `EASIER_EXERCISE` (78): `masteryScore < 40`.
6. `HARDER_EXERCISE` (70) / `NEXT_TOPIC` (68): `masteryScore >= 80`.
