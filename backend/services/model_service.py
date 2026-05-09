from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Any
import warnings

import joblib

PROJECT_ROOT = Path(__file__).resolve().parents[2]

MODELS = {
    "crop_recommendation": "models/crop_recommendation_model.pkl",
    "yield_prediction": "models/yield_prediction_model.pkl",
}

MODEL_WARNINGS: dict[str, list[str]] = {}

@lru_cache(maxsize=None)
def load_model(rel_path: str) -> Any | None:
    path = PROJECT_ROOT / rel_path
    try:
        with warnings.catch_warnings(record=True) as caught:
            warnings.simplefilter("always")
            model = joblib.load(path)
        MODEL_WARNINGS[rel_path] = list(dict.fromkeys(str(item.message) for item in caught))
        return model
    except Exception:
        MODEL_WARNINGS[rel_path] = [f"Could not load model at {rel_path}."]
        return None


@lru_cache(maxsize=1)
def load_models() -> dict[str, Any | None]:
    return {k: load_model(v) for k, v in MODELS.items()}


def model_warnings(rel_path: str) -> list[str]:
    return MODEL_WARNINGS.get(rel_path, [])


def refresh_models() -> None:
    MODEL_WARNINGS.clear()
    load_model.cache_clear()
    load_models.cache_clear()
