"""Layout/header/footer elements."""

from __future__ import annotations

import streamlit as st


def top_header(role: str, user: str) -> None:
    st.markdown(
        f"""
        <div class='topbar'>
            <div class='app-title'>AgriSense AI — Multi-Agent Farm Intelligence Platform</div>
            <div><span class='badge'>User: {user or 'demo.user'}</span><span class='badge'>Role: {role}</span></div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def role_badge(role: str) -> None:
    st.markdown(f"<span class='badge'>Role: {role}</span>", unsafe_allow_html=True)


def footer() -> None:
    st.markdown("<div class='footer'>AgriSense AI • Local Data + Local Models • No external APIs</div>", unsafe_allow_html=True)

