from __future__ import annotations

import pandas as pd
import streamlit as st

from dashboard.components.charts import bar, line, scatter


def render_productivity(ds: dict[str, pd.DataFrame]) -> None:
    st.title("Crop Productivity")
    df = ds.get("productivity", pd.DataFrame())
    if df.empty:
        st.error("Productivity dataset is missing or empty.")
        return

    for col in ["State", "District", "Crop", "Year"]:
        if col not in df.columns:
            df[col] = "Unknown"

    c1, c2, c3, c4 = st.columns(4)
    s = c1.selectbox("State", ["All"] + sorted(df["State"].dropna().astype(str).unique().tolist()))
    d = c2.selectbox("District", ["All"] + sorted(df["District"].dropna().astype(str).unique().tolist()))
    cr = c3.selectbox("Crop", ["All"] + sorted(df["Crop"].dropna().astype(str).unique().tolist()))
    y = c4.selectbox("Year", ["All"] + sorted(df["Year"].dropna().astype(str).unique().tolist()))

    f = df.copy()
    if s != "All": f = f[f["State"].astype(str) == s]
    if d != "All": f = f[f["District"].astype(str) == d]
    if cr != "All": f = f[f["Crop"].astype(str) == cr]
    if y != "All": f = f[f["Year"].astype(str) == y]

    tabs = st.tabs(["Summary", "State Analysis", "Crop Analysis", "District Analysis", "Trends", "Data Table"])
    with tabs[0]:
        st.write(f"Filtered records: {len(f):,}")
    with tabs[1]:
        if {"State", "Yield"}.issubset(f.columns):
            st.plotly_chart(bar(f.groupby("State")["Yield"].mean().reset_index(), "State", "Yield", "Productivity by state"), use_container_width=True)
    with tabs[2]:
        if {"Crop", "Production"}.issubset(f.columns):
            st.plotly_chart(bar(f.groupby("Crop")["Production"].sum().reset_index(), "Crop", "Production", "Production by crop"), use_container_width=True)
    with tabs[3]:
        if {"District", "Production"}.issubset(f.columns):
            st.plotly_chart(bar(f.groupby("District")["Production"].sum().reset_index().head(30), "District", "Production", "District production"), use_container_width=True)
    with tabs[4]:
        if {"Year", "Yield"}.issubset(f.columns):
            st.plotly_chart(line(f.groupby("Year")["Yield"].mean().reset_index(), "Year", "Yield", "Yield trend"), use_container_width=True)
        if {"Area", "Production"}.issubset(f.columns):
            st.plotly_chart(scatter(f.head(3000), "Area", "Production", "Area vs production"), use_container_width=True)
    with tabs[5]:
        st.dataframe(f.head(2000), use_container_width=True, hide_index=True)

