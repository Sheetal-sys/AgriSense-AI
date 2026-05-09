"""Crop Agent: recommendation + yield prediction from trained models."""

from __future__ import annotations

from typing import Any

import pandas as pd

RECOMMEND_FEATURES = ["rainfall_mm", "temperature_c", "humidity", "ph"]
YIELD_FEATURES = [
    "rainfall_mm",
    "temperature_c",
    "humidity",
    "ph",
    "fertilizer_intensity",
    "area",
]
REQUIRED_INPUT_KEYS = set(YIELD_FEATURES)


def run(models: dict[str, Any], user_input: dict[str, float]) -> dict[str, Any]:
    out: dict[str, Any] = {
        "recommended_crop": None,
        "predicted_yield_kg_per_ha": None,
        "inputs": dict(user_input),
        "status": "ok",
        "error": None,
    }

    missing = REQUIRED_INPUT_KEYS - set(user_input.keys())
    if missing:
        out["status"] = "invalid_input"
        out["error"] = f"Missing keys: {sorted(missing)}"
        return out

    crop_model = models.get("crop_recommendation")
    yield_model = models.get("yield_prediction")

    if crop_model is None or yield_model is None:
        out["status"] = "models_unavailable"
        out["error"] = "Crop or yield model could not be loaded."
        return out

    try:
        X_rec = pd.DataFrame(
            [[float(user_input[k]) for k in RECOMMEND_FEATURES]],
            columns=RECOMMEND_FEATURES,
        )
        pred_crop = crop_model.predict(X_rec)
        out["recommended_crop"] = str(pred_crop[0])

        X_yield = pd.DataFrame(
            [[float(user_input[k]) for k in YIELD_FEATURES]],
            columns=YIELD_FEATURES,
        )
        pred_y = yield_model.predict(X_yield)
        out["predicted_yield_kg_per_ha"] = float(pred_y[0])
    except Exception as exc:
        out["status"] = "prediction_error"
        out["error"] = str(exc)

    return out
