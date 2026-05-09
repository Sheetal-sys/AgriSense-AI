from __future__ import annotations

import pandas as pd
import streamlit as st

from dashboard.components.charts import bar
from dashboard.components.cards import insight_card


def render_suitability(ds: dict[str, pd.DataFrame]) -> None:
    st.title("Crop Suitability")
    df = ds.get("suitability", pd.DataFrame())
    if df.empty:
        st.error("Suitability dataset is missing or empty.")
        return

    if {"crop", "suitability_score"}.issubset(df.columns):
        rank = df.sort_values("suitability_score", ascending=False)
        st.plotly_chart(bar(rank, "crop", "suitability_score", "Crop suitability ranking"), use_container_width=True)

    show_cols = [c for c in ["crop", "suitability_score", "climate_score", "water_stress", "soil_health_score"] if c in df.columns]
    st.dataframe(df[show_cols] if show_cols else df, use_container_width=True, hide_index=True)
    if not df.empty and "crop" in df.columns:
        top = df.sort_values("suitability_score", ascending=False).iloc[0]["crop"] if "suitability_score" in df.columns else "N/A"
        insight_card("Recommendation", f"Prioritize {top} based on current suitability ranking.", "good")

