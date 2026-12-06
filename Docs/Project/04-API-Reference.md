# API Reference

All API routes are implemented as Next.js App Router Route Handlers under `app/api/`. Error responses follow a consistent envelope from `lib/api-response.ts`:

```json
{
  "error": {
    "code": "UNAUTHORIZED | FORBIDDEN | NOT_FOUND | BAD_REQUEST | RATE_LIMITED | INTERNAL_ERROR",
    "message": "Human-readable description"
  }
}
```

---

## Health & Discovery

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Checks server and MongoDB connectivity (`connected`, `disconnected`, or `unconfigured`). |
| `GET` | `/api/search` | Public | Searches courses, lessons, and exercises. |

---

## Auth, Profile & Plans

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET, POST` | `/api/auth/[...nextauth]` | Public | NextAuth handlers (Credentials & Google OAuth). |
| `POST` | `/api/register` | Public | Registers a new `LEARNER` account (`name`, `email`, `password`). |
| `GET, PATCH` | `/api/profile` | Auth | Reads or updates user profile (`name`, `preferredLanguage`). |
| `POST` | `/api/plan` | Auth | Switches the user's subscription plan (`FREE`, `PRO`, `INSTITUTION`). |
| `GET, PATCH` | `/api/notifications` | Auth | Lists notifications or marks them as read. |
| `POST` | `/api/feedback` | Auth | Submits a `FeedbackReport`. |

---

## Courses, Lessons & Practice

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Public | Lists published courses. |
| `GET` | `/api/courses/[slug]` | Public | Fetches course syllabus (topics, lessons, exercises). |
| `POST` | `/api/enroll` | Auth | Enrolls the learner in a course. |
| `POST` | `/api/progress/lesson` | Auth | Marks a lesson as completed (`LessonProgress`). |
| `GET` | `/api/exercises/[id]` | Public/Auth | Fetches exercise details, starter code, and sample I/O (excludes `referenceSolution` and hidden test details). |
| `GET, PUT` | `/api/drafts` | Auth | Loads or saves editor code drafts per exercise and language. |
| `POST` | `/api/sessions/heartbeat` | Auth | Increments `ExerciseSession.activeSeconds` for time-efficiency tracking. |

---

## Code Execution & Submissions

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/submissions` | Auth | Lists the learner's past submissions. |
| `POST` | `/api/submissions/run` | Auth | Runs code against sample/visible tests via `EXECUTOR_URL` without grading mastery. |
| `POST` | `/api/submissions/submit` | Auth | Rate-limited (`15/min`). Executes all test cases, masks hidden test details, saves `Submission`, updates streak/mastery/badges. |

---

## AI Tutor

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tutor/chat` | Auth | Fetches `TutorConversation` message history (optional `?exerciseId=...`). |
| `POST` | `/api/tutor/chat` | Auth | Rate-limited (`20/min`) & `FREE` daily quota checked (`FREE_PLAN_DAILY_AI_LIMIT`). Supports JSON or SSE (`stream: true`). Runs leak checker. |
| `POST` | `/api/tutor/explain-failure` | Auth | Generates a targeted explanation for a failed submission. |
| `POST` | `/api/tutor/rate` | Auth | Records `UP` or `DOWN` rating on an `AIInteraction`. |

---

## Study Hub

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET, POST, DELETE` | `/api/study/notes` | Auth | Lists, generates/saves (`LectureNote`), or deletes AI lecture notes. |
| `GET, POST` | `/api/study/quiz` | Auth | Lists past `QuizAttempt` records or generates/submits a new AI quiz. |
| `POST` | `/api/study/flashcards` | Auth | Generates 3–12 active-recall flashcards from topic/context. |
| `POST` | `/api/study/analyze` | Auth | Analyzes code time/space complexity, readability, issues, and optimizations. |

---

## Dashboard, Recommendations, Classrooms & Certificates

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/learner` | Auth | Returns learner stats, streak, topic masteries, badges, and recent activity. |
| `GET` | `/api/recommendations` | Auth | Evaluates `evaluateRecommendationRules()` and returns prioritized recommendations with `reasonText`. |
| `GET, POST` | `/api/classrooms` | Auth | Lists taught/joined classrooms (with class-wide weakness reports) or creates/joins a classroom (`create` requires `INSTITUTION` plan). |
| `POST` | `/api/assignments` | Auth | Creates an assignment for a classroom. |
| `GET, POST` | `/api/certificates` | Auth | Lists earned certificates or issues a new certificate (`PRO`/`INSTITUTION` plan + all course exercises solved). |
| `GET` | `/api/certificates/verify/[id]` | Public | Verifies a certificate by its `verifyId` (`CM-...`). |

---

## Admin APIs (`role === "ADMIN"` enforced by `middleware.ts` & `lib/admin-guard.ts`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Platform-wide counts and metrics. |
| `GET` | `/api/dashboard/admin` | Admin analytics dashboard data. |
| `GET, POST` | `/api/admin/courses` | List or create courses. |
| `GET, PATCH, DELETE` | `/api/admin/courses/[id]` | Read, update, or delete a course. |
| `POST` | `/api/admin/topics` | Create a topic under a course. |
| `GET, PATCH, DELETE` | `/api/admin/topics/[id]` | Read, update, or delete a topic. |
| `POST` | `/api/admin/lessons` | Create a lesson under a topic. |
| `GET, PATCH, DELETE` | `/api/admin/lessons/[id]` | Read, update, or delete a lesson. |
| `POST` | `/api/admin/exercises` | Create an exercise (including test cases & `referenceSolution`). |
| `GET, PATCH, DELETE` | `/api/admin/exercises/[id]` | Read, update, or delete an exercise. |
| `GET` | `/api/admin/users` | List platform users. |
