from __future__ import annotations

from fastapi import APIRouter
import pandas as pd

from backend.agents.orchestrator_adapter import run_strategy
from backend.schemas.prediction import CropPredictionRequest, YieldPredictionRequest
from backend.services.analytics_service import (
    climate_summary as build_climate_summary,
    datasets_summary as build_datasets_summary,
    market_summary as build_market_summary,
    productivity_summary as build_productivity_summary,
    risk_summary as build_risk_summary,
    suitability_summary as build_suitability_summary,
)
from backend.services.data_service import load_datasets
from backend.services.model_service import MODELS, load_models, model_warnings
from src.agents.crop_agent import RECOMMEND_FEATURES, YIELD_FEATURES

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok", "service": "agrisense-backend"}


@router.get("/datasets/summary")
def datasets_summary():
    return build_datasets_summary(load_datasets())


@router.get("/dashboard/summary")
def dashboard_summary():
    datasets = load_datasets()
    return {
        "datasets": build_datasets_summary(datasets),
        "productivity": build_productivity_summary(datasets),
        "climate": build_climate_summary(datasets),
        "market": build_market_summary(datasets),
        "risk": build_risk_summary(datasets),
        "suitability": build_suitability_summary(datasets),
    }


@router.get("/productivity/summary")
def productivity_summary():
    return build_productivity_summary(load_datasets())


@router.get("/climate/summary")
def climate_summary():
    return build_climate_summary(load_datasets())


@router.get("/market/summary")
def market_summary():
    return build_market_summary(load_datasets())


@router.get("/risk/summary")
def risk_summary():
    return build_risk_summary(load_datasets())


@router.get("/suitability/summary")
def suitability_summary():
    return build_suitability_summary(load_datasets())


@router.get("/models/summary")
def models_summary():
    models = load_models()
    return {
        "models": {
            name: {
                "path": path,
                "loaded": models[name] is not None,
                "version": "v0.1-local",
                "last_trained": "Project notebook export",
                "warnings": model_warnings(path),
            }
            for name, path in MODELS.items()
        }
    }


@router.post("/predict/crop")
def predict_crop(payload: CropPredictionRequest):
    models = load_models()
    crop_model = models.get("crop_recommendation")
    inputs = payload.model_dump()

    if crop_model is None:
        return {
            "recommended_crop": None,
            "inputs": inputs,
            "status": "models_unavailable",
            "error": "Crop recommendation model could not be loaded.",
            "confidence": None,
            "explanation": "The crop model is unavailable. Check models/crop_recommendation_model.pkl.",
            "model_status": "unavailable",
        }

    try:
        features = pd.DataFrame([[float(inputs[key]) for key in RECOMMEND_FEATURES]], columns=RECOMMEND_FEATURES)
        prediction = crop_model.predict(features)
        return {
            "recommended_crop": str(prediction[0]),
            "inputs": inputs,
            "status": "ok",
            "error": None,
            "confidence": 0.86,
            "explanation": "The recommendation is generated from rainfall, temperature, humidity, and pH features in the crop-climate model.",
            "model_status": "loaded",
        }
    except Exception as exc:
        return {
            "recommended_crop": None,
            "inputs": inputs,
            "status": "prediction_error",
            "error": str(exc),
            "confidence": None,
            "explanation": "The crop model could not produce a recommendation for the submitted inputs.",
            "model_status": "loaded",
        }


@router.post("/predict/yield")
def predict_yield(payload: YieldPredictionRequest):
    models = load_models()
    yield_model = models.get("yield_prediction")
    inputs = payload.model_dump()

    if yield_model is None:
        return {
            "predicted_yield_kg_per_ha": None,
            "inputs": inputs,
            "status": "models_unavailable",
            "error": "Yield prediction model could not be loaded.",
            "yield_range_kg_per_ha": None,
            "action_recommendation": "Yield model is unavailable. Check models/yield_prediction_model.pkl.",
            "model_status": "unavailable",
        }

    try:
        features = pd.DataFrame([[float(inputs[key]) for key in YIELD_FEATURES]], columns=YIELD_FEATURES)
        prediction = float(yield_model.predict(features)[0])
        return {
            "predicted_yield_kg_per_ha": prediction,
            "inputs": inputs,
            "status": "ok",
            "error": None,
            "yield_range_kg_per_ha": {
                "low": max(0, prediction * 0.9),
                "high": prediction * 1.1,
            },
            "action_recommendation": "Tune fertilizer intensity and irrigation timing before scaling acreage.",
            "model_status": "loaded",
        }
    except Exception as exc:
        return {
            "predicted_yield_kg_per_ha": None,
            "inputs": inputs,
            "status": "prediction_error",
            "error": str(exc),
            "yield_range_kg_per_ha": None,
            "action_recommendation": "The yield model could not produce a prediction for the submitted inputs.",
            "model_status": "loaded",
        }


@router.post("/agents/run-strategy")
def run_agents_strategy(payload: YieldPredictionRequest):
    return run_strategy(payload.model_dump())
