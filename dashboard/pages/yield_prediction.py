from __future__ import annotations

import streamlit as st

from src.agents.crop_agent import run as run_crop_agent


def render_yield_prediction(models: dict) -> None:
    st.title("Yield Prediction")
    with st.form("yield_prediction_form"):
        c1, c2, c3 = st.columns(3)
        rainfall_mm = c1.number_input("rainfall_mm", 0.0, 5000.0, 800.0)
        temperature_c = c2.number_input("temperature_c", -10.0, 60.0, 25.0)
        humidity = c3.number_input("humidity", 0.0, 100.0, 70.0)
        c4, c5, c6 = st.columns(3)
        ph = c4.number_input("ph", 0.0, 14.0, 6.5)
        area = c5.number_input("area", 0.0, 1000000.0, 100.0)
        fertilizer_intensity = c6.number_input("fertilizer_intensity", 0.0, 10000.0, 25.0)
        submit = st.form_submit_button("Predict yield", type="primary")

    if submit:
        user_input = {
            "rainfall_mm": rainfall_mm,
            "temperature_c": temperature_c,
            "humidity": humidity,
            "ph": ph,
            "area": area,
            "fertilizer_intensity": fertilizer_intensity,
        }
        res = run_crop_agent(models=models, user_input=user_input)
        if res.get("status") == "ok":
            st.success(f"Predicted yield: {res.get('predicted_yield_kg_per_ha'):,.2f} kg/ha")
            st.info("Action: align fertilizer and irrigation strategy to reduce stress during critical growth stages.")
            st.markdown("### Feature importance (placeholder)")
            st.write("rainfall_mm, temperature_c, humidity, ph, fertilizer_intensity, area")
        else:
            st.error(res.get("error") or "Yield model unavailable.")

