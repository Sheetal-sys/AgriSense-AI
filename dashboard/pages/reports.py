from __future__ import annotations

import pandas as pd
import streamlit as st

from src.orchestrator import run_all


def render_reports(ds: dict[str, pd.DataFrame], models: dict) -> None:
    st.title("Weekly Farm Report")
    default_input = {
        "rainfall_mm": 800.0,
        "temperature_c": 25.0,
        "humidity": 70.0,
        "ph": 6.5,
        "area": 100.0,
        "fertilizer_intensity": 25.0,
    }
    res = run_all(user_input=default_input, datasets=ds, models=models)
    report = res.get("report") or {}
    weather = res.get("weather") or {}
    crop = res.get("crop") or {}
    market = res.get("market") or {}
    risk = res.get("risk") or {}

    st.markdown("## Weekly Farm Strategy Report")
    st.markdown(f"- **Weather Outlook:** {(weather.get('insights') or ['N/A'])[0]}")
    st.markdown(f"- **Crop Recommendation:** {crop.get('recommended_crop')}")
    st.markdown(f"- **Yield Forecast:** {crop.get('predicted_yield_kg_per_ha'):,.2f} kg/ha")
    st.markdown(f"- **Market Outlook:** {(market.get('insights') or ['N/A'])[0]}")
    st.markdown(f"- **Risk Alerts:** {(risk.get('insights') or ['N/A'])[0]}")
    st.markdown("- **Suggested Actions:** Follow climate-risk adjusted sowing and stagger market sales.")

    text = report.get("markdown_report") or "Weekly report unavailable."
    st.download_button("Download Report", data=text, file_name="weekly_farm_report.md", mime="text/markdown")

