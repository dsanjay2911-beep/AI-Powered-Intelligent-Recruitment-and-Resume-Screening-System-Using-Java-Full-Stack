import json
from functools import lru_cache
from pathlib import Path
import joblib
from app.services.text_preprocessor import clean_for_ml

BASE_DIR = Path(__file__).resolve().parent.parent.parent
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "resume_classifier.joblib"
METADATA_PATH = MODELS_DIR / "model_metadata.json"

CONFIDENCE_THRESHOLD = 0.25


@lru_cache(maxsize=1)
def load_model_metadata() -> dict | None:
    if not METADATA_PATH.exists():
        return None
    return json.loads(METADATA_PATH.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def load_classifier():
    if not MODEL_PATH.exists():
        return None
    return joblib.load(MODEL_PATH)


def predict_category(resume_text: str) -> dict:
    """Predict technical resume category using the trained TF-IDF + Logistic Regression pipeline."""
    pipeline = load_classifier()
    metadata = load_model_metadata()
    if pipeline is None:
        return {
            "available": False,
            "predicted_category": None,
            "confidence": None,
            "probabilities": [],
            "model_version": None,
            "explanation": "Trained classifier artifact not found. Run training/train_model.py.",
        }

    cleaned = clean_for_ml(resume_text)
    if not cleaned or len(cleaned.split()) < 3:
        return {
            "available": True,
            "predicted_category": "UNCERTAIN",
            "confidence": 0.0,
            "probabilities": [],
            "model_version": metadata["model_version"] if metadata else "unknown",
            "explanation": "Insufficient resume text to make a category prediction.",
        }

    probs = pipeline.predict_proba([cleaned])[0]
    classes = list(pipeline.classes_)
    ranked = sorted(
        [{"category": cls, "probability": round(float(prob), 4)} for cls, prob in zip(classes, probs)],
        key=lambda x: x["probability"],
        reverse=True,
    )
    top = ranked[0]
    predicted = top["category"] if top["probability"] >= CONFIDENCE_THRESHOLD else "UNCERTAIN"

    return {
        "available": True,
        "predicted_category": predicted,
        "confidence": top["probability"],
        "probabilities": ranked[:3],
        "model_version": metadata["model_version"] if metadata else "unknown",
        "explanation": (
            f"Predicted from TF-IDF + Logistic Regression model probabilities. "
            f"Confidence is advisory only and does not guarantee candidate suitability."
        ),
    }
