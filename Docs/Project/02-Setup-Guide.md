# Setup & Deployment Guide

## Prerequisites

- **Node.js**: v20+ (LTS recommended)
- **npm**: v10+ (comes with Node.js)
- **MongoDB**: Local MongoDB instance or MongoDB Atlas cluster
- **Code Executor Service** *(optional for UI/study features, required for running/submitting code)*: An HTTP service listening on `EXECUTOR_URL` (default `http://localhost:4000`) accepting `POST /execute`.
- **LLM API Key** *(optional — deterministic fallbacks are built in)*: Google Gemini (`GEMINI_API_KEY`) or OpenAI (`OPENAI_API_KEY`).

---

## Installation

From the `CodeMentor/` directory:

```bash
npm install
```

---

## Environment Variables

Create a `.env` or `.env.local` file inside `CodeMentor/` (note: `npm run seed` explicitly loads `--env-file=.env.local`). Never commit real secrets to version control.

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/codementor` or `mongodb+srv://...`). Note: `lib/db.ts` sets Google/Cloudflare DNS (`8.8.8.8`, `1.1.1.1`) for `mongodb+srv://` to avoid Windows SRV lookup issues. |
| `NEXTAUTH_SECRET` | **Yes** | — | Secret key used by NextAuth to sign JWT session tokens. |
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Public base URL of the app (used by Playwright and client links). |
| `GOOGLE_CLIENT_ID` | No | — | Google OAuth 2.0 Client ID (enables "Continue with Google" when paired with secret). |
| `GOOGLE_CLIENT_SECRET` | No | — | Google OAuth 2.0 Client Secret. |
| `LLM_PROVIDER` | No | `gemini` | Active AI provider: `gemini` or `openai`. |
| `GEMINI_API_KEY` | No | — | Google Gemini API key (used when `LLM_PROVIDER=gemini`). |
| `GEMINI_MODEL` | No | — | Optional Gemini model override. |
| `OPENAI_API_KEY` | No | — | OpenAI API key (used when `LLM_PROVIDER=openai`). |
| `OPENAI_MODEL` | No | — | Optional OpenAI model override. |
| `EXECUTOR_URL` | No | `http://localhost:4000` | Base URL of the isolated code-execution sandbox service. |
| `EXECUTOR_SHARED_SECRET` | No | `""` | Shared secret sent in the `x-executor-secret` header to the executor service. |
| `FREE_PLAN_DAILY_AI_LIMIT` | No | `15` | Daily AI Tutor request cap for users on the `FREE` plan. |

### Example `.env.local` Template

```env
MONGODB_URI=mongodb://127.0.0.1:27017/codementor
NEXTAUTH_SECRET=replace-with-a-long-random-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Optional: AI Provider (gemini | openai)
LLM_PROVIDER=gemini
GEMINI_API_KEY=
GEMINI_MODEL=
OPENAI_API_KEY=
OPENAI_MODEL=

# Code Executor Service
EXECUTOR_URL=http://localhost:4000
EXECUTOR_SHARED_SECRET=

# Plan Limits
FREE_PLAN_DAILY_AI_LIMIT=15
```

---

## Database Seeding

`scripts/seed.ts` populates default users, 4 achievement badges (`FIRST_SOLVE`, `STREAK_7`, `EXERCISES_10`, `TOPIC_MASTER`), and the curriculum from `scripts/seed-data.ts` (idempotent via `$setOnInsert`).

```bash
npm run seed
```

> **Note:** `package.json` configures `"seed": "tsx --env-file=.env.local scripts/seed.ts"`. Ensure `.env.local` exists before running `npm run seed`.

### Default Seeded Accounts

| Role | Email | Password | Plan |
| :--- | :--- | :--- | :--- |
| `ADMIN` | `admin@codementor.local` | `Admin@1234` | `PRO` |
| `LEARNER` | `learner@codementor.local` | `Learner@1234` | `FREE` |

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server on `http://localhost:3000`. |
| `npm run build` | Builds the production Next.js bundle. |
| `npm run start` | Runs the production Next.js server. |
| `npm run lint` | Runs ESLint across the project. |
| `npm run seed` | Seeds MongoDB with demo users, badges, and courses. |
| `npm run test` | Runs Vitest (`vitest run --pool=forks --poolOptions.forks.singleFork`). |

### Notes on Tests & Pilot Metrics
- `vitest.config.ts` looks for `../tests/unit/**/*.test.ts` and `../tests/api/**/*.test.ts`, and `playwright.config.ts` looks for `../tests/e2e`.
- `scripts/export-pilot-metrics.ts` exports anonymized pilot evaluation metrics (learner count, graded submissions, average active seconds with vs. without tutor, average hints per topic, AI satisfaction %, and leak-flag rate %) from MongoDB.

---

## Health Check

Verify the server and database connection at any time via:

```text
GET /api/health
```

Returns `{ "status": "ok", "database": "connected" }` when MongoDB is reachable, or `{ "status": "ok", "database": "unconfigured" }` if `MONGODB_URI` is not set.
