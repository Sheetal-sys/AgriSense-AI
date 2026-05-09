from __future__ import annotations

import pandas as pd
import streamlit as st

from src.orchestrator import run_all


def render_farm_manager(ds: dict[str, pd.DataFrame], models: dict) -> None:
    st.title("Multi-Agent Strategy")
    prod = ds.get("productivity", pd.DataFrame())
    states = sorted(prod["State"].dropna().astype(str).unique().tolist()) if "State" in prod.columns else ["N/A"]
    districts = sorted(prod["District"].dropna().astype(str).unique().tolist()) if "District" in prod.columns else ["N/A"]
    crops = sorted(prod["Crop"].dropna().astype(str).unique().tolist()) if "Crop" in prod.columns else ["N/A"]

    with st.form("farm_manager_form"):
        c1, c2, c3 = st.columns(3)
        state = c1.selectbox("state", states)
        district = c2.selectbox("district", districts)
        crop = c3.selectbox("crop", crops)

        c4, c5, c6, c7 = st.columns(4)
        rainfall = c4.number_input("rainfall", 0.0, 5000.0, 800.0)
        temperature = c5.number_input("temperature", -10.0, 60.0, 25.0)
        humidity = c6.number_input("humidity", 0.0, 100.0, 70.0)
        ph = c7.number_input("ph", 0.0, 14.0, 6.5)

        c8, c9 = st.columns(2)
        area = c8.number_input("area", 0.0, 1000000.0, 100.0)
        fertilizer_intensity = c9.number_input("fertilizer_intensity", 0.0, 10000.0, 25.0)

        submit = st.form_submit_button("Run Multi-Agent Strategy", type="primary")

    if submit:
        user_input = {
            "rainfall_mm": rainfall,
            "temperature_c": temperature,
            "humidity": humidity,
            "ph": ph,
            "area": area,
            "fertilizer_intensity": fertilizer_intensity,
        }
        result = run_all(user_input=user_input, datasets=ds, models=models)
        crop_out = result.get("crop") or {}
        weather = result.get("weather") or {}
        market = result.get("market") or {}
        risk = result.get("risk") or {}
        report = result.get("report") or {}

        st.success(f"Recommended crop: {crop_out.get('recommended_crop')}")
        st.success(f"Predicted yield: {crop_out.get('predicted_yield_kg_per_ha'):,.2f} kg/ha")
        st.markdown(f"**Market outlook:** {(market.get('insights') or ['N/A'])[0]}")
        st.markdown(f"**Climate risk:** {(weather.get('insights') or ['N/A'])[0]}")
        st.markdown(f"**Risk level:** {(risk.get('insights') or ['N/A'])[0]}")
        st.markdown("### Final farm strategy")
        st.markdown(report.get("markdown_report") or "_No report available._")

