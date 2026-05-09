from __future__ import annotations

from functools import lru_cache
from pathlib import Path

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATASETS = {
    "cleaned_data": "data/processed/cleaned_data.csv",
    "weather_engineered": "data/processed/weather_engineered.csv",
    "market_price_processed": "data/processed/market_price_processed.csv",
    "state_risk_index": "data/processed/state_risk_index.csv",
    "crop_suitability": "data/processed/crop_suitability.csv",
    "state_productivity_final": "data/processed/state_productivity_final.csv",
    "final_agri_dataset": "data/processed/final_agri_dataset.csv",
}


@lru_cache(maxsize=None)
def load_csv(rel_path: str) -> pd.DataFrame:
    path = PROJECT_ROOT / rel_path
    try:
        return pd.read_csv(path)
    except Exception:
        return pd.DataFrame()


@lru_cache(maxsize=1)
def load_datasets() -> dict[str, pd.DataFrame]:
    return {k: load_csv(v) for k, v in DATASETS.items()}


def refresh_datasets() -> None:
    load_csv.cache_clear()
    load_datasets.cache_clear()
