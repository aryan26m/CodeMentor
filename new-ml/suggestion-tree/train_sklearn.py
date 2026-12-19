"""
Optional Python scikit-learn trainer & Random Forest benchmark script.
Generates the same trained-tree.json format consumed by Next.js (no Python server needed at runtime).

Usage:
  pip install scikit-learn numpy
  python new-ml/suggestion-tree/train_sklearn.py
"""

import json
from datetime import datetime, timezone
from pathlib import Path

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "dataset" / "suggestion-training-data.json"
OUT_PATH = BASE_DIR / "trained-tree.json"

FEATURE_NAMES = [
    "skillLevelCode",
    "modeCode",
    "trackCode",
    "languageCode",
    "topicMasteryScore",
    "recentPassRate",
    "sheetProgressRatio",
    "timeRatio",
    "gaveUpOrSkipped",
    "consecutiveFailures",
    "errorTypeCode",
    "errorRepeatCount",
    "hintsUsedOnCurrent",
    "daysSinceLastSolved",
    "solvedWithHeavyHints",
]

CLASSES = [
    "READ_CONCEPT_NOTES",
    "SOLVE_EASIER_FOUNDATION",
    "SOLVE_SIMILAR_PATTERN",
    "PRACTICE_OPTIMIZATION_VARIANT",
    "SPACED_REVISION_RECALL",
    "STEP_UP_CHALLENGE",
]

SKILL_MAP = {"BEGINNER": 0, "INTERMEDIATE": 1, "ADVANCED": 2}
MODE_MAP = {"PRACTICE": 0, "REVISION": 1, "INTERVIEW_PREP": 2}
TRACK_MAP = {"DSA": 0, "LANGUAGE": 1}
LANG_MAP = {"PYTHON": 0, "CPP": 1, "JAVASCRIPT": 2}
ERR_MAP = {
    "NONE": 0,
    "SYNTAX": 1,
    "RUNTIME_ERROR": 2,
    "TLE_COMPLEXITY": 3,
    "LOGIC_EDGE_CASE": 4,
    "WRONG_APPROACH": 5,
}


def encode_row(s: dict) -> list[float]:
    return [
        SKILL_MAP[s["skillLevel"]],
        MODE_MAP[s["mode"]],
        TRACK_MAP[s["track"]],
        LANG_MAP[s["language"]],
        float(s["topicMasteryScore"]),
        float(s["recentPassRate"]),
        float(s["sheetProgressRatio"]),
        float(s["timeRatio"]),
        float(s["gaveUpOrSkipped"]),
        float(s["consecutiveFailures"]),
        ERR_MAP[s["repeatedErrorType"]],
        float(s["errorRepeatCount"]),
        float(s["hintsUsedOnCurrent"]),
        float(s["daysSinceLastSolved"]),
        float(s["solvedWithHeavyHints"]),
    ]


def export_node(tree, node_id: int, class_names: list[str]) -> dict:
    left_id = int(tree.children_left[node_id])
    right_id = int(tree.children_right[node_id])
    counts = tree.value[node_id][0]
    total = float(counts.sum()) or 1.0
    best_idx = int(counts.argmax())
    if left_id == right_id:
        return {
            "type": "leaf",
            "prediction": class_names[best_idx],
            "classCounts": {class_names[i]: int(round(counts[i] * tree.n_node_samples[node_id] / total)) for i in range(len(class_names)) if counts[i] > 0},
            "confidence": round(float(counts[best_idx] / total), 4),
        }
    return {
        "type": "split",
        "feature": FEATURE_NAMES[int(tree.feature[node_id])],
        "threshold": round(float(tree.threshold[node_id]), 4),
        "left": export_node(tree, left_id, class_names),
        "right": export_node(tree, right_id, class_names),
    }


def main():
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Missing {DATA_PATH}. Run `npm run train:tree` first to generate the dataset.")

    samples = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    X = [encode_row(s) for s in samples]
    y = [s["label"] for s in samples]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    dt = DecisionTreeClassifier(criterion="gini", max_depth=6, min_samples_split=8, random_state=42)
    dt.fit(X_train, y_train)
    dt_preds = dt.predict(X_test)

    rf = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_test)

    print("=== Decision Tree vs Random Forest ===")
    print(f"Decision Tree Accuracy: {accuracy_score(y_test, dt_preds):.4f} | Macro F1: {f1_score(y_test, dt_preds, average='macro'):.4f}")
    print(f"Random Forest Accuracy: {accuracy_score(y_test, rf_preds):.4f} | Macro F1: {f1_score(y_test, rf_preds, average='macro'):.4f}")
    print("\nDecision Tree Classification Report:")
    print(classification_report(y_test, dt_preds))

    cm_raw = confusion_matrix(y_test, dt_preds, labels=CLASSES)
    cm_dict = {CLASSES[i]: {CLASSES[j]: int(cm_raw[i][j]) for j in range(len(CLASSES))} for i in range(len(CLASSES))}

    report = classification_report(y_test, dt_preds, labels=CLASSES, output_dict=True, zero_division=0)
    per_class = {
        cls: {
            "precision": round(float(report[cls]["precision"]), 4),
            "recall": round(float(report[cls]["recall"]), 4),
            "f1": round(float(report[cls]["f1-score"]), 4),
            "support": int(report[cls]["support"]),
        }
        for cls in CLASSES
    }

    dist = {}
    for label in y:
        dist[label] = dist.get(label, 0) + 1

    artifact = {
        "algorithm": "CART Decision Tree (scikit-learn, Gini Impurity)",
        "version": "1.0.0",
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "featureNames": FEATURE_NAMES,
        "classes": CLASSES,
        "hyperparameters": {
            "criterion": "gini",
            "maxDepth": 6,
            "minSamplesSplit": 8,
            "trainSplitRatio": 0.8,
        },
        "datasetStats": {
            "totalSamples": len(samples),
            "trainSamples": len(X_train),
            "testSamples": len(X_test),
            "classDistribution": dist,
        },
        "metrics": {
            "accuracy": round(float(accuracy_score(y_test, dt_preds)), 4),
            "macroF1": round(float(f1_score(y_test, dt_preds, average="macro")), 4),
            "perClass": per_class,
            "confusionMatrix": cm_dict,
        },
        "tree": export_node(dt.tree_, 0, list(dt.classes_)),
    }

    OUT_PATH.write_text(json.dumps(artifact, indent=2), encoding="utf-8")
    print(f"Exported scikit-learn tree -> {OUT_PATH}")


if __name__ == "__main__":
    main()
