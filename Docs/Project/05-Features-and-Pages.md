# Features, Pages & UI System

## Application Routes (`app/`)

### Public Pages
| Route | Purpose |
| :--- | :--- |
| `/` | Landing page with interactive `HeroLiveDemo`, stats strip, feature overview, and FAQs. |
| `/courses` | Course catalog with difficulty/tag filtering. |
| `/courses/[slug]` | Course syllabus showing topics, lessons, and exercises. |
| `/study` | **Study Hub** (`StudyHubClient`): Video Lecture Library, AI Lecture Notes, AI Quiz Generator, Flashcards, and Code Complexity Analyzer. |
| `/pricing` | Plan comparison (`FREE`, `PRO`, `INSTITUTION`) and instant plan switcher for demos. |
| `/verify/[id]` | Public certificate verification page by `verifyId`. |
| `/login`, `/register` | Authentication pages (Credentials + optional Google OAuth). |
| `/design-system` | Live showcase of the UI design tokens and reusable components. |

### Protected Learner Pages (require sign-in via `middleware.ts`)
| Route | Purpose |
| :--- | :--- |
| `/learn/[course]/[topic]/[lesson]` | Markdown lesson reader with `MarkLessonCompleteButton` and integrated tutor access. |
| `/practice/[exerciseId]` | Interactive coding workspace with Monaco Editor, language switcher (`python`, `javascript`, `cpp`, `java`), Run/Submit controls, test result viewer, and slide-over `TutorDrawer`. |
| `/tutor` | Standalone Socratic AI Tutor chat workspace. |
| `/dashboard` | Learner dashboard with `DashboardCharts` (Recharts), streak counter, topic mastery bars, and earned badges. |
| `/recommendations` | Rule-based next-step recommendations with transparent "Why?" explanations and placement quiz. |
| `/classrooms` | Create classrooms (`INSTITUTION`), join via invite code, manage assignments, and view class-wide weakness reports. |
| `/certificates` | View and issue course completion certificates (`PRO` / `INSTITUTION`) with PDF export (`jspdf`). |
| `/profile` | Manage account details and preferred programming language. |

The learner dashboard also displays an experimental struggle-risk estimate from `ml/struggle-predictor.ts`. It runs in-process, uses a logistic-regression artifact trained on generated synthetic data, and is not the engine behind `/recommendations`; its metrics should not be interpreted as validated real-learner performance.

### Admin Pages (require `role === "ADMIN"`)
| Route | Purpose |
| :--- | :--- |
| `/admin` | Admin overview portal. |
| `/admin/courses` | Manage courses, topics, lessons, and exercises. |
| `/admin/exercises/[id]/edit` | Edit exercise details, starter code, test cases, limits, and reference solutions. |
| `/admin/users` | View and manage platform users. |
| `/admin/analytics` | Platform-wide usage, submission, and AI Tutor metrics. |

---

## Plan & Feature Gating (`lib/plan-gate.ts`)

| Feature | `FREE` | `PRO` | `INSTITUTION` |
| :--- | :---: | :---: | :---: |
| Daily AI Tutor Limit | `15` / day (`FREE_PLAN_DAILY_AI_LIMIT`) | Unlimited | Unlimited |
| Course Certificates | No | Yes | Yes |
| Advanced Analytics | No | Yes | Yes |
| Create Classrooms | No | No | Yes |

*(Any authenticated user can join a classroom using an invite code.)*

---

## UI & Design System

- **Design Tokens**: `styles/tokens.css` and `app/globals.css` define light/dark theme variables (via `next-themes` in `components/ThemeProvider.tsx`).
- **Component Library (`components/ui/`)**: `Avatar`, `Badge`, `Button`, `Card`, `Dialog`, `DropdownMenu`, `EmptyState`, `Input`, `MotionPage`, `PageContainer`, `ProgressBar`, `RingProgress`, `SectionHeader`, `Select`, `Sheet`, `Skeleton`, `StatCard`, `Tabs`, `Tooltip`.
- **Navigation & Power-User UX**:
  - `Navbar.tsx`: Responsive top bar with hide-on-scroll behavior, notification bell, streak indicator, theme toggle, and mobile bottom tabs.
  - `CommandPalette.tsx`: `cmdk`-powered quick navigation (`Ctrl+K` / `Cmd+K`).
  - `KeyboardShortcutsModal.tsx`: Quick reference for keyboard shortcuts.
