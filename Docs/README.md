# CodeMentor Documentation

Welcome to the **CodeMentor** documentation—structured for our **Final Year Project** so both software developers and ML beginners can understand the system from zero to hero.

> **Honesty Note:** These guides clearly separate **implemented features** (deterministic grading, rule-based mastery/recommendations, API-based Socratic Tutor, and the TypeScript Logistic Regression prototype) from **proposed future add-ons**.

---

## Recommended Reading Order (For Beginners / Project Viva)

1. **[User Flows & Paths](./Understand-the-Project/01-User-Flows-and-Paths.md)** — Simple visual flowcharts for Guests, Students (`LEARNER`), Professionals/Educators (`PRO` / `INSTITUTION`), and Admins (`ADMIN`).
2. **[Flow Improvements & Add-ons](./Understand-the-Project/02-Flow-Improvements-and-Addons.md)** — Honest review of current flow gaps and what we can improve next.
3. **[Architecture Overview](./Project/01-Architecture.md)** — How the Next.js app, MongoDB, Code Executor, LLM Tutor, Rules Engine, and ML Predictor fit together.
4. **[Struggle Predictor: Concepts From Zero](./ML-Training/Struggle-Predictor/01-Concepts-From-Zero.md)** — What Binary Logistic Regression is, how it works, and a small step-by-step training example.
5. **[Struggle Predictor: Complete Training Guide](./ML-Training/Struggle-Predictor/02-Complete-Training-Guide.md)** — How we generated the 240-row dataset, trained the model (`npm run train:ml`), the exact output weights/metrics (`95.83%` test accuracy on synthetic data), and next improvements.
6. **[Socratic Tutor: Concepts From Zero](./ML-Training/Socratic-Tutor-LLM/01-Concepts-From-Zero.md)** — How LLMs work, why CodeMentor uses prompt-based inference instead of training an LLM, and request-time settings.
7. **[Socratic Tutor: Complete Training & Pipeline Guide](./ML-Training/Socratic-Tutor-LLM/02-Complete-Training-Guide.md)** — Runtime tutor flow, leak-checker safeguard, and a blueprint for future LoRA/QLoRA fine-tuning.
8. **[Future Scope & Add-ons](./Future-Addons/01-Future-Scope.md)** — Proposed improvements and roadmap.

---

## 1. Understand the Project (`Understand-the-Project/`)

| Document | Description |
| :--- | :--- |
| [01 — User Flows & Paths](./Understand-the-Project/01-User-Flows-and-Paths.md) | Visual flow diagrams for Guest, Student (`LEARNER`), Professional/Institution (`PRO` / `INSTITUTION`), and `ADMIN` journeys based on the current build. |
| [02 — Flow Improvements & Add-ons](./Understand-the-Project/02-Flow-Improvements-and-Addons.md) | Current UX/flow limitations and prioritized flow improvements we can build next. |

---

## 2. Project Documentation (`Project/`)

| Document | Description |
| :--- | :--- |
| [01 — Architecture Overview](./Project/01-Architecture.md) | System design, NextAuth/RBAC, external code executor, Gemini/OpenAI tutor, dashboard risk model, and adaptive rules. |
| [02 — Setup & Deployment Guide](./Project/02-Setup-Guide.md) | Prerequisites, environment variables, local installation, database seeding, and npm scripts. |
| [03 — Database Schema Reference](./Project/03-Database-Schema.md) | All 24 Mongoose models, fields, enums, indexes, and entity relationships. |
| [04 — API Reference](./Project/04-API-Reference.md) | Complete list of Next.js Route Handlers (`/api/*`), HTTP methods, auth/plan guards, and payloads. |
| [05 — Features, Pages & UI System](./Project/05-Features-and-Pages.md) | User-facing routes, Admin portal, Study Hub, plan gating, and UI design tokens. |

---

## 3. ML & AI Guides (`ML-Training/`)

| Document | Description |
| :--- | :--- |
| [Struggle Predictor: Concepts From Zero](./ML-Training/Struggle-Predictor/01-Concepts-From-Zero.md) | Beginner-friendly explanation of Logistic Regression, Sigmoid, Gradient Descent, and a small worked numerical example. |
| [Struggle Predictor: Complete Training Guide](./ML-Training/Struggle-Predictor/02-Complete-Training-Guide.md) | Synthetic dataset creation (`ml/generate-dataset.ts`), training pipeline (`ml/train-struggle-model.ts`), actual weights/metrics, dashboard usage, and ML improvements. |
| [Socratic Tutor: Concepts From Zero](./ML-Training/Socratic-Tutor-LLM/01-Concepts-From-Zero.md) | How LLMs work, inference vs. training, `temperature = 0.4`, JSON mode, and hint levels. |
| [Socratic Tutor: Complete Training & Pipeline Guide](./ML-Training/Socratic-Tutor-LLM/02-Complete-Training-Guide.md) | Runtime tutor architecture, solution-leak checker, stored outputs, and future fine-tuning blueprint. |

---

## 4. Future Scope & Add-ons (`Future-Addons/`)

| Document | Description |
| :--- | :--- |
| [01 — Future Scope](./Future-Addons/01-Future-Scope.md) | Proposed ML and product add-ons, student value, and improvement priorities (not yet implemented). |

---

## Quick Links

- [Project Root README](../README.md)
- [Seeded Demo Accounts](./Project/02-Setup-Guide.md#default-seeded-accounts)
