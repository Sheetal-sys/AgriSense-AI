"""Plotly chart helpers."""

from __future__ import annotations

import pandas as pd
import plotly.express as px


def bar(df: pd.DataFrame, x: str, y: str, title: str):
    fig = px.bar(df, x=x, y=y, title=title)
    fig.update_layout(template="plotly_dark", height=420)
    return fig


def line(df: pd.DataFrame, x: str, y: str, title: str):
    fig = px.line(df, x=x, y=y, title=title, markers=True)
    fig.update_layout(template="plotly_dark", height=420)
    return fig


def scatter(df: pd.DataFrame, x: str, y: str, title: str, color: str | None = None):
    fig = px.scatter(df, x=x, y=y, title=title, color=color)
    fig.update_layout(template="plotly_dark", height=420)
    return fig

