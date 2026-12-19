# Struggle Predictor: Training & Usage Guide

> **In short:** CodeMentor uses a lightweight **Logistic Regression** model trained on **240 synthetic learner records** to predict whether a student is `ON_TRACK`, `MODERATE`, or `AT_RISK`—and explains *why* right on the Learner Dashboard.

---

## 1. Quick Pipeline Overview

```mermaid
flowchart LR
  G["1. Generate Data<br/>ml/generate-dataset.ts"] --> D["2. Dataset (240 rows)<br/>ml/dataset/learner-struggle-data.json"]
  D --> T["3. Train Model (npm run train:ml)<br/>ml/train-struggle-model.ts"]
  T --> M["4. Saved Weights<br/>ml/trained-struggle-model.json"]
  M --> P["5. Predictor<br/>ml/struggle-predictor.ts"]
  P --> UI["6. Learner Dashboard<br/>app/api/dashboard/learner/route.ts<br/>app/dashboard/page.tsx"]
```

---

## 2. Algorithm Used

- **Binary Logistic Regression** (L2-regularized gradient descent), implemented directly in TypeScript (`ml/train-struggle-model.ts`).
- **Why Logistic Regression?** It is fast, runs in Node.js/Next.js with zero Python dependencies, and gives clear feature weights so we can show students *which* habits are raising their risk.

---

## 3. Dataset & How We Created It

Because a new project does not start with years of real student dropout logs, we generate **reproducible synthetic training data** using `ml/generate-dataset.ts`:

- **Dataset file:** `ml/dataset/learner-struggle-data.json` (**240 samples**: 106 `AT_RISK`, 134 `ON_TRACK`).
- **How `generateDataset(240)` creates it:**
  1. Uses a fixed random seed (`42`) so it always produces the exact same 240 rows.
  2. Builds **120 struggling profiles** (lower pass rate, more failures, lower mastery, more hints, longer gaps) and **120 healthy profiles**.
  3. Uses a weighted risk formula + random noise (to create realistic borderline cases) to label each row as `1` (`AT_RISK`) or `0` (`ON_TRACK`).

### The 5 Input Features

| Feature | Meaning |
| :--- | :--- |
| `passRate` | Submission pass ratio (`0.0` to `1.0`) |
| `failedAttempts` | Number of failed submissions |
| `masteryScore` | Average topic mastery (`0` to `100`) |
| `hintsUsed` | AI hints/interactions used |
| `daysSinceLastActive` | Days since the learner was last active |

---

## 4. How We Train the Model

Run these commands from the project root:

```bash
# Optional: regenerate the 240-row synthetic dataset
npx tsx ml/generate-dataset.ts

# Train the model and update ml/trained-struggle-model.json
npm run train:ml
```

**What `train-struggle-model.ts` does:**
1. Shuffles the 240 rows (`seed = 1337`) and splits them **80% train (192 rows)** / **20% test (48 rows)**.
2. Standardizes features using **only the 192 training rows** (prevents test data leakage).
3. Runs **1,000 epochs** of gradient descent (`learningRate = 0.15`, `l2Lambda = 0.01`).
4. Saves weights, bias, and test metrics to `ml/trained-struggle-model.json`.

### Current Test Results (on 48 Held-Out Samples)

| Metric | Value | Meaning |
| :--- | :---: | :--- |
| **Accuracy** | **95.83%** | 46 / 48 test samples classified correctly |
| **Precision** | **92.00%** | 23 / 25 `AT_RISK` predictions were right |
| **Recall** | **100.00%** | Caught all 23 / 23 actual `AT_RISK` cases (0 missed) |
| **F1 Score** | **95.83%** | Balance of precision and recall |

> **Note:** These scores prove the training pipeline works on the synthetic dataset—they do not yet measure real-world student accuracy.

---

## 5. Where It Works in the App & How It Helps

1. **API (`app/api/dashboard/learner/route.ts`):** Pulls the student's live stats from MongoDB (`passRate`, `failedAttempts`, average `masteryScore`, `hintsUsed` via AI interactions, and `daysSinceLastActive` from `user.lastActiveAt`) and calls `predictStruggleRisk()` from `ml/struggle-predictor.ts`.
2. **Risk Thresholds:**
   - `ON_TRACK`: `< 40%`
   - `MODERATE`: `40% – 64%`
   - `AT_RISK`: `>= 65%`
3. **Dashboard Card (`app/dashboard/page.tsx`):** Shows the **ML Struggle Risk Predictor** card with:
   - The student's **risk percentage** and **status badge**
   - The **top 3 contributing factors** in plain English (e.g., *"Low submission pass rate"*, *"Repeated failed attempts"*, *"Inactivity gap"*)

**How it helps:** Gives learners an early, explainable heads-up on their dashboard so they can fix weak habits before falling behind—without blocking them from any content.

---

## 6. Next Improvements

1. **Use Real Data:** Replace synthetic rows with anonymized, consented learner outcomes once enough real usage logs exist.
2. **Exact Hint Tracking:** Count Socratic tutor hints separately from general AI chat interactions.
3. **Time-Based Split:** Train on earlier weeks and test on later weeks to mirror real-world forecasting.
4. **Benchmark Other Models:** Compare Logistic Regression against Decision Trees or Random Forests. (See [Future Scope](../../Future-Addons/01-Future-Scope.md) for the broader roadmap.)
