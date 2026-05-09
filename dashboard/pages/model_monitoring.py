from __future__ import annotations

import pandas as pd
import streamlit as st

from dashboard.components.cards import kpi_row
from src.tools.model_loader import MODEL_PATHS


def render_model_monitoring(ds: dict[str, pd.DataFrame], models: dict) -> None:
    st.title("Model Monitoring")

    model_df = pd.DataFrame([
        {"model": name, "loaded": models.get(name) is not None, "path": path}
        for name, path in MODEL_PATHS.items()
    ])
    st.dataframe(model_df, use_container_width=True, hide_index=True)

    kpi_row([
        ("Crop recommendation status", "Loaded" if models.get("crop_recommendation") is not None else "Unavailable", ""),
        ("Yield prediction status", "Loaded" if models.get("yield_prediction") is not None else "Unavailable", ""),
        ("Accuracy", "--", ""),
        ("MAE", "--", ""),
    ])
    kpi_row([
        ("R2", "--", ""),
        ("Model version", "v1-placeholder", ""),
        ("Datasets loaded", str(sum(1 for v in ds.values() if isinstance(v, pd.DataFrame) and not v.empty)), ""),
        ("Records loaded", f"{sum(len(v) for v in ds.values() if isinstance(v, pd.DataFrame)):,}", ""),
    ])

