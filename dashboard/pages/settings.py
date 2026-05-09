from __future__ import annotations

import streamlit as st


def render_settings() -> None:
    st.title("Settings")
    st.subheader("User profile")
    st.text_input("Name", value=st.session_state.get("user_name", "demo.user"))
    st.selectbox("Role", ["Farmer", "Agriculture Officer", "Researcher", "Admin"], index=0)

    st.subheader("Platform preferences")
    st.selectbox("Theme selector (placeholder)", ["Dark Professional", "Light", "System"], index=0)
    st.selectbox("Language selector (placeholder)", ["English", "Hindi", "Marathi", "Tamil"], index=0)
    st.multiselect("Notification preference (placeholder)", ["In-app", "Email", "SMS"], default=["In-app"])
    st.checkbox("Data refresh (placeholder)", value=False)

