from __future__ import annotations

import math
from datetime import date, datetime
from typing import Any

import pandas as pd


def to_jsonable(value: Any) -> Any:
    """Convert pandas/numpy values into JSON-safe Python values."""
    if value is None:
        return None
    if isinstance(value, (str, bool, int)):
        return value
    if isinstance(value, float):
        return value if math.isfinite(value) else None
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if hasattr(value, "item"):
        return to_jsonable(value.item())
    if isinstance(value, dict):
        return {str(k): to_jsonable(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [to_jsonable(v) for v in value]
    return value


def clean_records(df: pd.DataFrame, limit: int = 50) -> list[dict[str, Any]]:
    if df.empty:
        return []
    safe = df.head(limit).replace([float("inf"), float("-inf")], pd.NA)
    safe = safe.where(pd.notna(safe), None)
    return to_jsonable(safe.to_dict(orient="records"))
