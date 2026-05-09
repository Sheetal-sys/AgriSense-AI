from __future__ import annotations

import pandas as pd
import streamlit as st

from dashboard.components.charts import bar, line


def render_market(ds: dict[str, pd.DataFrame]) -> None:
    st.title("Market Intelligence")
    df = ds.get("market", pd.DataFrame())
    if df.empty:
        st.error("Market dataset is missing or empty.")
        return

    tabs = st.tabs(["Price Overview", "Volatility", "Seasonal Trends", "Drought/Flood Impact", "Market Table"])
    with tabs[0]:
        if {"commodity", "modal_price"}.issubset(df.columns):
            avg = df.groupby("commodity")["modal_price"].mean().reset_index().sort_values("modal_price", ascending=False).head(25)
            st.plotly_chart(bar(avg, "commodity", "modal_price", "Average modal price by commodity"), use_container_width=True)
    with tabs[1]:
        if {"commodity", "modal_price"}.issubset(df.columns):
            vol = df.groupby("commodity")["modal_price"].std().reset_index().sort_values("modal_price", ascending=False).head(25)
            st.plotly_chart(bar(vol, "commodity", "modal_price", "Price volatility"), use_container_width=True)
    with tabs[2]:
        if {"date", "modal_price"}.issubset(df.columns):
            d = df.copy()
            d["date"] = pd.to_datetime(d["date"], errors="coerce")
            month = d.groupby(d["date"].dt.to_period("M"))["modal_price"].mean().reset_index()
            month["date"] = month["date"].astype(str)
            st.plotly_chart(line(month, "date", "modal_price", "Monthly price trends"), use_container_width=True)
    with tabs[3]:
        if {"drought_indicator", "flood_indicator", "modal_price"}.issubset(df.columns):
            imp = pd.DataFrame({
                "scenario": ["Drought", "No Drought", "Flood", "No Flood"],
                "price": [
                    df[df["drought_indicator"] == 1]["modal_price"].mean(),
                    df[df["drought_indicator"] == 0]["modal_price"].mean(),
                    df[df["flood_indicator"] == 1]["modal_price"].mean(),
                    df[df["flood_indicator"] == 0]["modal_price"].mean(),
                ],
            })
            st.plotly_chart(bar(imp, "scenario", "price", "Drought/Flood impact on price"), use_container_width=True)
    with tabs[4]:
        st.dataframe(df.head(2000), use_container_width=True, hide_index=True)

