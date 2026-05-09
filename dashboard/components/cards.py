"""Card-style reusable components."""

from __future__ import annotations

import streamlit as st


def kpi_row(metrics: list[tuple[str, str, str]]) -> None:
    cols = st.columns(len(metrics))
    for col, (label, value, delta) in zip(cols, metrics):
        with col:
            st.metric(label=label, value=value, delta=delta or None)


def capability_card(title: str, desc: str, icon: str = "") -> None:
    st.markdown(
        f"""
        <div class='card-box'>
            <div style='font-weight:700;font-size:1.05rem'>{icon} {title}</div>
            <div class='muted' style='margin-top:0.35rem'>{desc}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def insight_card(title: str, body: str, level: str = "info") -> None:
    icon = {"info": "?", "warn": "?", "good": "?"}.get(level, "?")
    st.markdown(
        f"""
        <div class='insight-box'>
            <div style='font-weight:700'>{icon} {title}</div>
            <div class='muted' style='margin-top:0.35rem'>{body}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

