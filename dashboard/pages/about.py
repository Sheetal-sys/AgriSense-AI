from __future__ import annotations

import streamlit as st


def render_about() -> None:
    st.title("About Project")
    st.markdown("### Project architecture")
    st.code("Data Loaders -> Agents -> Orchestrator -> Streamlit SaaS UI", language="text")

    st.markdown("### Data flow")
    st.markdown("Local CSV/PKL files are loaded safely, processed through agents, aggregated by orchestrator, and rendered in product pages.")

    st.markdown("### Modules completed")
    st.markdown("- Productivity\n- Climate\n- Market\n- Risk\n- Suitability\n- Crop recommendation\n- Yield prediction\n- Farm strategy report")

    st.markdown("### Future roadmap")
    st.markdown("- Disease detection\n- Farmer chatbot\n- Soil health intelligence\n- Digital twin")

    st.markdown("### Limitations")
    st.markdown("- Placeholder monitoring metrics (Accuracy/MAE/R2)\n- Model crop coverage tied to available training data")

