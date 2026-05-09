"""Risk Agent: highest-risk states and stable states."""

from __future__ import annotations

from typing import Any

import pandas as pd


def run(risk_df: pd.DataFrame) -> dict[str, Any]:
    out: dict[str, Any] = {
        "top_high_risk_states": [],
        "top_stable_states": [],
        "national_avg_risk_index": None,
        "insights": [],
        "status": "ok",
    }

    if risk_df.empty or "state" not in risk_df.columns or "risk_index" not in risk_df.columns:
        out["status"] = "no_risk_data"
        out["insights"].append("Risk dataset missing or lacks state/risk_index.")
        return out

    s = risk_df.sort_values("risk_index", ascending=False).head(5)
    out["top_high_risk_states"] = [
        {"state": str(r["state"]), "risk_index": float(r["risk_index"])}
        for _, r in s.iterrows()
    ]

    s2 = risk_df.sort_values("risk_index", ascending=True).head(5)
    out["top_stable_states"] = [
        {"state": str(r["state"]), "risk_index": float(r["risk_index"])}
        for _, r in s2.iterrows()
    ]

    out["national_avg_risk_index"] = float(risk_df["risk_index"].mean())

    if out["top_high_risk_states"]:
        h = out["top_high_risk_states"][0]
        out["insights"].append(
            f"Highest **risk index** state: **{h['state']}** ({h['risk_index']:.4f})."
        )
    if out["top_stable_states"]:
        st = out["top_stable_states"][0]
        out["insights"].append(
            f"Most **stable** (lowest risk) state: **{st['state']}** ({st['risk_index']:.4f})."
        )
    if out["national_avg_risk_index"] is not None:
        out["insights"].append(
            f"National average **risk index**: **{out['national_avg_risk_index']:.4f}**."
        )

    return out
