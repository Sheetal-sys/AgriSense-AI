from __future__ import annotations

from pathlib import Path

import pandas as pd
import streamlit as st

from src.tools.data_loader import DATA_PATHS
from src.tools.model_loader import MODEL_PATHS


def render_data_health(ds: dict[str, pd.DataFrame], models: dict, root: Path) -> None:
    st.title("Data Health")

    rows = []
    for name, rel in DATA_PATHS.items():
        df = ds.get(name, pd.DataFrame())
        rows.append({
            "file": rel,
            "available": (root / rel).exists(),
            "shape": str(df.shape),
            "missing_values": int(df.isna().sum().sum()) if not df.empty else 0,
        })
    st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)

    prod = ds.get("productivity", pd.DataFrame())
    if not prod.empty:
        if "Crop" in prod.columns:
            st.markdown("**Available crops**")
            st.write(sorted(prod["Crop"].dropna().astype(str).unique().tolist())[:50])
        if "State" in prod.columns:
            st.markdown("**Available states**")
            st.write(sorted(prod["State"].dropna().astype(str).unique().tolist())[:50])

    model_rows = []
    for name, rel in MODEL_PATHS.items():
        model_rows.append({"model": name, "path": rel, "loaded": models.get(name) is not None})
    st.markdown("### Model availability")
    st.dataframe(pd.DataFrame(model_rows), use_container_width=True, hide_index=True)

