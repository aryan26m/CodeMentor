# CodeMentor AI — Adaptive AI Programming Learning Platform

**Project Progress Report**

---

## Cover Page

| Field | Details |
| :--- | :--- |
| **Department** | Department of Computer Science & Engineering |
| **College / Institution** | `[Insert College Name]` |
| **Academic Session** | 2026 – 2027 |
| **Project Title** | **CodeMentor AI: Adaptive AI Programming Learning Platform with Decision Tree Suggestion Engine** |
| **Degree** | Bachelor of Technology (B.Tech) in Computer Science & Engineering |
| **Submitted By** | Ashutosh Maurya `[Insert Roll No. / Team Members]` |
| **Guided By** | `[Insert Guide Name & Designation]` |
| **Submission Date** | December 2026 |

---

## Abstract

Programming learners frequently struggle not due to a lack of online problems, but because static question lists fail to adapt to **individual skill levels, repeated mistake patterns, and solving speed**. Existing platforms display problems in a fixed sequence without explaining *why* a learner should read notes, step down to an easier prerequisite, optimize a slow solution, or revise an older concept.

**CodeMentor AI** is a full-stack AI Programming Learning Platform built with **Next.js 16 (App Router), TypeScript, React 19, MongoDB Atlas, Monaco Code Editor**, and an interpretable **CART Decision Tree Suggestion Engine** (`new-ml/suggestion-tree/`). The platform unifies **1,607 deduplicated Data Structures & Algorithms (DSA) and programming-language problems** (sourced from curated Striver SDE, Love Babbar, Striver DP, and Striver A2Z sheets alongside open-source repositories) with **60 language-aware concept notes**. Learners solve problems directly inside the platform's in-app coding workspace (`/dsa-practice/[slug]`), which automatically captures real elapsed solving time, hint counts, verdicts, and classified error types (`SYNTAX`, `RUNTIME_ERROR`, `TLE_COMPLEXITY`, `LOGIC_EDGE_CASE`, `WRONG_APPROACH`). A **15-feature CART Decision Tree (Gini Impurity)** trained on **1,200 scenarios** achieves **93.42% test accuracy** and **93.40% Macro F1**, recommending one of six actionable strategies—including a **Dynamic Remedial Detour Pack** when a learner is stuck and **same-type reinforcement** when a learner takes 3×–4× longer than their skill-adjusted expected time. A resilient multi-provider LLM fallback chain (**Gemini 2.5 Flash → Groq → NVIDIA NIM**) powers problem generation, code evaluation, the Socratic AI Tutor, and the AI Study Hub.

**Keywords:** Adaptive Learning, Decision Tree (CART), Gini Impurity, Data Structures & Algorithms, Automated Error Classification, Next.js, MongoDB Atlas, Multi-LLM Fallback, Monaco Editor, Spaced Repetition.

---

## Table of Contents

- [Cover Page](#cover-page)
- [Abstract](#abstract)
- [List of Abbreviations](#list-of-abbreviations)
- [List of Symbols](#list-of-symbols)
- [List of Figures](#list-of-figures)
- [List of Tables](#list-of-tables)
- [1. Introduction](#1-introduction)
- [2. Problem Statement and Objectives](#2-problem-statement-and-objectives)
- [3. Existing and Proposed System](#3-existing-and-proposed-system)
- [4. System Requirements and Architecture](#4-system-requirements-and-architecture)
- [5. Core Feature and AI Workflow](#5-core-feature-and-ai-workflow)
- [6. Technologies and Tools Used](#6-technologies-and-tools-used)
- [7. Work Completed So Far](#7-work-completed-so-far)
- [8. Backend API Functionality and Integration](#8-backend-api-functionality-and-integration)
- [9. Testing, Challenges, Remaining Work and Gantt Chart](#9-testing-challenges-remaining-work-and-gantt-chart)
- [10. Conclusion and References](#10-conclusion-and-references)

---

## List of Abbreviations

| Abbreviation | Full Form |
| :--- | :--- |
| **AI** | Artificial Intelligence |
| **API** | Application Programming Interface |
| **CART** | Classification and Regression Trees |
| **CSS** | Cascading Style Sheets |
| **CSV** | Comma-Separated Values |
| **DP** | Dynamic Programming |
| **DSA** | Data Structures and Algorithms |
| **F1** | F1-Score (Harmonic Mean of Precision and Recall) |
| **FR / NFR** | Functional Requirement / Non-Functional Requirement |
| **JSON** | JavaScript Object Notation |
| **JWT** | JSON Web Token |
| **LLM** | Large Language Model |
| **MCQ** | Multiple-Choice Question |
| **ODM** | Object Data Modeling (Mongoose) |
| **PDF** | Portable Document Format |
| **REST** | Representational State Transfer |
| **SDE** | Software Development Engineer |
| **SSR** | Server-Side Rendering |
| **TLE** | Time Limit Exceeded |
| **UI / UX** | User Interface / User Experience |
| **WCAG** | Web Content Accessibility Guidelines |

---

## List of Symbols

| Symbol | Meaning |
| :--- | :--- |
| $G$ | Gini Impurity of a Decision Tree node ($G = 1 - \sum_{i=1}^{C} p_i^2$) |
| $C$ | Total number of output action classes ($C = 6$) |
| $p_i$ | Proportion of samples belonging to action class $i$ in a node |
| $\text{timeRatio}$ | Ratio of actual solving time to skill-adjusted expected time ($\text{actualMinutes} / \text{expectedMinutes}$) |
| $O(n), O(\log n), O(n^2)$ | Asymptotic time complexity notation |
| $TP, TN, FP, FN$ | True Positive, True Negative, False Positive, False Negative |

---

## List of Figures

- **Figure 4.1:** Layered System Architecture of CodeMentor AI
- **Figure 5.1:** Decision Tree Suggestion Engine & In-App Coding Workspace Workflow
- **Figure 5.2:** Multi-Provider LLM Fallback & Study Hub Workflow
- **Figure 7.1:** Frontend Component Interaction & Navigation Flow
- **Figure 9.1:** Project Progress Gantt Chart (September 2026 – April 2027)

---

## List of Tables

- **Table 4.1:** Functional Requirements
- **Table 4.2:** Skill-Adjusted Expected Solving Time Matrix
- **Table 5.1:** Input Features of the CART Decision Tree (15 Parameters)
- **Table 5.2:** Decision Tree Output Action Classes
- **Table 6.1:** Software Technologies and Tools Used
- **Table 7.1:** Frontend Development Progress
- **Table 8.1:** Backend API Specification
- **Table 8.2:** Integration Implementation Status
- **Table 9.1:** Testing Summary
- **Table 9.2:** Project Schedule Summary (Sep–Apr)

---

## 1. Introduction

### 1.1 Introduction
Learning programming and Data Structures & Algorithms (DSA) requires continuous practice, timely feedback on errors, structured concept revision, and appropriately paced difficulty progression. **CodeMentor AI** is an integrated web platform that combines curated DSA sheets, language-specific concept notes, an in-app Monaco coding workspace, a multi-provider AI Tutor & Study Hub, and an **explainable Decision Tree Suggestion Engine** (`new-ml/suggestion-tree/`).

Rather than redirecting students to external websites where mistakes and solving time cannot be observed, CodeMentor AI keeps the learner **entirely within the platform**, turning every Run, Submit, Hint request, and elapsed minute into actionable pedagogical guidance.

### 1.2 Motivation
- **Information overload:** Beginners face thousands of unranked problems without knowing which sheet or topic to start from.
- **Blind error repetition:** Students repeatedly hit the same mistake (e.g., `SYNTAX`, `TLE_COMPLEXITY`, or `LOGIC_EDGE_CASE`) without being directed to the exact concept note or a targeted reinforcement problem.
- **Ignored solving speed:** Passing a problem in 4× the expected time signals weak mastery, yet traditional judges simply mark it "Solved" and push the student to a harder problem.
- **Need for transparent AI:** Black-box recommendations confuse students; an interpretable Decision Tree exposes the exact reasoning path behind every suggestion.

### 1.3 Scope of the Project
The current scope covers:
1. Personalized **first-login multi-step onboarding** (`/onboarding`) capturing learner role, skill level, goal, language, and daily target.
2. Unified **DSA & Language Practice Explorer** (`/dsa-practice`) with Striver SDE, Love Babbar, Striver DP, Striver A2Z, and Language Core sheets.
3. **In-app Monaco Coding Workspace** (`/dsa-practice/[slug]`) supporting Python 3, C++ 17, and JavaScript with visible/hidden test cases, live timer, reference solutions, and language-aware notes.
4. **CART Decision Tree Suggestion Engine** (`new-ml/suggestion-tree/`) with automatic error classification and **Dynamic Remedial Detour Packs**.
5. **AI Study Hub** (`/study`) generating structured lecture notes (Markdown/PDF export), MCQs, flashcards, and code complexity analysis via a resilient **Gemini → Groq → NVIDIA** fallback chain.
6. Unified **60-30-10 Warm Beige & Espresso Editorial UI** supporting both Light and Dark themes.

---

## 2. Problem Statement and Objectives

### 2.1 Problem Statement
Conventional coding practice platforms present static problem sheets and binary pass/fail verdicts. They do not adapt dynamically when a learner:
1. Makes the **same category of error** repeatedly across attempts.
2. Gets stuck on a sheet problem and needs a **structured remedial detour** (easier foundation problems, targeted notes, hints, and course links).
3. Solves a problem correctly but takes **3×–4× longer** than expected for their skill level.
4. Switches between **Practice**, **Revision**, and **Interview Prep** modes across multiple programming languages.

### 2.2 Objectives
1. **Unify curated DSA sheets and open-source problem pools** into a deduplicated MongoDB catalog (`DsaQuestion`, `DsaNote`).
2. **Build an interpretable CART Decision Tree** (`new-ml/suggestion-tree/`) trained on 15 learner, speed, mastery, and error features to predict the optimal next learning action.
3. **Implement automatic error classification** (`lib/error-classifier.ts`) mapping verdicts and stderr messages into structured error categories with tie-breaking.
4. **Keep learners inside the platform** via an in-app Monaco editor workspace (`/dsa-practice/[slug]`) that records real solving time, hints, and attempts.
5. **Deliver resilient AI assistance** using a multi-provider LLM fallback chain (Gemini 2.5 Flash → Groq → NVIDIA NIM).
6. **Design a calm, accessible UI/UX** following 60-30-10 color theory in both Light (Warm Beige) and Dark (Espresso & Sand) modes.

---

## 3. Existing and Proposed System

### 3.1 Existing System
Typical learning workflows rely on static spreadsheets (e.g., PDFs or web checklists of Striver SDE / Love Babbar sheets) paired with external judge sites. Study notes, AI tutoring, and code execution are fragmented across separate tabs and tools.

### 3.2 Limitations of Existing System
- **No real-time mistake tracking** across external problem sites.
- **No skill-adjusted pacing:** A beginner taking 40 minutes on an Easy problem is judged identically to an advanced learner.
- **Static ordering:** Stuck learners are forced to either skip problems or hunt manually for prerequisites.
- **Opaque AI advice:** Generic chatbot prompts lack context on recent failures, time ratio, or sheet progress.
- **Single-provider fragility:** Apps relying on one LLM API fail whenever quotas or rate limits trigger.

### 3.3 Proposed System
CodeMentor AI integrates **curated sheets, an in-app coding workspace, automated error classification, a trained Decision Tree Suggestion Engine, and a multi-LLM Study Hub** into one cohesive Next.js + MongoDB platform.

### 3.4 Advantages
- **100% Explainable ML Decisions:** Every suggestion displays the exact Decision Tree path.
- **Zero Python Runtime in Production:** Trained tree weights export to `trained-tree.json` for `< 0.1 ms` inference inside Next.js.
- **Real In-App Telemetry:** Timer, hints, verdicts, and repeated errors are captured directly in `/dsa-practice/[slug]`.
- **High Availability:** Automatic LLM fallback prevents downtime when a single API hits rate limits.
- **Beginner-First UX:** Onboarding aligns dashboard goals and sorts `EASY` problems first for beginners.

---

## 4. System Requirements and Architecture

### 4.1 Functional Requirements

| ID | Requirement | Description |
| :--- | :--- | :--- |
| **FR-01** | Authentication & First-Login Onboarding | Users register (without upfront language selection) and complete a 4-step `/onboarding` wizard on first login to configure role, skill level, goal, language, and daily target. |
| **FR-02** | Curated Sheet & Topic Catalog | Deduplicated browsing/filtering of 1,607 questions across Striver SDE, Love Babbar, DP, A2Z, and Language Core tracks, plus topic and difficulty pills. |
| **FR-03** | In-App Coding Workspace | `/dsa-practice/[slug]` renders problem statements (Markdown), examples, constraints, language notes, reference code, Monaco editor, live timer, and visible/hidden test cases. |
| **FR-04** | Automated Error Classification | Classifies code evaluation verdicts/stderr into `SYNTAX`, `RUNTIME_ERROR`, `TLE_COMPLEXITY`, `LOGIC_EDGE_CASE`, or `WRONG_APPROACH`. |
| **FR-05** | Decision Tree Suggestion Engine | Evaluates 15 learner parameters to predict one of 6 next actions and returns the human-readable decision path. |
| **FR-06** | Dynamic Remedial Detour Pack | Inserts 1–2 easier foundation questions, language notes, targeted hints, and matched existing CodeMentor courses into `RemedialQueue` when stuck. |
| **FR-07** | Multi-Provider AI Study Hub | Generates structured lecture notes (copy, `.md`, PDF export), MCQs, flashcards, and Big-O code analysis with automatic LLM fallback. |
| **FR-08** | Feedback Logging for Retraining | Persists suggestion outcomes, `timeRatio`, `hintsUsed`, and `mastered` status to `DsaSuggestionFeedback`. |

### 4.2 Non-Functional Requirements
- **Performance:** Local Decision Tree inference in `< 0.1 ms`; MongoDB-backed catalog queries with local JSON fallback.
- **Reliability:** Multi-LLM failover chain (`Gemini → Groq → NVIDIA`) and cached problem packs.
- **Usability & Accessibility:** WCAG AA contrast (`≥ 4.5:1`), keyboard-friendly navigation, single-line Navbar, and React 19-safe Light/Dark theme switching.
- **Security:** `bcryptjs` password hashing, NextAuth JWT sessions with `NEXTAUTH_SECRET`, Zod schema validation, and rate limiting on API routes.
- **Maintainability:** Modular TypeScript architecture separating `models/`, `lib/`, `services/llm/`, `new-ml/suggestion-tree/`, and `app/`.

### 4.3 System Architecture

```mermaid
flowchart TB
  subgraph Client["Presentation Layer (Next.js 16 + React 19)"]
    UI1["/onboarding & /dashboard"]
    UI2["/dsa-practice (Explorer + ML Mentor)"]
    UI3["/dsa-practice/[slug] (Monaco Workspace)"]
    UI4["/study (Notes, Quiz, Flashcards, Analyzer)"]
  end

  subgraph API["Application / API Layer (App Router Route Handlers)"]
    A1["/api/profile/onboarding & /api/dashboard/learner"]
    A2["/api/dsa/questions, /suggest, /feedback"]
    A3["/api/dsa/question/[slug] & /evaluate"]
    A4["/api/study/* & /api/tutor/*"]
  end

  subgraph Core["Core Logic & ML Engine"]
    C1["lib/error-classifier.ts"]
    C2["new-ml/suggestion-tree/ (CART Decision Tree)"]
    C3["lib/dsa-suggester.ts (Ranker & Detour Pack)"]
    C4["services/llm/fallback.ts (Gemini -> Groq -> NVIDIA)"]
  end

  subgraph Data["Data & Knowledge Layer"]
    D1["MongoDB Atlas (User, DsaQuestion, DsaNote, RemedialQueue, Feedback)"]
    D2[".agent/DSA-SHEETS (284 files) & .agent/dsa-repos (10 repos)"]
  end

  Client --> API
  API --> Core
  Core --> Data
```
*Figure 4.1: Layered System Architecture of CodeMentor AI.*

#### Skill-Adjusted Expected Solving Time Matrix

| Skill Level | `EASY` | `MEDIUM` | `HARD` |
| :--- | :---: | :---: | :---: |
| **`BEGINNER`** | 40 min | 65 min | 90 min |
| **`INTERMEDIATE`** | 25 min | 40 min | 60 min |
| **`ADVANCED`** | 15 min | 25 min | 45 min |

*Table 4.2: Skill-adjusted `expectedMinutes(skillLevel, difficulty)` baseline used to compute `timeRatio`.*

---

## 5. Core Feature and AI Workflow

### 5.1 Decision Tree Suggestion Engine (`new-ml/suggestion-tree/`)

The core intelligence of CodeMentor AI is a **CART Decision Tree Classifier (Gini Impurity)** trained on **1,200 labeled scenarios** (957 train / 243 test, stratified 80/20 split, `maxDepth = 6`, `minSamplesSplit = 8`, 4% label noise for generalization).

- **Test Accuracy:** **93.42%**
- **Macro F1-Score:** **93.40%**

| Category | Feature Name | Range / Values |
| :--- | :--- | :--- |
| **Profile & Context** | `skillLevel` | `BEGINNER`, `INTERMEDIATE`, `ADVANCED` |
| | `mode` | `PRACTICE`, `REVISION`, `INTERVIEW_PREP` |
| | `track` | `DSA`, `LANGUAGE` |
| | `language` | `PYTHON`, `CPP`, `JAVASCRIPT` |
| **Mastery & Speed** | `topicMasteryScore` | `0` – `100` |
| | `recentPassRate` | `0.0` – `1.0` |
| | `sheetProgressRatio` | `0.0` – `1.0` |
| | `timeRatio` | `actualMinutes / expectedMinutes(skillLevel, difficulty)` |
| | `gaveUpOrSkipped` | `0` or `1` |
| **Error Signals** | `consecutiveFailures` | Integer `≥ 0` |
| | `repeatedErrorType` | `NONE`, `SYNTAX`, `RUNTIME_ERROR`, `TLE_COMPLEXITY`, `LOGIC_EDGE_CASE`, `WRONG_APPROACH` |
| | `errorRepeatCount` | Integer `≥ 0` (window of last 5 attempts) |
| | `hintsUsedOnCurrent` | Integer `≥ 0` |
| **Revision** | `daysSinceLastSolved` | Integer `≥ 0` |
| | `solvedWithHeavyHints` | `0` or `1` (`≥ 2` hints used) |

*Table 5.1: Input Features of the CART Decision Tree (15 Parameters).*

| Output Action Class | Trigger Pattern | Recommended Intervention |
| :--- | :--- | :--- |
| **`READ_CONCEPT_NOTES`** | Beginner with low mastery, or repeated `SYNTAX` / `WRONG_APPROACH` | Language-specific concept notes before coding |
| **`SOLVE_EASIER_FOUNDATION`** | Repeated failures or gave up on a sheet item | **Dynamic Remedial Detour Pack** (easier questions + note + hint + existing course) |
| **`SOLVE_SIMILAR_PATTERN`** | Repeated `LOGIC_EDGE_CASE` or **`timeRatio ≥ 3.0`** | Same-type reinforcement problem to build speed and accuracy |
| **`PRACTICE_OPTIMIZATION_VARIANT`** | Repeated `TLE_COMPLEXITY` | Optimal-complexity follow-up problem |
| **`SPACED_REVISION_RECALL`** | Revision mode with overdue solve or heavy hints | Active recall on previously solved problem |
| **`STEP_UP_CHALLENGE`** | High mastery, strong pass rate, 0 consecutive failures | Next harder problem in the sheet |

*Table 5.2: Decision Tree Output Action Classes.*

```mermaid
flowchart LR
  Code["Student Runs/Submits Code<br/>(/dsa-practice/[slug])"] --> Judge["Code Judge<br/>(/api/dsa/evaluate)"]
  Judge --> Err["Error Classifier<br/>(lib/error-classifier.ts)"]
  Err --> Tree["CART Decision Tree<br/>(trained-tree.json)"]
  Tree -->|"Action + Decision Path"| Ranker["Question & Note Ranker<br/>(lib/dsa-suggester.ts)"]
  Ranker --> Out["Next Question + Language Notes +<br/>Remedial Detour Pack"]
```
*Figure 5.1: Decision Tree Suggestion Engine & In-App Coding Workspace Workflow.*

### 5.2 Multi-Provider LLM Fallback & Study Hub Workflow

```mermaid
flowchart LR
  Req["AI Request<br/>(Notes, Quiz, Evaluate, Tutor)"] --> G["1. Gemini 2.5 Flash"]
  G -->|"Fail / Quota"| Q["2. Groq (qwen/qwen3.8-27b)"]
  Q -->|"Fail / Quota"| N["3. NVIDIA NIM Models"]
  N -->|"Success"| Res["Structured JSON / Markdown Response"]
  G -->|"Success"| Res
  Q -->|"Success"| Res
```
*Figure 5.2: Multi-Provider LLM Fallback & Study Hub Workflow.*

---

## 6. Technologies and Tools Used

### 6.1 Software Technologies and Tools

| Technology / Tool | Purpose |
| :--- | :--- |
| **Next.js 16 (App Router) & React 19** | Full-stack framework for SSR pages, API routes, and interactive UI |
| **TypeScript 5** | End-to-end type safety across frontend, APIs, and ML pipeline |
| **Tailwind CSS v4** | Utility-first styling powered by custom 60-30-10 design tokens |
| **MongoDB Atlas & Mongoose 9** | Cloud NoSQL database for users, catalog, notes, detours, and feedback |
| **NextAuth.js v4** | JWT-based authentication and session management |
| **Monaco Editor (`@monaco-editor/react`)** | In-browser code editor supporting Python, C++, and JavaScript |
| **Framer Motion & Lucide React** | Subtle UI transitions and crisp iconography |
| **Zod** | Strict request validation across API endpoints |
| **Gemini / Groq / NVIDIA APIs** | Primary + fallback LLM providers for Study Hub, Judge, and Tutor |
| **jsPDF & react-markdown** | Clean Markdown rendering and PDF export for generated notes |
| **tsx (Node.js)** | Running ingestion (`ingest:dsa`) and Decision Tree training (`train:tree`) |

*Table 6.1: Software Technologies and Tools Used.*

### 6.2 Hardware Requirements
- **Development:** Dual-core CPU or better, 8 GB RAM (16 GB recommended), 2 GB free disk space, stable internet connection.
- **Client / End-User:** Any modern desktop or mobile browser (Chrome, Edge, Firefox, Safari) with JavaScript enabled.

### 6.3 Development and Deployment Tools
- **IDE & Version Control:** Visual Studio Code, Git, GitHub.
- **Database Hosting:** MongoDB Atlas Cloud (`mongodb+srv://` with DNS SRV resilience).
- **Testing & Typechecking:** TypeScript compiler (`tsc --noEmit`), Vitest, ESLint.

### 6.4 Security Considerations
- Passwords hashed with `bcryptjs` (cost factor 12).
- Session signing enforced with persistent `NEXTAUTH_SECRET` in `.env` (never committed to Git).
- API payloads sanitized with Zod validation and MongoDB operator stripping.
- Rate limiting applied to auth and execution endpoints.

---

## 7. Work Completed So Far

### 7.1 Frontend Architecture
Built with Next.js 16 App Router, reusable UI primitives (`components/ui/*`), and a React 19-safe `ThemeProvider` (`components/ThemeProvider.tsx`) defaulting to the **Warm Beige + Espresso + Burnished Bronze** palette with seamless Dark Mode support.

### 7.2 Major Frontend Components
- **`Navbar.tsx`:** Single-line navigation including `Courses`, `DSA Practice`, `Study Hub`, `AI Tutor`, and `Dashboard`.
- **`app/onboarding/page.tsx`:** 4-step first-login personalization wizard.
- **`app/dsa-practice/page.tsx`:** Structured Sheet & Topic Explorer with difficulty/topic quick filters, beginner-first sorting, Decision Tree Suggestion card, Remedial Detour Pack, and Currently Studying panel.
- **`app/dsa-practice/[slug]/page.tsx`:** Full in-app Monaco coding workspace with live timer, Markdown problem statement, language notes, reference code tab, Run/Submit evaluation, and live ML Mentor banner.
- **`StudyHubClient.tsx`, `LectureNotesPanel.tsx`, `QuizPanel.tsx`:** Theme-aware study suite.

### 7.3 Frontend Component Workflow

```mermaid
flowchart LR
  Login["/login (First Login)"] --> OB["/onboarding (4 Steps)"]
  OB --> Dash["/dashboard (Personalized Hub)"]
  Dash --> Practice["/dsa-practice (Filter & Explore)"]
  Practice -->|"Open Workspace / Solve Here"| WS["/dsa-practice/[slug] (Code & Track)"]
  WS -->|"Next Recommended"| WS
```
*Figure 7.1: Frontend Component Interaction & Navigation Flow.*

### 7.4 Frontend Development Progress

| Module / Page | Key Features | Status |
| :--- | :--- | :---: |
| Landing & Auth (`/login`, `/register`) | Clean signup (language picker removed); first-login redirect to onboarding | **Completed** |
| Onboarding (`/onboarding`) | 4-step role, skill, goal, language & daily target wizard | **Completed** |
| Dashboard (`/dashboard`) | Personalized goal alignment card, stats, badges, charts | **Completed** |
| DSA Explorer (`/dsa-practice`) | Curated sheets, topic/difficulty pills, beginner-first sort, ML suggestion card | **Completed** |
| Coding Workspace (`/dsa-practice/[slug]`) | Monaco editor, timer, Markdown statement, notes, reference code, test results | **Completed** |
| Study Hub (`/study`) | Theme-aware Notes, Quiz, Flashcards, Complexity Analyzer | **Completed** |
| Design System (`styles/tokens.css`) | 60-30-10 Warm Beige / Espresso palette + React 19-safe ThemeProvider | **Completed** |

*Table 7.1: Frontend Development Progress.*

### 7.5 Frontend Evidence (Screenshots)
> *Placeholder for final report submission — attach screenshots of:*
> 1. `/onboarding` — 4-step first-login personalization wizard.
> 2. `/dsa-practice` — Sheet & Topic Explorer with Decision Tree Suggestion Card.
> 3. `/dsa-practice/pascals-triangle` — In-app Monaco Coding Workspace with live timer and test results.
> 4. `/study` — Theme-aware Study Hub in Light (Warm Beige) and Dark (Espresso & Sand) modes.

---

## 8. Backend API Functionality and Integration

### 8.1 Backend Architecture
All backend routes follow Next.js App Router conventions (`app/api/**/route.ts`) with cached Mongoose connections (`lib/db.ts`), Zod request validation, and clean fallback behavior when external services are unavailable.

### 8.2 Backend API Functionality
- **Catalog Sync & Querying:** Parses `.agent/DSA-SHEETS/` (284 files) and `.agent/dsa-repos/` (10 repositories) via `scripts/ingest-dsa-repos.ts` into **1,607 deduplicated questions** and **60 language-aware notes** stored in MongoDB Atlas (`DsaQuestion`, `DsaNote`).
- **ML Suggestion & Telemetry:** `lib/dsa-suggester.ts` and `lib/error-classifier.ts` combine real attempt telemetry with `new-ml/suggestion-tree/trained-tree.json`.
- **In-App Evaluation & Problem Packs:** `/api/dsa/question/[slug]` serves curated real statements/tests for 11 classic beginner/core problems and dynamically generates others via the LLM fallback chain.

### 8.3 Backend API Specification

| Method | Endpoint | Functionality |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Registers a new learner account with `bcryptjs` hashing |
| `GET / POST / PATCH` | `/api/profile/onboarding` | Reads or updates user role, skill level, goal, language & daily target |
| `GET` | `/api/dashboard/learner` | Returns learner summary, onboarding profile, topic stats, and badges |
| `GET` | `/api/dsa/questions` | Queries MongoDB (or local catalog) by track, sheet, topic, difficulty, company |
| `GET / POST` | `/api/dsa/suggest` | Returns Decision Tree model metadata or predicts next action + Detour Pack |
| `GET` | `/api/dsa/question/[slug]` | Loads problem statement, examples, constraints, starter code, notes & tests |
| `POST` | `/api/dsa/evaluate` | Evaluates submitted code, classifies error type, updates ML suggestion & DB logs |
| `POST` | `/api/dsa/feedback` | Persists real suggestion acceptance, `timeRatio`, and mastery gate outcomes |

*Table 8.1: Backend API Specification.*

### 8.4 AI/Core Service Functionality
- **Primary LLM:** Google Gemini (`gemini-2.5-flash`).
- **Fallback 1:** Groq (`qwen/qwen3.8-27b`).
- **Fallback 2+:** NVIDIA NIM (`nvidia/nemotron-3.5-lightning-30b-a3b`, `nvidia/nemotron-3.5-super-vl-120b-a12b`).
- **Model constants stored directly in code** (`services/llm/gemini.ts`, `services/llm/fallback.ts`), keeping `.env` clean with only credentials.

### 8.5 External Data Integration
- **Curated Sheets (`.agent/DSA-SHEETS/`):** Striver SDE Sheet (111 files), Love Babbar DSA Sheet (115 files), Striver DP Sheet (46 files), Striver A2Z Sheet (12 files).
- **Open-Source Repositories (`.agent/dsa-repos/`):** `dsa-leetcode-questions/leetcode_question.csv`, company-wise interview lists, `leetcode-master`, `C-Plus-Plus`, and `Python` solutions.

### 8.6 Integration Implementation Status

| Module | Activity | Status |
| :--- | :--- | :---: |
| `.agent` Data Ingestion | Parsed & synced 1,607 questions and 60 notes to MongoDB Atlas | **Completed** |
| Decision Tree ML (`new-ml/`) | Trained CART tree (`93.42%` accuracy, `93.40%` Macro F1) & integrated API | **Completed** |
| Multi-LLM Fallback Chain | Configured Gemini → Groq → NVIDIA failover in `services/llm/fallback.ts` | **Completed** |
| In-App Coding Workspace | Monaco editor + test evaluation + automatic error & timer tracking | **Completed** |
| First-Login Onboarding | Integrated with MongoDB `User` model & NextAuth JWT sessions | **Completed** |
| Sandboxed Docker Judge | Connect optional container runner for deterministic multi-language execution | **In Progress** |

*Table 8.2: Integration Implementation Status.*

---

## 9. Testing, Challenges, Remaining Work and Gantt Chart

### 9.1 Testing Methodology
- **Static Type Checking:** Verified entire codebase with `npx tsc --noEmit`.
- **ML Model Evaluation:** Stratified 80/20 train/test split (957 train / 243 test) measuring Accuracy, Macro F1, per-class Precision/Recall/F1, and Confusion Matrix.
- **Scenario Smoke Testing:** Automated checks across `buildSuggestion()` verifying expected Decision Tree branches (`SOLVE_EASIER_FOUNDATION`, `SOLVE_SIMILAR_PATTERN` at `timeRatio = 3.5x`, etc.).
- **Manual End-to-End Verification:** Tested live routes (`/register`, `/login`, `/onboarding`, `/dashboard`, `/dsa-practice`, `/dsa-practice/[slug]`, `/study`) against MongoDB Atlas.

### 9.2 Testing Summary

| Test Area | Method | Result |
| :--- | :--- | :---: |
| TypeScript Compilation | `npx tsc --noEmit` | **Passed (0 errors)** |
| Data Ingestion Script | `npx tsx --env-file=.env scripts/ingest-dsa-repos.ts` | **Passed (1,607 Qs + 60 notes synced)** |
| Decision Tree Training | `npm run train:tree` | **Passed (93.42% Acc, 93.40% Macro F1)** |
| Beginner Repeated Error | Smoke test (`SYNTAX`, 2 fails) | **Passed (`SOLVE_EASIER_FOUNDATION` + 4-item Detour)** |
| Slow Solve Trigger | Smoke test (`140m / 40m = 3.5x`) | **Passed (`SOLVE_SIMILAR_PATTERN`)** |
| Light/Dark UI & Auth | Browser verification on `localhost:3000` | **Passed (Zero React 19 script errors)** |

*Table 9.1: Testing Summary.*

### 9.3 Challenges Faced
1. **React 19 + `next-themes` Conflict:** `next-themes` emitted an inline `<script>` console error on hydration. **Resolved** by implementing a lightweight React 19-safe `ThemeProvider` exporting `useTheme()`.
2. **Hardcoded Dark Classes on Light Theme:** Legacy dark-navy classes (`bg-slate-900`, `text-white`) and Tailwind's `bg-muted` token caused contrast issues on the Warm Beige theme. **Resolved** by migrating components to semantic surface/text tokens (`bg-surface`, `bg-subtle`, `text-[var(--text-primary)]`).
3. **MongoDB Atlas SRV DNS Lookup on Windows:** `querySrv ECONNREFUSED` occurred during ingestion. **Resolved** by configuring `dns.setServers(["8.8.8.8", "1.1.1.1"])` for `mongodb+srv://` URIs.
4. **LLM Availability & JSON Formatting:** Single-provider failures and fenced JSON outputs broke parsing. **Resolved** via `FallbackLLMProvider` and regex JSON fence extraction.
5. **Tracking Real Learner Errors:** External LeetCode links prevented automatic mistake detection. **Resolved** by building the in-app `/dsa-practice/[slug]` Monaco workspace.

### 9.4 Remaining Work
- Expand `CURATED_PROBLEMS` beyond the initial 11 instant-load problems with pre-verified test suites.
- Optionally install `scikit-learn` to run `new-ml/suggestion-tree/train_sklearn.py` for Decision Tree vs Random Forest comparison charts in the final viva report.
- Retrain the Decision Tree on real logged user outcomes collected via `DsaSuggestionFeedback`.
- Integrate an isolated Docker sandbox executor for deterministic multi-language code execution alongside the AI judge.
- Prepare final deployment (Vercel / cloud hosting) and user pilot evaluation.

### 9.5 Gantt Chart (September 2026 – April 2027)

*Legend:* 🟩 **Completed** | 🟨 **In Progress** | ⬜ **Pending**

| Phase | Sep | Oct | Nov | Dec | Jan | Feb | Mar | Apr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Requirement Analysis & Literature Survey** | 🟩 | 🟩 | | | | | | |
| **Core Platform, Auth & Study Hub** | | 🟩 | 🟩 | | | | | |
| **DSA Sheets Ingestion & MongoDB Schema** | | | 🟩 | 🟩 | | | | |
| **Decision Tree ML (`new-ml/`) & Error Classifier** | | | | 🟩 | | | | |
| **In-App Monaco Workspace & Multi-LLM Fallback** | | | | 🟩 | | | | |
| **Onboarding Flow & Warm Beige UI System** | | | | 🟩 | | | | |
| **Real-User Pilot & Feedback Retraining** | | | | 🟨 | 🟨 | ⬜ | | |
| **Docker Sandbox & Expanded Test Suites** | | | | | ⬜ | ⬜ | | |
| **Final Testing, Documentation & Viva Prep** | | | | | | | ⬜ | ⬜ |

*Figure 9.1 & Table 9.2: Project Progress Gantt Chart (September 2026 – April 2027).*

---

## 10. Conclusion and References

### 10.1 Conclusion
CodeMentor AI successfully demonstrates how an **interpretable Decision Tree Suggestion Engine (`new-ml/suggestion-tree/`)** combined with an **in-app Monaco coding workspace**, **automated error classification**, and **curated DSA sheets** transforms static coding practice into a personalized learning experience. The platform currently hosts **1,607 deduplicated questions**, **60 language-aware notes**, a **93.42%-accurate CART Decision Tree**, first-login onboarding, a resilient **Gemini → Groq → NVIDIA** LLM fallback chain, and a cohesive **Warm Beige & Espresso** interface. The upcoming phase will focus on real-user feedback retraining, expanded curated test suites, and final deployment.

### 10.2 References
1. Breiman, L., Friedman, J. H., Olshen, R. A., & Stone, C. J. (1984). *Classification and Regression Trees (CART)*. Wadsworth & Brooks/Cole.
2. Next.js Documentation (v16 App Router). https://nextjs.org/docs
3. MongoDB Atlas & Mongoose ODM Documentation. https://mongoosejs.com/docs/
4. Google Gemini API Documentation. https://ai.google.dev/gemini-api/docs
5. Monaco Editor for React (`@monaco-editor/react`). https://github.com/suren-atoyan/monaco-react
6. Open-source curated DSA problem repositories & sheets integrated locally under `.agent/DSA-SHEETS/` and `.agent/dsa-repos/`.
