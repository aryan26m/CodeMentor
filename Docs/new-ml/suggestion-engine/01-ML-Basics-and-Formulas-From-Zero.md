# ML Basics & Formulas From Zero (Teacher Guide)

> **Who this is for:** Complete beginners. No math or ML background needed! Every concept used in our **Decision Tree Suggestion Engine** (`new-ml/suggestion-tree/`) is explained simply with tiny examples.

---

## 1. What Is Machine Learning (in 1 Line)?

- **Normal coding (`if-else`):** You write the exact rules yourself.
- **Machine Learning (ML):** You give the computer **examples (data)**, and the computer **learns the best rules** by itself.

Think of a teacher grading students:
- Input (**Features**): pass rate, failed attempts, time taken, errors made, days since last practice.
- Output (**Label / Action**): *"Read notes"*, *"Try an easier question"*, *"Practice optimization"*, *"Move to harder question"*.

---

## 2. What Is a Decision Tree?

A **Decision Tree** works just like a **20-Questions flowchart**:

```mermaid
flowchart TD
  Q1["Did the student fail 2+ times in a row?"]
  Q1 -->|"Yes"| Q2["Is it a Syntax error?"]
  Q2 -->|"Yes"| A1["Action: READ_CONCEPT_NOTES"]
  Q2 -->|"No"| A2["Action: SOLVE_EASIER_FOUNDATION"]
  Q1 -->|"No"| Q3["Did they take 3x+ longer than expected?"]
  Q3 -->|"Yes"| A3["Action: SOLVE_SIMILAR_PATTERN"]
  Q3 -->|"No"| A4["Action: STEP_UP_CHALLENGE"]
```

- **Root Node:** The first, most important question at the top.
- **Internal Node:** A follow-up question in the middle.
- **Branch:** The `Yes` or `No` arrow.
- **Leaf Node:** The final answer (our predicted suggestion action).

**Why we chose it (CART = Classification and Regression Trees):**
It is **100% explainable**—we can show the student the exact path of questions that led to their suggestion!

---

## 3. How Does the Tree Decide *Which* Question to Ask First?

It wants to split messy, mixed groups into **pure** groups (where almost everyone has the same action).

### Concept A: Gini Impurity (Our Main Formula)

**Gini Impurity** measures *"How mixed-up is this group?"*
- `Gini = 0` → **100% pure** (everyone in the group has the exact same answer — perfect!)
- `Gini = 0.5` → **50/50 mixed** (for 2 classes — very messy!)

Formula:
$$G = 1 - \sum_{i=1}^{C} p_i^2$$

Where:
- $C$ = number of classes (actions)
- $p_i$ = fraction of students in class $i$

#### Tiny Worked Example
Suppose a group has **10 students**:
- `8` need `READ_CONCEPT_NOTES` ($p_1 = 8/10 = 0.8$)
- `2` need `STEP_UP_CHALLENGE` ($p_2 = 2/10 = 0.2$)

$$G = 1 - (0.8^2 + 0.2^2) = 1 - (0.64 + 0.04) = 0.32$$

Compare that with a 5/5 split:
$$G = 1 - (0.5^2 + 0.5^2) = 1 - (0.25 + 0.25) = 0.50$$

Since **0.32 is lower than 0.50**, the `8/2` split is cleaner! The tree tests all features and picks the split that gives the **lowest weighted Gini score**.

### Concept B: Entropy (Alternative to Gini)
$$H = -\sum_{i=1}^{C} p_i \log_2(p_i)$$

Works the same way (`0` = pure, higher = messy). We use **Gini** because it is slightly faster (no logarithm) and gives almost identical trees.

---

## 4. What Is Overfitting & Pruning?

- **Overfitting (Memorizing):** If a tree grows super deep (say depth 25), it memorizes every single training example—even random mistakes/noise—so it fails on new students.
- **Underfitting (Too Simple):** If a tree has depth 1, it only asks one question and misses important patterns.
- **Pre-Pruning (Our Fix):** We stop the tree from growing too deep using two safety limits:
  - `maxDepth = 6` → at most 6 questions in a row
  - `minSamplesSplit = 8` → don't split a group with fewer than 8 students

---

## 5. What Is a Random Forest? (For Comparison)

- **Decision Tree:** 1 single tree (fast, super easy to explain, can be slightly sensitive to data changes).
- **Random Forest:** Builds **100 different trees** and takes a **majority vote**.
  - More stable and often slightly more accurate,
  - Harder to show one simple path to a student.
- That is why we **benchmark both** in `train_sklearn.py`, then use the **Decision Tree** for the live student UI.

---

## 6. Train / Test Split (Never Cheat on the Exam!)

If you test a student using the **exact same questions** they memorized while studying, you don't know if they truly learned.

So we split our dataset:
- **80% Training Set:** The tree learns its questions/rules from these rows.
- **20% Test Set (Hidden):** Never shown during training. We grade the tree on these unseen rows.

---

## 7. How Do We Grade the Model? (All Evaluation Formulas)

Imagine the model predicts `READ_CONCEPT_NOTES` vs *other*:
- **TP (True Positive):** Predicted `YES`, actually `YES` (correct!)
- **TN (True Negative):** Predicted `NO`, actually `NO` (correct!)
- **FP (False Positive):** Predicted `YES`, actually `NO` (false alarm)
- **FN (False Negative):** Predicted `NO`, actually `YES` (missed it!)

| Metric | Simple Meaning | Formula |
| :--- | :--- | :---: |
| **Accuracy** | Overall % of correct predictions | $\frac{TP + TN}{TP + TN + FP + FN}$ |
| **Precision** | When the model predicts an action, how often is it right? | $\frac{TP}{TP + FP}$ |
| **Recall** | Out of all students who *needed* that action, how many did we catch? | $\frac{TP}{TP + FN}$ |
| **F1 Score** | Balanced score combining Precision & Recall | $2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$ |

- **Confusion Matrix:** A grid showing actual actions (rows) vs predicted actions (columns) so you can instantly see *which* actions get confused with each other.
