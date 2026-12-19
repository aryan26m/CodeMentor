# CodeMentor Documentation

Welcome to the **CodeMentor** documentation—structured for our **Final Year Project** so both software developers and ML beginners can understand the system from zero to hero.

> **Honesty Note:** These guides clearly separate **implemented features** (DSA & Language Practice workspace, Decision Tree Suggestion Engine in `new-ml/`, automated error classifier, Study Hub, and multi-LLM fallback) from **proposed future add-ons**.

---

## Recommended Reading Order (For Beginners / Project Viva)

1. **[Project Progress Report](./Project-Progress-Report.md)** — Full 10-chapter academic progress report with diagrams, tables, API spec, testing summary, and Sep–Apr Gantt chart.
2. **[ML Basics & Formulas From Zero](./new-ml/suggestion-engine/01-ML-Basics-and-Formulas-From-Zero.md)** — Teacher-style beginner guide to Decision Trees, Gini Impurity, Entropy, Overfitting/Pruning, Random Forest, and Evaluation Metrics.
3. **[Suggestion Engine: Training & Design](./new-ml/suggestion-engine/02-Suggestion-Engine-Training-and-Design.md)** — How we build the dataset from `.agent/DSA-SHEETS/` + `.agent/dsa-repos/`, all 15 features (including `timeRatio` and `repeatedErrorType`), the 6 actions, and training commands (`npm run train:tree`).
4. **[User Flows & Paths](./Understand-the-Project/01-User-Flows-and-Paths.md)** — Visual flowcharts for Guests, Students (`LEARNER`), Professionals/Educators (`PRO` / `INSTITUTION`), and Admins (`ADMIN`).
5. **[Architecture Overview](./Project/01-Architecture.md)** — System design overview.
6. **[Socratic Tutor: Concepts From Zero](./ML-Training/Socratic-Tutor-LLM/01-Concepts-From-Zero.md)** — How LLMs work, why CodeMentor uses prompt-based inference instead of training an LLM, and request-time settings.
7. **[Socratic Tutor: Complete Training & Pipeline Guide](./ML-Training/Socratic-Tutor-LLM/02-Complete-Training-Guide.md)** — Runtime tutor flow, leak-checker safeguard, and a blueprint for future LoRA/QLoRA fine-tuning.
8. **[Future Scope & Add-ons](./Future-Addons/01-Future-Scope.md)** — Proposed improvements and roadmap.

---

## 1. Decision Tree ML & Suggestion Engine (`new-ml/suggestion-engine/`)

| Document | Description |
| :--- | :--- |
| [01 — ML Basics & Formulas From Zero](./new-ml/suggestion-engine/01-ML-Basics-and-Formulas-From-Zero.md) | Beginner-friendly explanation of Decision Trees, Gini Impurity, Entropy, Pruning, Random Forest, Train/Test Split, and Accuracy/Precision/Recall/F1. |
| [02 — Suggestion Engine Training & Design](./new-ml/suggestion-engine/02-Suggestion-Engine-Training-and-Design.md) | Complete guide to dataset creation, 15 features, 6 actions, Remedial Detour Packs, training (`train:tree` & `train_sklearn.py`), and evaluation metrics. |

---

## 2. Project Report & Understand the Project

| Document | Description |
| :--- | :--- |
| [Project Progress Report](./Project-Progress-Report.md) | Complete academic progress report (Cover page to References & Gantt chart). |
| [01 — User Flows & Paths](./Understand-the-Project/01-User-Flows-and-Paths.md) | Visual flow diagrams for Guest, Student, Professional/Institution, and Admin journeys. |
| [02 — Flow Improvements & Add-ons](./Understand-the-Project/02-Flow-Improvements-and-Addons.md) | Current UX/flow limitations and prioritized flow improvements. |

---

## 3. Project Documentation (`Project/`)

| Document | Description |
| :--- | :--- |
| [01 — Architecture Overview](./Project/01-Architecture.md) | System design, NextAuth/RBAC, code evaluation, LLM fallback, and adaptive logic. |
| [02 — Setup & Deployment Guide](./Project/02-Setup-Guide.md) | Prerequisites, environment variables, local installation, seeding, and npm scripts. |
| [03 — Database Schema Reference](./Project/03-Database-Schema.md) | Mongoose models, fields, enums, indexes, and entity relationships. |
| [04 — API Reference](./Project/04-API-Reference.md) | Complete list of Next.js Route Handlers (`/api/*`). |
| [05 — Features, Pages & UI System](./Project/05-Features-and-Pages.md) | User-facing routes, Admin portal, Study Hub, and Warm Beige / Espresso UI tokens. |

---

## 4. LLM Tutor Guides (`ML-Training/Socratic-Tutor-LLM/`)

| Document | Description |
| :--- | :--- |
| [01 — Concepts From Zero](./ML-Training/Socratic-Tutor-LLM/01-Concepts-From-Zero.md) | How LLMs work, inference vs. training, `temperature = 0.4`, JSON mode, and hint levels. |
| [02 — Complete Training & Pipeline Guide](./ML-Training/Socratic-Tutor-LLM/02-Complete-Training-Guide.md) | Runtime tutor architecture, solution-leak checker, and future fine-tuning blueprint. |

---

## 5. Future Scope & Add-ons (`Future-Addons/`)

| Document | Description |
| :--- | :--- |
| [01 — Future Scope](./Future-Addons/01-Future-Scope.md) | Proposed ML and product add-ons, student value, and improvement priorities. |
