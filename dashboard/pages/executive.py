from __future__ import annotations

import pandas as pd
import streamlit as st

from dashboard.components.cards import kpi_row
from dashboard.components.charts import bar


def render_executive(ds: dict[str, pd.DataFrame], models: dict, market_agent_output: dict | None = None) -> None:
    st.title("Executive Dashboard")
    prod = ds.get("productivity", pd.DataFrame())
    weather = ds.get("weather", pd.DataFrame())
    market = ds.get("market", pd.DataFrame())
    risk = ds.get("risk", pd.DataFrame())
    suit = ds.get("suitability", pd.DataFrame())

    volatile = "N/A"
    if market_agent_output and market_agent_output.get("most_volatile_commodity"):
        volatile = market_agent_output["most_volatile_commodity"].get("commodity", "N/A")

    high_risk_states = risk.sort_values("risk_index", ascending=False).head(5)["state"].nunique() if not risk.empty and "state" in risk.columns and "risk_index" in risk.columns else 0

    kpi_row([
        ("Total productivity records", f"{len(prod):,}", ""),
        ("Weather records", f"{len(weather):,}", ""),
        ("Market records", f"{len(market):,}", ""),
        ("States covered", f"{prod['State'].nunique() if 'State' in prod.columns else 0}", ""),
    ])
    kpi_row([
        ("Crops covered", f"{prod['Crop'].nunique() if 'Crop' in prod.columns else 0}", ""),
        ("Models active", f"{sum(1 for m in models.values() if m is not None)}", ""),
        ("High risk states", f"{high_risk_states}", ""),
        ("Most volatile crop", volatile, ""),
    ])

    c1, c2 = st.columns(2)
    with c1:
        if not prod.empty and {"Crop", "Production"}.issubset(prod.columns):
            top_crops = prod.groupby("Crop")["Production"].sum().sort_values(ascending=False).head(12).reset_index()
            st.plotly_chart(bar(top_crops, "Crop", "Production", "Top crops by production"), use_container_width=True)
    with c2:
        if not prod.empty and {"State", "Yield"}.issubset(prod.columns):
            top_states = prod.groupby("State")["Yield"].mean().sort_values(ascending=False).head(12).reset_index()
            st.plotly_chart(bar(top_states, "State", "Yield", "Top states by productivity"), use_container_width=True)

    c3, c4 = st.columns(2)
    with c3:
        if not market.empty and {"commodity", "modal_price"}.issubset(market.columns):
            vol = market.groupby("commodity")["modal_price"].std().sort_values(ascending=False).head(12).reset_index()
            st.plotly_chart(bar(vol, "commodity", "modal_price", "Market volatility"), use_container_width=True)
    with c4:
        if not suit.empty and {"crop", "suitability_score"}.issubset(suit.columns):
            rank = suit.sort_values("suitability_score", ascending=False)
            st.plotly_chart(bar(rank, "crop", "suitability_score", "Suitability ranking"), use_container_width=True)

