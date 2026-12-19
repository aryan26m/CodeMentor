# Understand the Project: Flow Improvements & Add-ons

> **Purpose:** An honest review of **where the current user flows have gaps or friction** and **what improvements we can build next** to make CodeMentor feel like a complete production platform.

---

## 1. Current Flow Gaps & How to Improve Them

| Area | Current Behavior (In Build) | Limitation / Friction | Suggested Improvement |
| :--- | :--- | :--- | :--- |
| **Role Separation (`Educator` vs `Learner`)** | Educators use `role: "LEARNER"` with `plan: "INSTITUTION"` to create classrooms. | Mixing student and teacher permissions inside `plan` makes it harder to separate instructor UI from learner UI. | Add a dedicated `INSTRUCTOR` role (or classroom-level `TEACHER` role) with an Instructor Dashboard. |
| **New User Onboarding** | After `/register`, users land on `/dashboard` with empty charts and must manually visit `/recommendations` for the placement quiz. | Cold-start experience feels empty for a first-time beginner. | Auto-route new users into a 3-step onboarding wizard: *Pick Language → 5-Question Placement Quiz → First Recommended Lesson*. |
| **Practice → Revision Loop** | When a student fails an exercise 3+ times, `/recommendations` shows a link to a prerequisite lesson, but `/practice/[exerciseId]` does not surface it inline. | Student has to leave the editor and visit `/recommendations` to notice the suggestion. | Show an inline *"Need a quick refresher?"* banner inside `/practice/[exerciseId]` linking directly to the relevant lesson or Study Hub flashcards. |
| **Classroom Assignment Flow** | Classrooms support invite codes, assignments, and class weakness reports. | No due-date reminders, submission deadlines, or manual teacher grading/feedback comments. | Add assignment due dates, late-submission flags, per-student completion status, and inline teacher code comments. |
| **Plan Upgrade & Billing** | `/pricing` includes an instant plan switcher for demos (`FREE` / `PRO` / `INSTITUTION`). | Suitable for project demos, not real-world monetization or seat management. | Integrate Stripe Checkout + webhooks for real subscriptions and institution seat licensing. |
| **Struggle Predictor Actionability** | `/dashboard` displays the experimental `AT_RISK` / `MODERATE` / `ON_TRACK` badge and top 3 factors. | It is read-only—clicking it does not trigger a recovery plan, and it is trained on synthetic data. | Once retrained on real consented outcomes, add a 1-click *"Start 10-Min Recovery Plan"* button and optional instructor alerts. |
| **Code Executor Resilience** | Code execution relies on an external `EXECUTOR_URL` service. | If the executor service is offline, Run/Submit fails without an in-browser fallback. | Add clear executor status indicators and optional WebAssembly (Pyodide / JS worker) local fallback for Python/JS practice. |

---

## 2. Recommended Next Add-ons (Priority Order)

1. **Guided First-Time Onboarding Flow:** Redirect first-time logins straight to language selection + placement quiz so the dashboard is populated immediately.
2. **Unified "Stuck Student" Recovery Loop:** Connect `TutorDrawer` + `rules/recommendations.ts` + `Study Hub` flashcards directly inside `/practice/[exerciseId]` after repeated failed attempts.
3. **Dedicated Instructor Portal (`/instructor`):** Give teachers a clean view of student submissions, assignment deadlines, and consented struggle-risk trends without mixing them into `/admin`.
4. **Spaced-Repetition Study Flow:** Automatically schedule `/study` flashcards generated from a student's `MistakeLog` categories (e.g., `OFF_BY_ONE`, `EDGE_CASE`).
5. **Interactive Execution Visualizer:** Add step-by-step variable tracing inside `/practice/[exerciseId]` so beginners can *see* loops and recursion execute line by line.

---

## Related Docs

- [01 — User Flows & Paths](./01-User-Flows-and-Paths.md)
- [Future Scope & Roadmap](../Future-Addons/01-Future-Scope.md)
- [Struggle Predictor: Complete Training Guide](../ML-Training/Struggle-Predictor/02-Complete-Training-Guide.md)
