from __future__ import annotations

import streamlit as st

from dashboard.components.cards import capability_card


def render_landing() -> None:
    st.markdown("<div class='hero-box'><h2>AgriSense AI</h2><p class='muted'>Production-style Multi-Agent Farm Intelligence for data-driven agriculture decisions.</p></div>", unsafe_allow_html=True)
    c1, c2 = st.columns(2)
    c1.button("Get Started", key="landing_get_started", use_container_width=True)
    c2.button("View Product Tour", key="landing_tour", use_container_width=True)

    st.subheader("Capabilities")
    a, b, c = st.columns(3)
    with a:
        capability_card("Intelligence Modules", "Productivity, climate, market, risk and suitability analytics.", "??")
    with b:
        capability_card("AI Farm Manager", "Crop recommendation + yield prediction + multi-agent strategy.", "??")
    with c:
        capability_card("Administration", "Data health, model monitoring, settings and governance.", "??")

    st.subheader("Architecture Preview")
    st.code("Tools -> Agents -> Orchestrator -> SaaS UI", language="text")

    st.subheader("Project Maturity Roadmap")
    st.markdown("- **Phase 1**: Local intelligence + core AI modules\n- **Phase 2**: Workflow automation + notifications\n- **Phase 3**: Advanced modules (disease, chatbot, digital twin)")

