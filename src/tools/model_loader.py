"""Safe joblib model loading with relative paths."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import joblib

from src.tools.data_loader import PROJECT_ROOT

logger = logging.getLogger(__name__)

MODEL_PATHS: dict[str, str] = {
    "crop_recommendation": "models/crop_recommendation_model.pkl",
    "yield_prediction": "models/yield_prediction_model.pkl",
}


def resolve_model_path(rel_path: str) -> Path:
    return PROJECT_ROOT / rel_path


def safe_load_model(rel_path: str) -> Any | None:
    """Load a pickled model; return None if missing or corrupt."""
    path = resolve_model_path(rel_path)
    try:
        return joblib.load(path)
    except FileNotFoundError:
        logger.warning("Model not found: %s", path)
        return None
    except Exception as exc:
        logger.warning("Failed to load model %s: %s", path, exc)
        return None


def load_all_models() -> dict[str, Any | None]:
    """Load all configured models by logical name."""
    return {name: safe_load_model(rel) for name, rel in MODEL_PATHS.items()}
