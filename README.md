# CodeMentor

CodeMentor is a programming-learning platform that combines structured lessons, coding practice, and guided AI support.

## Features

- Structured programming courses and lessons.
- An in-browser code editor with automated judging for Python, JavaScript, C++, and Java through a configured code executor.
- A Socratic AI tutor that gives hints instead of simply revealing solutions.
- A learner dashboard for progress, mastery, streaks, and achievements.
- Rule-based recommendations for what to practice next.
- A Study Hub for notes, quizzes, flashcards, and Big-O practice.
- Classrooms, certificates, and administration pages.

## Run locally

Requirements: Node.js and MongoDB. Configure a code-execution service only if you want to run or submit code; AI features also work with deterministic fallbacks when no provider key is configured.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` and configure the services you use. For the full app, set `MONGODB_URI` and `NEXTAUTH_SECRET`. AI features use `GEMINI_API_KEY` by default, or `OPENAI_API_KEY` with `LLM_PROVIDER=openai`. Configure `EXECUTOR_URL` and, if required by your executor, `EXECUTOR_SHARED_SECRET` for code execution. Google sign-in credentials are optional.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## ML model

The dashboard includes an experimental, in-process TypeScript logistic-regression model trained on generated synthetic data; its displayed metrics are not evidence of performance on real learners. See [Docs/README.md](./Docs/README.md) for the implementation, how to regenerate and retrain it, and future-scope notes.

## Documentation

Start with the [documentation index](./Docs/README.md) for setup, architecture, database models, API routes, and feature details.
