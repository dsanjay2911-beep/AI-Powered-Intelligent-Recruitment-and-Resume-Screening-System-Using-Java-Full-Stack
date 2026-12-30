import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

from app.services.text_preprocessor import clean_for_ml  # noqa: E402

DATASET_PATH = BASE_DIR / "datasets" / "processed" / "cleaned_resumes.csv"
MODELS_DIR = BASE_DIR / "models"
REPORTS_DIR = BASE_DIR / "reports"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
REPORTS_DIR.mkdir(parents=True, exist_ok=True)

MODEL_VERSION = "tfidf-logreg-v1.0"
RANDOM_SEED = 42


def train_and_evaluate() -> None:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}. Run training/prepare_dataset.py first.")

    df = pd.read_csv(DATASET_PATH).dropna(subset=["resume_text", "category"])
    df["clean_text"] = df["resume_text"].astype(str).map(clean_for_ml)
    df = df.drop_duplicates(subset=["clean_text"]).reset_index(drop=True)

    X = df["clean_text"].tolist()
    y = df["category"].tolist()
    categories = sorted(df["category"].unique().tolist())

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, stratify=y, random_state=RANDOM_SEED
    )

    # Fit TF-IDF strictly inside Pipeline on training split only (prevents data leakage)
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, sublinear_tf=True)),
        ("clf", LogisticRegression(max_iter=1000, random_state=RANDOM_SEED)),
    ])
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    acc = float(accuracy_score(y_test, y_pred))
    precision_w = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
    recall_w = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
    f1_w = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))
    f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
    cm = confusion_matrix(y_test, y_pred, labels=categories).tolist()
    cls_report_dict = classification_report(y_test, y_pred, output_dict=True, zero_division=0)

    # Save model pipeline and separate vectorizer copy for inspection
    joblib.dump(pipeline, MODELS_DIR / "resume_classifier.joblib")
    joblib.dump(pipeline.named_steps["tfidf"], MODELS_DIR / "tfidf_vectorizer.joblib")

    metadata = {
        "model_name": "TalentIQ Resume Category Classifier",
        "algorithm": "TF-IDF Vectorizer + Logistic Regression",
        "model_version": MODEL_VERSION,
        "dataset_source": "Synthetic academic demonstration dataset (training/prepare_dataset.py)",
        "dataset_size": len(df),
        "training_samples": len(X_train),
        "testing_samples": len(X_test),
        "supported_categories": categories,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "metrics": {
            "accuracy": round(acc, 4),
            "precision_weighted": round(precision_w, 4),
            "recall_weighted": round(recall_w, 4),
            "f1_weighted": round(f1_w, 4),
            "f1_macro": round(f1_macro, 4),
        },
        "limitations": (
            "Trained on a synthetic academic dataset. Measured accuracy reflects performance on "
            "synthetic held-out samples only and does NOT represent real-world hiring performance."
        ),
    }

    (MODELS_DIR / "model_metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    evaluation = {
        **metadata,
        "confusion_matrix_labels": categories,
        "confusion_matrix": cm,
        "per_category_report": cls_report_dict,
    }
    (REPORTS_DIR / "model_evaluation.json").write_text(json.dumps(evaluation, indent=2), encoding="utf-8")

    report_df = pd.DataFrame(cls_report_dict).transpose()
    report_df.to_csv(REPORTS_DIR / "classification_report.csv")

    print(f"Model saved: {MODELS_DIR / 'resume_classifier.joblib'}")
    print(f"Actual metrics -> accuracy={acc:.4f}, f1_weighted={f1_w:.4f}, f1_macro={f1_macro:.4f}")


if __name__ == "__main__":
    train_and_evaluate()
