"""Orchestrator: load data/models, run all agents, return combined recommendation."""

from __future__ import annotations

from typing import Any

import pandas as pd

from src.agents import crop_agent as crop_mod
from src.agents import market_agent as market_mod
from src.agents import productivity_agent as prod_mod
from src.agents import report_agent as report_mod
from src.agents import risk_agent as risk_mod
from src.agents import weather_agent as weather_mod
from src.tools.data_loader import DATA_PATHS, load_all_datasets
from src.tools.model_loader import MODEL_PATHS, load_all_models


def run_all(
    user_input: dict[str, float] | None = None,
    datasets: dict[str, pd.DataFrame] | None = None,
    models: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Run productivity, weather, market, risk agents; optionally crop agent + report.

    Pass `datasets` / `models` from a cache (e.g. Streamlit) to avoid reloading large files.

    Returns:
        Combined dict with agent outputs, report, status, and raw datasets/models refs.
    """
    if datasets is None:
        datasets = load_all_datasets()
    if models is None:
        models = load_all_models()

    productivity = prod_mod.run(
        datasets["productivity"],
        datasets["productivity_summary"],
    )
    weather = weather_mod.run(datasets["weather"])
    market = market_mod.run(datasets["market"])
    risk = risk_mod.run(datasets["risk"])

    crop_result = None
    if user_input is not None:
        crop_result = crop_mod.run(models, user_input)

    report = report_mod.run(productivity, weather, market, risk, crop_result)

    status = {
        "datasets": {
            name: {
                "path": path,
                "loaded": not datasets[name].empty,
                "rows": len(datasets[name]),
            }
            for name, path in DATA_PATHS.items()
        },
        "models": {
            name: {"path": path, "loaded": models.get(name) is not None}
            for name, path in MODEL_PATHS.items()
        },
    }

    return {
        "productivity": productivity,
        "weather": weather,
        "market": market,
        "risk": risk,
        "crop": crop_result,
        "report": report,
        "status": status,
        "datasets": datasets,
        "models": models,
    }
