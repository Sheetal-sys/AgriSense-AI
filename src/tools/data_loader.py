"""Safe CSV loading with relative paths from project root."""

from __future__ import annotations

import logging
import warnings
from pathlib import Path
from typing import Any

import pandas as pd

logger = logging.getLogger(__name__)

# Project root: .../agri-ai-system (two levels up from src/tools/)
PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_PATHS: dict[str, str] = {
    "productivity": "data/processed/cleaned_data.csv",
    "productivity_summary": "data/processed/state_productivity_final.csv",
    "weather": "data/processed/weather_engineered.csv",
    "market": "data/processed/market_price_processed.csv",
    "risk": "data/processed/state_risk_index.csv",
    "suitability": "data/processed/crop_suitability.csv",
    "final_agri": "data/processed/final_agri_dataset.csv",
}


def resolve_path(rel_path: str) -> Path:
    """Resolve a path relative to project root."""
    return PROJECT_ROOT / Path(rel_path)


def safe_load_csv(rel_path: str, **kwargs: Any) -> pd.DataFrame:
    """
    Load CSV from project-relative path. Returns empty DataFrame on missing file or parse error.
    """
    path = resolve_path(rel_path)
    try:
        return pd.read_csv(path, **kwargs)
    except FileNotFoundError:
        logger.warning("Dataset not found: %s", path)
        return pd.DataFrame()
    except Exception as exc:
        logger.warning("Failed to load CSV %s: %s", path, exc)
        warnings.warn(f"CSV load failed for {rel_path}: {exc}", UserWarning, stacklevel=2)
        return pd.DataFrame()


def load_all_datasets() -> dict[str, pd.DataFrame]:
    """Load all configured datasets by logical name."""
    out: dict[str, pd.DataFrame] = {}
    for name, rel in DATA_PATHS.items():
        df = safe_load_csv(rel)
        out[name] = df
        if df.empty and rel.endswith("final_agri_dataset.csv"):
            logger.warning(
                "Optional dataset missing or empty: %s (add file when available)",
                rel,
            )
    return out


def project_root() -> Path:
    """Expose project root for tests and dashboards."""
    return PROJECT_ROOT
