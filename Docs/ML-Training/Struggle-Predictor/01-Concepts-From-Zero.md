# Struggle Predictor: Concepts From Zero (Zero to Hero)

> **Who this guide is for:** Anyone new to Machine Learning (ML) or algorithms—including final-year project reviewers and students—who wants to understand **what algorithm CodeMentor uses, how it works mathematically, and how it learns step-by-step** using a small example.

---

## 1. What Problem Does It Solve?

In an online coding platform, a student might quietly fall behind before asking for help. CodeMentor includes an experimental **Struggle Predictor** (`ml/struggle-predictor.ts`) that looks at 5 simple learning signals and outputs a **risk probability between 0% and 100%** indicating whether a student is:

- **`ON_TRACK`** (probability < 40%)
- **`MODERATE`** (probability 40% – 64%)
- **`AT_RISK`** (probability ≥ 65%)

---

## 2. What Algorithm Did We Use?

We used **Binary Logistic Regression with L2-Regularized Gradient Descent**, written from scratch in pure TypeScript (`ml/train-struggle-model.ts`) with zero external ML libraries.

### Why "Binary" and Why "Logistic Regression"?
- **Binary** means there are only **two** target answers during training:
  - `1` = `AT_RISK` (student is struggling)
  - `0` = `ON_TRACK` (student is doing fine)
- **Logistic Regression** is a classic supervised classification algorithm. Despite the word "regression" in its name, it is used for **classification**—it predicts the **probability** that an input belongs to class `1`.

> **Real-Life Analogy:** Think of it like a teacher calculating a student's risk score by giving each habit a weight (e.g., *failed attempts* adds risk, *high pass rate* reduces risk), adding them up, and passing the total through a smooth **0%–100% probability converter**.

---

## 3. The 5 Input Features

Every student snapshot is represented by **5 numbers**:

| # | Feature Name | Range | Meaning | Effect on Struggle Risk |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `passRate` | `0.0` – `1.0` | Fraction of submitted exercises that passed | Higher pass rate → **Lower** risk |
| 2 | `failedAttempts` | `0` – `15+` | Count of failed submissions | More failures → **Higher** risk |
| 3 | `masteryScore` | `0` – `100` | Average topic mastery score | Higher mastery → **Lower** risk |
| 4 | `hintsUsed` | `0` – `10+` | Number of AI tutor hints/interactions used | More hints → **Higher** risk |
| 5 | `daysSinceLastActive` | `0` – `30+` | Days since the student last practiced | Longer gap → **Higher** risk |

### Why Do We Standardize Inputs First?
Notice that `passRate` is tiny (`0.0` to `1.0`) while `masteryScore` is large (`0` to `100`). If we fed raw numbers directly into the formula, `masteryScore` would dominate just because its numbers are bigger.

To make all 5 features fair, we apply **Z-score standardization** using the training data's mean ($\mu$) and standard deviation ($\sigma$):

$$x_{\text{scaled}} = \frac{x_{\text{raw}} - \mu}{\sigma}$$

After standardization, every feature has a mean near `0` and a standard deviation of `1`.

---

## 4. How the Model Makes a Prediction (3 Steps)

```mermaid
flowchart LR
  A["5 Raw Features<br/>(passRate, failedAttempts, ...)"] --> B["1. Standardize<br/>(x - mean) / std"]
  B --> C["2. Weighted Sum<br/>z = bias + w1·x1 + ... + w5·x5"]
  C --> D["3. Sigmoid Function<br/>P = 1 / (1 + e^-z)"]
  D --> E["Risk Probability (0% - 100%)<br/>ON_TRACK / MODERATE / AT_RISK"]
```

### Step 1: Weighted Sum ($z$)
The model multiplies each standardized feature by its learned **weight** ($w$) and adds a **bias** ($b$):

$$z = b + (w_1 \cdot x_1) + (w_2 \cdot x_2) + (w_3 \cdot x_3) + (w_4 \cdot x_4) + (w_5 \cdot x_5)$$

- Positive weight ($w > 0$): pushes $z$ **up** (increases risk).
- Negative weight ($w < 0$): pushes $z$ **down** (decreases risk).

### Step 2: Sigmoid Activation ($\sigma(z)$)
$z$ can be any number from $-\infty$ to $+\infty$. The **Sigmoid function** squashes $z$ into a clean probability between `0` and `1`:

$$\sigma(z) = \frac{1}{1 + e^{-z}}$$

- If $z = 0$, $\sigma(0) = 0.5$ (**50%** risk).
- If $z = +3$, $\sigma(3) \approx 0.953$ (**95.3%** risk).
- If $z = -3$, $\sigma(-3) \approx 0.047$ (**4.7%** risk).

---

## 5. How It Trains: Step-by-Step With a Small Example

Training means **finding the best weights ($w$) and bias ($b$)** so that predicted probabilities match the true labels (`0` or `1`) as closely as possible.

### Key Concepts in Training
1. **Binary Cross-Entropy Loss (Log Loss):** Measures how wrong the model is.
   - If true label is `1` and model predicts `0.95`, loss is tiny (`0.051`).
   - If true label is `1` and model predicts `0.10`, loss is huge (`2.303`).
2. **Gradient Descent:** An iterative loop that nudges each weight in the direction that *reduces* the loss.
   - **Learning Rate ($\alpha = 0.15$):** Controls how big each nudge is. Too big → overshoots; too small → learns too slowly.
   - **Epochs (`1,000`):** How many full passes the algorithm makes over the entire training dataset.
3. **L2 Regularization ($\lambda = 0.01$):** Adds a small penalty for large weights so the model stays smooth and does not overfit to noise.

### Small Worked Example (1 Student, 1 Training Step)

Suppose we start with **all weights = `0`** and **bias = `0`**, and we have **1 struggling student** (`label = 1`) whose standardized features are:

- `x1 (passRate)` = `-1.2` (below average pass rate)
- `x2 (failedAttempts)` = `+1.5` (above average failures)
- `x3 (masteryScore)` = `-1.0` (below average mastery)
- `x4 (hintsUsed)` = `+0.8` (above average hints)
- `x5 (daysSinceLastActive)` = `+0.5` (inactive for a bit)

**Epoch 1 — Forward Pass (Guess):**
1. $z = 0 + (0)(-1.2) + (0)(1.5) + (0)(-1.0) + (0)(0.8) + (0)(0.5) = 0$
2. $\text{pred} = \sigma(0) = \frac{1}{1 + e^0} = 0.50$ (50% guess)
3. $\text{error} = \text{pred} - \text{actual} = 0.50 - 1 = -0.50$ (our guess was too low!)

**Epoch 1 — Backward Pass (Update Weights with learning rate $\alpha = 0.15$):**
Using the gradient formula $w_j \leftarrow w_j - \alpha \cdot (\text{error} \cdot x_j)$:

- `bias`: $0 - 0.15 \times (-0.50) = +0.075$
- `w1 (passRate)`: $0 - 0.15 \times (-0.50 \times -1.2) = \mathbf{-0.090}$ *(became negative!)*
- `w2 (failedAttempts)`: $0 - 0.15 \times (-0.50 \times 1.5) = \mathbf{+0.1125}$ *(became positive!)*
- `w3 (masteryScore)`: $0 - 0.15 \times (-0.50 \times -1.0) = \mathbf{-0.075}$ *(became negative!)*
- `w4 (hintsUsed)`: $0 - 0.15 \times (-0.50 \times 0.8) = \mathbf{+0.060}$ *(became positive!)*
- `w5 (daysSinceLastActive)`: $0 - 0.15 \times (-0.50 \times 0.5) = \mathbf{+0.0375}$ *(became positive!)*

Look at what just happened in **a single step**: the model automatically discovered that `passRate` and `masteryScore` should have **negative** weights (they reduce risk), while `failedAttempts`, `hintsUsed`, and `daysSinceLastActive` should have **positive** weights (they increase risk)!

In CodeMentor, this exact update runs across **192 training samples** for **1,000 epochs**, converging to the final saved weights in `ml/trained-struggle-model.json`.

---

## 6. Important Honesty Note (Synthetic Data)

CodeMentor's current dataset (`240` samples) is **synthetically generated** by a formula in `ml/generate-dataset.ts` rather than collected from real historical student outcomes. That means the model is an **educational ML prototype** demonstrating end-to-end training, evaluation, and inference—not a clinically validated dropout predictor.

👉 **Next:** Read [02 — Complete Training Guide](./02-Complete-Training-Guide.md) to see how the dataset was built, how `npm run train:ml` trains the model, the exact output metrics, and future improvements.
