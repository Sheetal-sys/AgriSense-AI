from __future__ import annotations

import streamlit as st

from src.agents.crop_agent import run as run_crop_agent


def render_ai_recommendation(models: dict) -> None:
    st.title("AI Crop Recommendation")
    with st.form("ai_crop_recommendation_form"):
        c1, c2, c3, c4 = st.columns(4)
        rainfall_mm = c1.number_input("rainfall_mm", 0.0, 5000.0, 800.0)
        temperature_c = c2.number_input("temperature_c", -10.0, 60.0, 25.0)
        humidity = c3.number_input("humidity", 0.0, 100.0, 70.0)
        ph = c4.number_input("ph", 0.0, 14.0, 6.5)
        submit = st.form_submit_button("Recommend crop", type="primary")

    if submit:
        user_input = {
            "rainfall_mm": rainfall_mm,
            "temperature_c": temperature_c,
            "humidity": humidity,
            "ph": ph,
            "area": 100.0,
            "fertilizer_intensity": 25.0,
        }
        res = run_crop_agent(models=models, user_input=user_input)
        if res.get("status") == "ok":
            st.success(f"Recommended crop: {res.get('recommended_crop')}")
            st.info("Model explanation: recommendation is based on learned weather-soil feature patterns.")
        else:
            st.error(res.get("error") or "Model unavailable.")

    st.warning("Limitation: current ML model supports rice, maize, cotton, chickpea based on available crop-climate training coverage.")

