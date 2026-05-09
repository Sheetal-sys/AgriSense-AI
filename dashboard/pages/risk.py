from __future__ import annotations

import pandas as pd
import streamlit as st

from dashboard.components.charts import bar


def render_risk(ds: dict[str, pd.DataFrame]) -> None:
    st.title("Risk Intelligence")
    df = ds.get("risk", pd.DataFrame())
    if df.empty or not {"state", "risk_index"}.issubset(df.columns):
        st.error("Risk dataset is missing required columns.")
        return

    tabs = st.tabs(["Risk Overview", "State Risk", "Rainfall Variability", "Yield Instability", "Policy Priority"])
    high = df.sort_values("risk_index", ascending=False).head(10)
    low = df.sort_values("risk_index", ascending=True).head(10)

    with tabs[0]:
        c1, c2 = st.columns(2)
        with c1:
            st.write("High-risk states")
            st.dataframe(high, hide_index=True)
        with c2:
            st.write("Stable states")
            st.dataframe(low, hide_index=True)
    with tabs[1]:
        st.plotly_chart(bar(high, "state", "risk_index", "State risk ranking"), use_container_width=True)
    with tabs[2]:
        if "rainfall_variability" in df.columns:
            st.plotly_chart(bar(df.sort_values("rainfall_variability", ascending=False).head(15), "state", "rainfall_variability", "Rainfall variability"), use_container_width=True)
    with tabs[3]:
        if "yield_variability" in df.columns:
            st.plotly_chart(bar(df.sort_values("yield_variability", ascending=False).head(15), "state", "yield_variability", "Yield instability"), use_container_width=True)
    with tabs[4]:
        st.info("Policy priority states are those with high risk_index + high yield_variability + high rainfall_variability.")

