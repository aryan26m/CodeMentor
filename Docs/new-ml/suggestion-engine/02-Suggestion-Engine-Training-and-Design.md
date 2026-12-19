# Suggestion Engine: Dataset, Features, Training & App Guide

> **In short:** Our new **Decision Tree Suggestion Engine** (`new-ml/suggestion-tree/`) acts like a personal mentor on `/dsa-practice`. It looks at a student's skill level, topic mastery, **repeated error type**, and **time taken (`timeRatio`)**, and picks the exact **next question, note, hint, or course** from your sheets and repos.
>
> *(Your existing Logistic Regression Struggle Predictor in `ml/` stays untouched on `/dashboard`.)*

---

## 1. Complete Flow (Big Picture)

```mermaid
flowchart LR
  S[".agent/DSA-SHEETS<br/>(284 curated files)"] --> I["Ingest Script<br/>scripts/ingest-dsa-repos.ts"]
  R[".agent/dsa-repos<br/>(10 open-source repos)"] --> I
  I --> DB["MongoDB Question & Notes Bank<br/>(DsaQuestion, DsaNote)"]
  L["Live Student State<br/>(Submissions, Mistakes, Time)"] --> E["Error Classifier<br/>lib/error-classifier.ts"]
  E --> T["Decision Tree<br/>new-ml/suggestion-tree/"]
  T -->|"Predicts Action + Path"| K["Question & Note Ranker<br/>lib/dsa-suggester.ts"]
  DB --> K
  K --> UI["/dsa-practice + Remedial Queue"]
```

---

## 2. How We Create the Dataset (Two Separate Datasets)

### A. Real Questions, Notes & Sheets Bank
We pull real content from two folders already in the project:
1. **Primary Curriculum — `.agent/DSA-SHEETS/` (284 files):**
   - `SDE Sheet Striver` (111 files)
   - `Love Babbar DSA Sheet` (115 files)
   - `DP Sheet Striver` (46 files)
   - `A to Z DSA Sheet Striver` (12 files)
2. **Extra Practice & Notes Pool — `.agent/dsa-repos/` (10 repos):**
   - `dsa-leetcode-questions/leetcode_question.csv` (titles, difficulty, topics, URLs)
   - `leetcode-companywise-interview-questions/` & `Company_Wise_Leetcode/` (company tags)
   - `leetcode-master/` & `interviews/` (pattern notes & explanations)
   - `Python/` & `C-Plus-Plus/` (language-specific reference solutions)

All questions are **deduplicated by slug** so they keep their `sheetTags[]`, `companyTags[]`, and **language-aware note links** (`python`, `cpp`, `js`).

### B. Decision Tree Training Dataset (`new-ml/suggestion-tree/generate-training-data.ts`)
- Because a new platform doesn't have years of real student history yet, we bootstrap with **~1,200 synthetic scenarios** (with realistic noise & borderline cases) mapping **15 learner features → 1 of 6 actions**.
- **Important for Viva/Review:** Once deployed, `POST /api/dsa/feedback` logs *real* user outcomes (accepted? solved? did `errorRepeatCount` or `timeRatio` improve?), allowing future retraining on **real data** instead of synthetic data.

---

## 3. All 15 Features the Model Uses

| Group | Feature | What It Means |
| :--- | :--- | :--- |
| **Profile & Context** | `skillLevel` | `BEGINNER` / `INTERMEDIATE` / `ADVANCED` |
| | `mode` | `PRACTICE` / `REVISION` / `INTERVIEW_PREP` |
| | `track` | `DSA` / `LANGUAGE` |
| | `language` | `PYTHON` / `CPP` / `JAVASCRIPT` |
| **Mastery & Speed** | `topicMasteryScore` | `0` – `100` mastery in current topic |
| | `recentPassRate` | Pass ratio of last 10 submissions (`0.0` – `1.0`) |
| | `sheetProgressRatio` | Solved / total questions in active sheet |
| | **`timeRatio`** | `actualTimeMinutes / expectedMinutes(skillLevel, difficulty)` |
| | `gaveUpOrSkipped` | `1` if student gave up or revealed solution |
| **Error Signals** | `consecutiveFailures` | How many times they failed in a row |
| | `repeatedErrorType` | `NONE` / `SYNTAX` / `RUNTIME_ERROR` / `TLE_COMPLEXITY` / `LOGIC_EDGE_CASE` / `WRONG_APPROACH` |
| | `errorRepeatCount` | How many times the *same* error happened in the last 5 attempts |
| | `hintsUsedOnCurrent` | Hints used on the current problem |
| **Revision** | `daysSinceLastSolved` | Days since last `ACCEPTED` in this topic/question |
| | `solvedWithHeavyHints` | `1` if last solve used `>= 2` hints |

### Skill-Adjusted `expectedMinutes(skillLevel, difficulty)`
| Skill Level | `EASY` | `MEDIUM` | `HARD` |
| :--- | :---: | :---: | :---: |
| **`BEGINNER`** | `40 min` | `65 min` | `90 min` |
| **`INTERMEDIATE`** | `25 min` | `40 min` | `60 min` |
| **`ADVANCED`** | `15 min` | `25 min` | `45 min` |

So taking 40 minutes on an `EASY` question is `timeRatio = 1.0` for a **Beginner** (normal!), but `timeRatio = 2.67` for an **Advanced** learner (slow!).

### Automatic Error Detection (`lib/error-classifier.ts`)
- `SyntaxError` / compile error → `SYNTAX`
- `TIME_LIMIT_EXCEEDED` → `TLE_COMPLEXITY`
- `IndexError`, `ZeroDivisionError`, segfault → `RUNTIME_ERROR`
- Partial pass failing hidden edge tests → `LOGIC_EDGE_CASE`
- Most tests fail / wrong algorithm → `WRONG_APPROACH`

---

## 4. The 6 Actions the Decision Tree Predicts

| Predicted Action | Example Trigger | What Student Sees |
| :--- | :--- | :--- |
| **`READ_CONCEPT_NOTES`** | Beginner with low mastery, or repeated `SYNTAX` / `WRONG_APPROACH` | Language-specific concept notes before coding |
| **`SOLVE_EASIER_FOUNDATION`** | Repeated failures or gave up on a sheet item | **Remedial Detour Pack** inserted right above the stuck item (1–2 easier questions + notes + hint + existing `Course`/`Lesson` link) |
| **`SOLVE_SIMILAR_PATTERN`** | Repeated `LOGIC_EDGE_CASE`, or **`timeRatio >= 3.0`** (3×–4× expected time, even if passed!) | Same-type reinforcement question to build speed & confidence |
| **`PRACTICE_OPTIMIZATION_VARIANT`** | Repeated `TLE_COMPLEXITY` | Follow-up question focused on faster time/space complexity |
| **`SPACED_REVISION_RECALL`** | Revision mode + `daysSinceLastSolved >= 7` or solved with heavy hints | Resurfaces overdue solved problem with hints hidden |
| **`STEP_UP_CHALLENGE`** | High mastery, high pass rate, `0` consecutive failures | Next harder problem in the active sheet |

---

## 5. How We Train the Model

We support **two ways** to produce `new-ml/suggestion-tree/trained-tree.json`:

1. **Recommended (Best for Viva/Reports): Python `scikit-learn` (`new-ml/suggestion-tree/train_sklearn.py`)**
   - Splits data **80% train / 20% test** (stratified across all 6 actions).
   - Trains `DecisionTreeClassifier(criterion="gini", max_depth=6, min_samples_split=8)`.
   - Also trains a `RandomForestClassifier` to compare accuracy & F1.
   - Generates visual **Decision Tree diagram** and **Confusion Matrix** plots.
   - Exports the final tree as **`trained-tree.json`** so Next.js runs it in `< 0.1ms` with **no Python server needed**.
2. **Optional Pure TypeScript (`new-ml/suggestion-tree/train-decision-tree.ts`)**
   - Same CART + Gini logic directly in TypeScript (`npm run train:tree`).

---

## 6. How We Measure Success

- **Offline (Before Launch):** Accuracy, per-class Precision / Recall / F1, Confusion Matrix, and Decision Tree vs Random Forest comparison.
- **Online (Real Students):**
  - Did the student's **pass rate go up** on the suggested question?
  - Did **`errorRepeatCount` drop**?
  - After taking 3×–4× expected time, did **`timeRatio` improve** on the follow-up same-type question?
  - Suggestion acceptance rate.

---

> **Next reading:** If any ML word or formula above felt new, read [01-ML-Basics-and-Formulas-From-Zero.md](./01-ML-Basics-and-Formulas-From-Zero.md).
