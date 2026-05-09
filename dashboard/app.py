"""AgriSense AI Streamlit entrypoint."""

from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd
import streamlit as st

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from dashboard.components.layout import footer, role_badge, top_header
from dashboard.styles import apply_styles
from dashboard.pages.landing import render_landing
from dashboard.pages.executive import render_executive
from dashboard.pages.productivity import render_productivity
from dashboard.pages.climate import render_climate
from dashboard.pages.market import render_market
from dashboard.pages.risk import render_risk
from dashboard.pages.suitability import render_suitability
from dashboard.pages.ai_recommendation import render_ai_recommendation
from dashboard.pages.yield_prediction import render_yield_prediction
from dashboard.pages.farm_manager import render_farm_manager
from dashboard.pages.reports import render_reports
from dashboard.pages.data_health import render_data_health
from dashboard.pages.model_monitoring import render_model_monitoring
from dashboard.pages.settings import render_settings
from dashboard.pages.about import render_about

from src.orchestrator import run_all
from src.tools.data_loader import load_all_datasets
from src.tools.model_loader import load_all_models

st.set_page_config(page_title="AgriSense AI", layout="wide", initial_sidebar_state="expanded")
apply_styles()


@st.cache_data(ttl=3600, show_spinner=False)
def cached_datasets() -> dict[str, pd.DataFrame]:
    return load_all_datasets()


@st.cache_resource(show_spinner=False)
def cached_models() -> dict:
    return load_all_models()


def init_session() -> None:
    st.session_state.setdefault("is_logged_in", False)
    st.session_state.setdefault("user_role", "Farmer")
    st.session_state.setdefault("user_name", "demo.user")


def login_view() -> None:
    render_landing()
    st.subheader("Login")
    with st.form("login_form"):
        user_name = st.text_input("Username", value=st.session_state.get("user_name", "demo.user"))
        role = st.selectbox("Role", ["Farmer", "Agriculture Officer", "Researcher", "Admin"])
        submit = st.form_submit_button("Login", type="primary")
    if submit:
        st.session_state.user_name = user_name
        st.session_state.user_role = role
        st.session_state.is_logged_in = True
        st.rerun()


def nav() -> str:
    nav_map = {
        "Overview": ["Landing Page", "Executive Dashboard"],
        "Intelligence Modules": [
            "Crop Productivity",
            "Climate Intelligence",
            "Market Intelligence",
            "Risk Intelligence",
            "Crop Suitability",
        ],
        "AI Farm Manager": [
            "AI Crop Recommendation",
            "Yield Prediction",
            "Multi-Agent Strategy",
            "Weekly Farm Report",
        ],
        "Future AI Modules": [
            "Disease Detection placeholder",
            "Farmer Chatbot placeholder",
            "Soil Health Intelligence placeholder",
            "Digital Twin placeholder",
        ],
        "Administration": ["Data Health", "Model Monitoring", "Settings", "About Project"],
    }

    with st.sidebar:
        st.markdown("## Navigation")
        role_badge(st.session_state.user_role)
        section = st.selectbox("Section", list(nav_map.keys()))
        page = st.radio("Page", nav_map[section], label_visibility="collapsed")
        st.markdown("---")
        if st.button("Logout", use_container_width=True):
            st.session_state.is_logged_in = False
            st.rerun()
    return page


def future_placeholder(page_name: str) -> None:
    st.title(page_name)
    st.info("This module is part of future roadmap and currently a placeholder.")


def app_router(page: str, ds: dict[str, pd.DataFrame], models: dict) -> None:
    market_out = run_all(datasets=ds, models=models).get("market")
    if page == "Landing Page":
        render_landing()
    elif page == "Executive Dashboard":
        render_executive(ds, models, market_out)
    elif page == "Crop Productivity":
        render_productivity(ds)
    elif page == "Climate Intelligence":
        render_climate(ds)
    elif page == "Market Intelligence":
        render_market(ds)
    elif page == "Risk Intelligence":
        render_risk(ds)
    elif page == "Crop Suitability":
        render_suitability(ds)
    elif page == "AI Crop Recommendation":
        render_ai_recommendation(models)
    elif page == "Yield Prediction":
        render_yield_prediction(models)
    elif page == "Multi-Agent Strategy":
        render_farm_manager(ds, models)
    elif page == "Weekly Farm Report":
        render_reports(ds, models)
    elif page in {
        "Disease Detection placeholder",
        "Farmer Chatbot placeholder",
        "Soil Health Intelligence placeholder",
        "Digital Twin placeholder",
    }:
        future_placeholder(page)
    elif page == "Data Health":
        render_data_health(ds, models, ROOT)
    elif page == "Model Monitoring":
        render_model_monitoring(ds, models)
    elif page == "Settings":
        render_settings()
    elif page == "About Project":
        render_about()


def main() -> None:
    init_session()
    if not st.session_state.is_logged_in:
        login_view()
        footer()
        return

    ds = cached_datasets()
    models = cached_models()
    top_header(st.session_state.user_role, st.session_state.user_name)
    page = nav()
    app_router(page, ds, models)
    footer()


if __name__ == "__main__":
    main()

