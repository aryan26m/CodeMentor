# Understand the Project: User Flows & Paths

> **Based on the current CodeMentor build:** This guide explains—in simple, visual steps—what happens when someone opens CodeMentor as a **Guest**, logs in as a **Student (`LEARNER`)**, uses **Professional / Institution (`INSTITUTION` / `PRO`)** features, or logs in as an **Admin (`ADMIN`)**.

---

## 1. High-Level Entry & Role Routing

When any user signs in at `/login` (or registers at `/register`), `middleware.ts` checks their NextAuth JWT token (`role` and `plan`) and routes them to the right experience:

```mermaid
flowchart TD
  Start["User Opens CodeMentor (/)"] --> Auth{"Logged In?"}
  Auth -- "No (Guest)" --> Public["Browse Public Pages<br/>/courses, /study, /pricing, /verify/[id]"]
  Public --> Login["Sign In / Register<br/>(/login or /register)"]
  Login --> Auth

  Auth -- "Yes" --> RoleCheck{"Check token.role"}
  RoleCheck -- "LEARNER" --> LearnerPath["Student / Learner Flow<br/>/dashboard, /courses, /practice, /tutor"]
  RoleCheck -- "LEARNER + INSTITUTION Plan" --> InstPath["Educator / Classroom Flow<br/>/classrooms (Create & Manage)"]
  RoleCheck -- "ADMIN" --> AdminPath["Admin Portal<br/>/admin, /admin/courses, /admin/users, /admin/analytics"]
```

---

## 2. Student / Learner Path (`role: "LEARNER"`)

This is the main day-to-day flow for a student learning to code on CodeMentor.

```mermaid
flowchart LR
  A["1. Login (/login)"] --> B["2. Dashboard (/dashboard)<br/>Streak, Mastery, Risk Signal"]
  B --> C{"New or Need Guidance?"}
  C -- "Yes" --> D["3. Recommendations (/recommendations)<br/>Placement Quiz + Rule-Based Next Steps"]
  C -- "No" --> E["4. Pick Course & Lesson<br/>/courses/[slug] -> /learn/..."]
  D --> E
  E --> F["5. Practice Coding (/practice/[exerciseId])<br/>Monaco Editor + Run / Submit"]
  F --> G{"All Tests Passed?"}
  G -- "No (Stuck)" --> H["6. Socratic AI Tutor<br/>Slide-over Drawer or /tutor (L1/L2/L3 Hints)"]
  H --> F
  G -- "Yes" --> I["7. Progress Updated<br/>TopicMastery, Streak & Badges"]
  I --> J["8. Study Hub & Certificates<br/>/study (Notes/Quiz/Cards) & /certificates (PRO)"]
```

### Step-by-Step What a Student Does
1. **Login / Register (`/login`, `/register`):** Signs in with Email + Password or Google OAuth. New accounts default to `role: "LEARNER"`, `plan: "FREE"`.
2. **Check Dashboard (`/dashboard`):** Sees overall accuracy, solved exercises, daily streak, topic mastery bars, earned badges, and the experimental ML struggle-risk card (`ON_TRACK` / `MODERATE` / `AT_RISK`).
3. **Get Next Steps (`/recommendations`):** New learners can take a 5-question placement quiz; active learners see rule-based recommendations with *"Why?"* explanations (e.g., review a prerequisite lesson after 3 failed attempts).
4. **Read Lesson (`/learn/[course]/[topic]/[lesson]`):** Reads the Markdown lesson and marks it complete.
5. **Write & Test Code (`/practice/[exerciseId]`):**
   - Picks a language (`python`, `javascript`, `cpp`, `java`) in the Monaco Editor.
   - Clicks **Run** (`/api/submissions/run`) to test without affecting mastery, or **Submit** (`/api/submissions/submit`) to grade against hidden + visible test cases via `EXECUTOR_URL`.
6. **Ask the Socratic AI Tutor (`TutorDrawer` or `/tutor`):**
   - If stuck, asks for **Level 1 (Gentle Nudge)**, **Level 2 (Targeted Hint)**, or **Level 3 (Concept Explanation)**.
   - `FREE` plan allows up to `15` AI Tutor interactions per day; `PRO` and `INSTITUTION` are unlimited.
7. **Review in Study Hub (`/study`):** Generates AI Lecture Notes, MCQs (Quizzes), Flashcards, or runs the Code & Complexity Analyzer.
8. **Join Classrooms & Earn Certificates:** Any learner can join a classroom on `/classrooms` using an invite code. `PRO` / `INSTITUTION` learners can issue PDF certificates on `/certificates` (publicly verifiable at `/verify/[id]`).

---

## 3. Professional / Educator & Pro Path (`plan: "PRO"` / `"INSTITUTION"`)

In the current build, educator/classroom creation and advanced features are controlled by the user's **plan** (`lib/plan-gate.ts`) rather than a separate `INSTRUCTOR` role. Plans can be switched in `/pricing` (demo switcher) or managed by an Admin.

```mermaid
flowchart LR
  A["1. Login & Upgrade Plan<br/>(/pricing -> PRO or INSTITUTION)"] --> B{"Which Plan?"}
  B -- "PRO" --> C["Unlimited AI Tutor<br/>+ PDF Certificates (/certificates)<br/>+ Advanced Analytics"]
  B -- "INSTITUTION" --> D["All PRO Features<br/>+ Create Classrooms (/classrooms)"]
  D --> E["2. Share Invite Code<br/>Students join via /classrooms"]
  E --> F["3. Post Assignments<br/>Link exercises to classroom"]
  F --> G["4. View Weakness Reports<br/>See class-wide struggling topics"]
```

### What Happens on This Path
- **`PRO` Plan:** Unlocks unlimited daily AI Tutor usage, course completion PDF certificates (`/certificates`), and advanced analytics.
- **`INSTITUTION` Plan:** Unlocks everything in `PRO` **plus** the ability to **create classrooms** on `/classrooms`, generate invite codes for students, assign exercises, and inspect class-wide topic weakness reports.

---

## 4. Admin Path (`role: "ADMIN"`)

Only users with `token.role === "ADMIN"` can access `/admin/*` and `/api/admin/*` (enforced by `middleware.ts` and `lib/admin-guard.ts`; non-admins are redirected to `/dashboard`).

```mermaid
flowchart LR
  A["1. Admin Login (/login)"] --> B["2. Admin Portal (/admin)"]
  B --> C["Manage Curriculum<br/>/admin/courses"]
  B --> D["Edit Exercises & Tests<br/>/admin/exercises/[id]/edit"]
  B --> E["Manage Users & Plans<br/>/admin/users"]
  B --> F["Platform Analytics<br/>/admin/analytics"]
```

### Step-by-Step What an Admin Does
1. **Curriculum Management (`/admin/courses`):** Create and organize Courses, Topics, Lessons, and Exercises.
2. **Exercise & Test Case Editor (`/admin/exercises/[id]/edit`):** Configure starter code, visible & hidden test cases, time/memory limits, and `referenceSolution` (used by the tutor's leak checker).
3. **User Management (`/admin/users`):** View registered users, inspect roles (`LEARNER` / `ADMIN`) and plans (`FREE` / `PRO` / `INSTITUTION`).
4. **Platform Analytics (`/admin/analytics`):** Monitor platform-wide submission volumes, pass rates, and AI Tutor usage.
