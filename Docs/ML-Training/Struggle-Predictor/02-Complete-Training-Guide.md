# Struggle Predictor: Complete Training Guide

> **What this guide covers:** Everything about how CodeMentor's ML model is built—**how we created the dataset, what dataset it trains on, how the training script runs, the exact output & evaluation metrics, how the app uses it for students, and what improvements we can make next.**

---

## 1. End-to-End ML Pipeline Overview

```mermaid
flowchart LR
  G["1. Dataset Generator<br/>ml/generate-dataset.ts"] --> D["2. JSON Dataset (240 rows)<br/>ml/dataset/learner-struggle-data.json"]
  D --> T["3. Trainer Script (npm run train:ml)<br/>ml/train-struggle-model.ts"]
  T --> M["4. Saved Model Artifact<br/>ml/trained-struggle-model.json"]
  M --> P["5. Inference Engine<br/>ml/struggle-predictor.ts"]
  P --> API["6. Learner Dashboard API<br/>app/api/dashboard/learner/route.ts"]
```

---

## 2. How We Created the Dataset (`ml/generate-dataset.ts`)

Because a new final-year project does not start with years of real student dropout logs, we created a **reproducible synthetic dataset generator** in `ml/generate-dataset.ts`.

### How `generateDataset(240)` Works
1. **Deterministic Randomness (`createRng(42)`):** Uses a Mulberry32 pseudo-random number generator with seed `42` so running the script always produces the exact same 240 rows.
2. **Two Learner Profiles:**
   - **First 120 rows (Struggling Profile):** Lower `passRate` (`0.05`–`0.65`), higher `failedAttempts` (`1`–`11`), lower `masteryScore` (`10`–`65`), more `hintsUsed` (`0`–`8`), and longer `daysSinceLastActive` (`0`–`22`).
   - **Next 120 rows (Healthy Profile):** Higher `passRate` (`0.45`–`1.00`), fewer `failedAttempts` (`0`–`5`), higher `masteryScore` (`45`–`100`), fewer `hintsUsed` (`0`–`5`), and recent activity (`0`–`10` days).
3. **Labeling With Realistic Noise:** A risk formula combines the 5 features and adds random noise (`(rng() - 0.5) * 2.2`) so borderline students exist:
   $$\text{riskSignal} = -2.6(\text{passRate}) + 0.24(\text{failedAttempts}) - 0.035(\text{masteryScore}) + 0.22(\text{hintsUsed}) + 0.08(\text{daysSinceLastActive}) + 0.8 + \text{noise}$$
   - If `riskSignal >= 0` → `label = 1` (`AT_RISK`)
   - If `riskSignal < 0` → `label = 0` (`ON_TRACK`)

---

## 3. On What Dataset We Train (`ml/dataset/learner-struggle-data.json`)

| Property | Value |
| :--- | :--- |
| **Total Samples** | `240` |
| **Training Set (80%)** | `192` samples |
| **Test Set (20%)** | `48` samples |
| **Positive Class (`AT_RISK`, `1`)** | `106` samples (`44.17%`) |
| **Negative Class (`ON_TRACK`, `0`)** | `134` samples (`55.83%`) |
| **Format** | JSON array of objects |

### Sample Rows from `ml/dataset/learner-struggle-data.json`

```json
[
  {
    "passRate": 0.41,
    "failedAttempts": 5,
    "masteryScore": 57,
    "hintsUsed": 5,
    "daysSinceLastActive": 4,
    "label": 1
  },
  {
    "passRate": 0.5,
    "failedAttempts": 4,
    "masteryScore": 21,
    "hintsUsed": 4,
    "daysSinceLastActive": 15,
    "label": 1
  }
]
```

---

## 4. How We Train the Model (`ml/train-struggle-model.ts`)

### Commands to Regenerate & Retrain
```bash
# Optional: regenerate the 240-row synthetic dataset
npx tsx ml/generate-dataset.ts

# Train the Logistic Regression model and save ml/trained-struggle-model.json
npm run train:ml
```

### Step-by-Step Training Workflow
1. **Deterministic Shuffle (`seed = 1337`):** Shuffles all 240 rows reproducibly so `AT_RISK` and `ON_TRACK` samples are mixed before splitting.
2. **80/20 Train-Test Split:** First `192` rows go to training; last `48` rows are held out for testing.
3. **Leak-Free Standardization:** Computes `mean` and `std` **only on the 192 training rows** (`computeStandardization`), then transforms both train and test sets. This prevents test data from leaking into training statistics.
4. **Gradient Descent Loop (`trainLogisticRegression`):**
   - **Learning Rate:** `0.15`
   - **Epochs:** `1,000`
   - **L2 Regularization (`l2Lambda`):** `0.01`
   - In every epoch, predicts probabilities for all 192 training rows, computes gradients, and updates `weights` and `bias`.
5. **Evaluation & Export:** Computes Binary Cross-Entropy loss on train & test sets, evaluates Accuracy, Precision, Recall, F1 Score, and Confusion Matrix on the 48 test samples, and writes everything to `ml/trained-struggle-model.json`.

---

## 5. Training Output & Evaluation Metrics

Here are the actual values saved in `ml/trained-struggle-model.json`:

### A. Learned Standardization & Weights

| Feature | Training Mean ($\mu$) | Training Std ($\sigma$) | Learned Weight ($w$) | Plain-English Meaning |
| :--- | :---: | :---: | :---: | :--- |
| `passRate` | `0.5341` | `0.2549` | **`-2.3181`** | Strongest protective factor: higher pass rate sharply lowers risk |
| `masteryScore` | `55.2344` | `22.5945` | **`-1.9656`** | Second protective factor: higher mastery lowers risk |
| `failedAttempts` | `4.0833` | `2.7297` | **`+1.5187`** | Strongest risk factor: repeated failures raise risk |
| `hintsUsed` | `3.2708` | `2.0791` | **`+0.8082`** | High hint reliance slightly raises risk |
| `daysSinceLastActive` | `8.4427` | `5.7352` | **`+0.7746`** | Longer inactivity slightly raises risk |
| **Bias ($b$)** | — | — | **`-1.0030`** | Baseline offset before features are added |

### B. Evaluation Metrics (on the 48 Held-Out Test Samples)

| Metric | Value | What It Means in Plain English |
| :--- | :---: | :--- |
| **Train Loss** | `0.1144` | Average prediction error on the 192 training samples (lower is better) |
| **Test Loss** | `0.0916` | Average error on the 48 unseen test samples (close to train loss = no overfitting) |
| **Accuracy** | **`95.83%`** | `46` out of `48` test samples were classified correctly |
| **Precision** | **`92.00%`** | When the model predicts `AT_RISK`, it is right `23 / 25` times |
| **Recall** | **`100.00%`** | It caught all `23 / 23` actual `AT_RISK` cases in the test set (0 missed) |
| **F1 Score** | **`95.83%`** | Harmonic mean of Precision and Recall |

### C. Confusion Matrix (`48` Test Samples)

| | Predicted: `AT_RISK` (`1`) | Predicted: `ON_TRACK` (`0`) |
| :--- | :---: | :---: |
| **Actual: `AT_RISK` (`1`)** | **TP = 23** (Correctly flagged) | **FN = 0** (Missed struggling student) |
| **Actual: `ON_TRACK` (`0`)** | **FP = 2** (False alarm) | **TN = 23** (Correctly marked on track) |

> **Remember:** These metrics prove the TypeScript trainer works mathematically on the synthetic dataset—they do **not** measure real-world student prediction accuracy yet.

---

## 6. How CodeMentor Uses the Model & Helps Students

In `app/api/dashboard/learner/route.ts`, the learner dashboard loads up to `200` recent `SUBMIT`-mode submissions, topic masteries, AI interaction counts, and the learner's last-active timestamp, then calls `predictStruggleRisk()` from `ml/struggle-predictor.ts`:

| Model Input | Live Application Source |
| :--- | :--- |
| `passRate` | `passedSubmissions / totalAttempts` (defaults to `0.75` if no submissions yet) |
| `failedAttempts` | `totalAttempts - passedSubmissions` |
| `masteryScore` | Mean `TopicMastery.masteryScore` (defaults to `60` if none recorded) |
| `hintsUsed` | Total `AIInteraction` count for the user (used as a hint-use proxy) |
| `daysSinceLastActive` | Days elapsed since `user.lastActiveDate` |

### Runtime Output Returned to the Dashboard
- **`probability`** (`0.0` – `1.0`) and **`riskPercent`** (`0` – `100`)
- **`label`**: `ON_TRACK` (`< 0.40`), `MODERATE` (`0.40` – `0.64`), or `AT_RISK` (`>= 0.65`)
- **`topFactors`**: Up to 3 human-readable reasons ranked by feature contribution (e.g., *"Low submission pass rate (30%)"*, *"Repeated failed attempts (6)"*, *"Inactivity gap (9 days since active)"*)

**Student Benefit:** Gives learners an early, explainable self-check signal on their dashboard without locking them out or overriding the transparent rule-based `/api/recommendations` engine (`rules/recommendations.ts`).

---

## 7. Further Improvements & Add-ons We Can Do

1. **Replace Synthetic Data With Real Consented Outcomes:** Collect anonymized, consented learner cohorts (e.g., whether a student actually dropped off or failed a module within 14 days) and retrain on real labels.
2. **Track Exact Hint Usage:** Separate Socratic tutor hint requests (`hintLevel` 1–3) from general study-hub AI calls instead of using total `AIInteraction` count as a proxy.
3. **Time-Based Validation Split:** Instead of a random 80/20 split, train on earlier cohorts/weeks and test on later weeks to simulate real deployment.
4. **Compare More Algorithms:** Benchmark Logistic Regression against Decision Trees, Random Forests, or Gradient Boosted Trees (e.g., in Python `scikit-learn` or TypeScript) to see if non-linear interactions improve accuracy.
5. **Probability Calibration & Fairness Checks:** Verify that predicted `70%` risk actually corresponds to `~70%` struggle rate and check performance across beginner vs. advanced learners.
6. **Educator Alert Workflows:** Surface opt-in risk trends in the Classroom/Admin portal so instructors can offer timely office-hour support. (See [Future Scope](../../Future-Addons/01-Future-Scope.md) for the broader product roadmap.)
