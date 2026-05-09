from __future__ import annotations

from typing import Any

from backend.services.data_service import DATASETS, load_datasets
from backend.services.model_service import MODELS, load_models
from backend.utils.serializers import to_jsonable
from src.agents import crop_agent, market_agent, productivity_agent, report_agent, risk_agent, weather_agent


def run_strategy(user_input: dict[str, float]) -> dict[str, Any]:
    datasets = load_datasets()
    models = load_models()

    productivity = productivity_agent.run(
        datasets["cleaned_data"],
        datasets["state_productivity_final"],
    )
    weather = weather_agent.run(datasets["weather_engineered"])
    market = market_agent.run(datasets["market_price_processed"])
    risk = risk_agent.run(datasets["state_risk_index"])
    crop = crop_agent.run(models, user_input)
    report = report_agent.run(productivity, weather, market, risk, crop)

    return to_jsonable(
        {
            "productivity": productivity,
            "weather": weather,
            "market": market,
            "risk": risk,
            "crop": crop,
            "report": report,
            "status": {
                "datasets": {
                    name: {
                        "path": path,
                        "loaded": not datasets[name].empty,
                        "rows": int(len(datasets[name])),
                    }
                    for name, path in DATASETS.items()
                },
                "models": {
                    name: {"path": path, "loaded": models.get(name) is not None}
                    for name, path in MODELS.items()
                },
            },
        }
    )
