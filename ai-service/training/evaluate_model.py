import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
EVAL_PATH = BASE_DIR / "reports" / "model_evaluation.json"


def print_evaluation_summary() -> None:
    if not EVAL_PATH.exists():
        raise FileNotFoundError("No evaluation report found. Run training/train_model.py first.")
    data = json.loads(EVAL_PATH.read_text(encoding="utf-8"))
    print(f"Model: {data['model_name']} ({data['model_version']})")
    print(f"Dataset size: {data['dataset_size']} (train={data['training_samples']}, test={data['testing_samples']})")
    print(f"Metrics: {json.dumps(data['metrics'], indent=2)}")
    print(f"Limitations: {data['limitations']}")


if __name__ == "__main__":
    print_evaluation_summary()
