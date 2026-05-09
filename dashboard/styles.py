"""Styling for AgriSense AI Streamlit app."""

from __future__ import annotations

import streamlit as st


def apply_styles() -> None:
    st.markdown(
        """
        <style>
        .stApp { background: #0a1020; color: #e2e8f0; }
        .topbar { display:flex; justify-content:space-between; align-items:center; padding:0.5rem 0; margin-bottom:0.6rem; }
        .app-title { font-size: 1.6rem; font-weight: 800; color: #f8fafc; }
        .hero-box, .card-box, .insight-box {
            background: linear-gradient(135deg, #111827 0%, #1e293b 100%);
            border: 1px solid #334155;
            border-radius: 14px;
            padding: 1rem;
            margin-bottom: 0.8rem;
        }
        .muted { color: #94a3b8; }
        .badge {
            display:inline-block; padding:0.2rem 0.6rem; border-radius:999px;
            font-size:0.78rem; color:#dbeafe; background:#1d4ed8; margin-left:0.3rem;
        }
        div[data-testid="stMetric"] {
            background: linear-gradient(135deg, #111827 0%, #1e293b 100%);
            border: 1px solid #334155;
            border-radius: 12px;
            padding: 0.75rem 1rem;
        }
        .footer { margin-top:1rem; color:#94a3b8; font-size:0.85rem; text-align:center; }
        </style>
        """,
        unsafe_allow_html=True,
    )

