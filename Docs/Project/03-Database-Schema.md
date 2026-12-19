# Database Schema Reference

CodeMentor uses **MongoDB** with **Mongoose** (`models/index.ts`). All 24 models are organized below by domain.

---

## Entity Overview

```mermaid
erDiagram
  User ||--o{ Enrollment : enrolls
  Course ||--o{ Enrollment : has
  Course ||--o{ Topic : contains
  Topic ||--o{ Lesson : contains
  Topic ||--o{ Exercise : contains
  User ||--o{ Submission : submits
  Exercise ||--o{ Submission : receives
  User ||--o{ TopicMastery : tracks
  Topic ||--o{ TopicMastery : measures
  User ||--o{ TutorConversation : chats
  User ||--o{ AIInteraction : logs
  User ||--o{ Certificate : earns
  Course ||--o{ Certificate : certifies
  Classroom ||--o{ Assignment : assigns
```

---

## 1. Identity & Access

### `User` (`models/User.ts`)
- **Fields**: `name`, `email` (unique, lowercase), `passwordHash` (`select: false`), `role` (`"LEARNER" | "ADMIN"`), `plan` (`"FREE" | "PRO" | "INSTITUTION"`), `preferredLanguage` (`"python" | "javascript" | "cpp" | "java"`), `currentStreak`, `longestStreak`, `lastActiveAt`.
- **Timestamps**: `createdAt`, `updatedAt`.

---

## 2. Curriculum & Content

### `Course` (`models/Course.ts`)
- **Fields**: `title`, `slug` (unique, lowercase), `description`, `difficulty` (`"BEGINNER" | "INTERMEDIATE" | "ADVANCED"`), `tags` (`string[]`), `published` (`boolean`).
- **Indexes**: `{ published: 1, difficulty: 1 }`, `{ tags: 1 }`.

### `Topic` (`models/Topic.ts`)
- **Fields**: `courseId` (ref `Course`), `title`, `description`, `order`.

### `Lesson` (`models/Lesson.ts`)
- **Fields**: `topicId` (ref `Topic`), `title`, `markdownContent`, `order`.

### `Exercise` (`models/Exercise.ts`)
- **Fields**:
  - `topicId` (ref `Topic`), `title`, `description`, `difficulty`, `conceptTags` (`string[]`), `constraints`, `sampleIO` (`{ input, output, explanation }[]`).
  - `starterCode`: `Map<string, string>` keyed by language.
  - `testCases`: Embedded `[{ input, expectedOutput, isHidden, weight }]`.
  - `limits`: `{ timeLimitMs (250–10000, default 2000), memoryLimitMb (32–512, default 128), strictOutput (boolean) }`.
  - `referenceSolution`: `Map<string, string>` (`select: false` — never sent to the client; used only by the AI Tutor leak checker).
  - `published`, `order`.
- **Indexes**: `{ topicId: 1, published: 1, order: 1 }`, `{ conceptTags: 1 }`.

---

## 3. Execution, Practice & Progress

### `Enrollment` (`models/Enrollment.ts`)
- Links `userId` and `courseId` to track course enrollment.

### `LessonProgress` (`models/LessonProgress.ts`)
- Tracks completed lessons per `userId` and `lessonId`.

### `Submission` (`models/Submission.ts`)
- **Fields**: `userId`, `exerciseId`, `language`, `code`, `mode` (`"RUN" | "SUBMIT"`), `verdict` (`"PASSED" | "WRONG_ANSWER" | "RUNTIME_ERROR" | "TIME_LIMIT_EXCEEDED" | "MEMORY_LIMIT_EXCEEDED" | "COMPILATION_ERROR" | "SYSTEM_ERROR"`), `score` (`0–100`), `results` (embedded per-test results), `timeMs`, `memoryKb`.
- **Indexes**: `{ userId: 1, exerciseId: 1, createdAt: -1 }`, `{ createdAt: -1 }`.

### `Draft` (`models/Draft.ts`)
- Persists in-progress editor code per `userId`, `exerciseId`, and `language`.

### `ExerciseSession` (`models/ExerciseSession.ts`)
- Tracks `activeSeconds` per `userId` and `exerciseId` via `/api/sessions/heartbeat` for time-efficiency scoring.

---

## 4. Adaptive Learning & AI Tutor

### `TopicMastery` (`models/TopicMastery.ts`)
- Stores per-user, per-topic mastery metrics: `masteryScore` (`0–100`), `accuracy`, `firstTryRate`, `attempts`, `solvedCount`, `hintsUsed`, `avgTimeEfficiency`.

### `MistakeLog` (`models/MistakeLog.ts`)
- Aggregates mistake counts by `userId`, `topicId`, and `category` (`MistakeCategory`: `SYNTAX`, `LOGIC`, `CONCEPT_MISUNDERSTANDING`, `EDGE_CASE`, `PERFORMANCE`, `INPUT_OUTPUT_FORMAT`, `UNKNOWN`).

### `Recommendation` (`models/Recommendation.ts`)
- Stores generated/persisted recommendations (`RecommendationType`, `RecommendationStatus`) for learners.

### `TutorConversation` (`models/TutorConversation.ts`)
- Stores multi-turn chat history (`messages: [{ role, content, hintLevel, mistakeCategory, createdAt }]`) scoped by `userId` and optional `exerciseId`.

### `AIInteraction` (`models/AIInteraction.ts`)
- Telemetry & audit log for every AI Tutor call: `userId`, `exerciseId`, `promptVersion`, `provider`, `modelName`, `tokens`, `latencyMs`, `mistakeCategory`, `hintLevel`, `leakFlagged`, `rating` (`"UP" | "DOWN"`).

---

## 5. Study Hub

### `LectureNote` (`models/LectureNote.ts`)
- Persists AI-generated or fallback lecture notes (`summary`, `keyConcepts`, `codeExamples`, `commonPitfalls`, `quickTakeaways`, `markdownContent`) per user.

### `QuizAttempt` (`models/QuizAttempt.ts`)
- Stores generated quiz questions (`question`, `codeSnippet`, `options`, `correctIndex`, `explanation`), user answers, and score.

---

## 6. Gamification, Credentials & Feedback

### `Badge` (`models/Badge.ts`) & `UserBadge` (`models/UserBadge.ts`)
- Defines achievement badges (`FIRST_SOLVE`, `STREAK_7`, `EXERCISES_10`, `TOPIC_MASTER`) and records awards per user.

### `Certificate` (`models/Certificate.ts`)
- Issued to `PRO` / `INSTITUTION` users upon completing all published exercises in a course; includes a unique `verifyId` (e.g. `CM-XXXXXXXX`) for public verification at `/verify/[id]`.

### `Notification` (`models/Notification.ts`)
- In-app notifications (e.g., badge unlocks) with `read` status and target `link`.

### `FeedbackReport` (`models/FeedbackReport.ts`)
- Stores user-submitted bug reports or feature feedback.

---

## 7. Classrooms

### `Classroom` (`models/Classroom.ts`)
- **Fields**: `teacherId` (ref `User`), `name`, `inviteCode` (unique uppercase hex), `members` (`ObjectId[]` ref `User`).

### `Assignment` (`models/Assignment.ts`)
- **Fields**: `classroomId` (ref `Classroom`), `title`, `dueDate`, `exerciseIds` (`ObjectId[]` ref `Exercise`).
