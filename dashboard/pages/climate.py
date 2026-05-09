from __future__ import annotations

import pandas as pd
import streamlit as st

from dashboard.components.charts import bar, scatter


def render_climate(ds: dict[str, pd.DataFrame]) -> None:
    st.title("Climate Intelligence")
    df = ds.get("weather", pd.DataFrame())
    if df.empty:
        st.error("Weather dataset is missing or empty.")
        return

    tabs = st.tabs(["Rainfall", "Temperature", "Water Stress", "Climate Score", "Climate vs Yield"])
    with tabs[0]:
        if {"crop", "rainfall_mm"}.issubset(df.columns):
            st.plotly_chart(bar(df.groupby("crop")["rainfall_mm"].mean().reset_index(), "crop", "rainfall_mm", "Rainfall by crop"), use_container_width=True)
    with tabs[1]:
        if {"crop", "temperature_c"}.issubset(df.columns):
            st.plotly_chart(bar(df.groupby("crop")["temperature_c"].mean().reset_index(), "crop", "temperature_c", "Temperature by crop"), use_container_width=True)
    with tabs[2]:
        if {"crop", "water_stress"}.issubset(df.columns):
            ws = df.groupby("crop")["water_stress"].mean().reset_index().sort_values("water_stress", ascending=False)
            st.plotly_chart(bar(ws, "crop", "water_stress", "Water stress ranking"), use_container_width=True)
    with tabs[3]:
        if {"crop", "climate_score"}.issubset(df.columns):
            cs = df.groupby("crop")["climate_score"].mean().reset_index().sort_values("climate_score", ascending=False)
            st.plotly_chart(bar(cs, "crop", "climate_score", "Climate score ranking"), use_container_width=True)
    with tabs[4]:
        if {"rainfall_mm", "yield_kg_per_ha"}.issubset(df.columns):
            st.plotly_chart(scatter(df.head(5000), "rainfall_mm", "yield_kg_per_ha", "Rainfall vs yield"), use_container_width=True)

