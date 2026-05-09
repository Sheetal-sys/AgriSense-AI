"""Productivity Agent: top crops, top states, productivity insights."""

from __future__ import annotations

from typing import Any

import pandas as pd


def run(prod_df: pd.DataFrame, summary_df: pd.DataFrame) -> dict[str, Any]:
    out: dict[str, Any] = {
        "top_crops_by_production": [],
        "top_states_by_production": [],
        "top_productive_states_summary": [],
        "most_common_top_crop_across_states": None,
        "insights": [],
        "status": "ok",
    }

    if prod_df.empty or "Crop" not in prod_df.columns or "Production" not in prod_df.columns:
        out["status"] = "no_productivity_data"
        out["insights"].append("Productivity dataset missing or lacks Crop/Production columns.")
        return out

    top_crops = (
        prod_df.groupby("Crop")["Production"]
        .sum()
        .sort_values(ascending=False)
        .head(10)
    )
    out["top_crops_by_production"] = [
        {"crop": str(k), "total_production": float(v)} for k, v in top_crops.items()
    ]

    if "State" in prod_df.columns:
        top_states = (
            prod_df.groupby("State")["Production"]
            .sum()
            .sort_values(ascending=False)
            .head(10)
        )
        out["top_states_by_production"] = [
            {"state": str(k), "total_production": float(v)} for k, v in top_states.items()
        ]

    if (
        not summary_df.empty
        and "State" in summary_df.columns
        and "Rank" in summary_df.columns
    ):
        s = summary_df.sort_values("Rank", ascending=True).head(5)
        cols = [
            c
            for c in [
                "State",
                "Productivity_Score",
                "Productivity_Category",
                "Top_Crop",
                "Rank",
            ]
            if c in s.columns
        ]
        out["top_productive_states_summary"] = s[cols].to_dict(orient="records")

        if "Top_Crop" in summary_df.columns:
            mode = summary_df["Top_Crop"].mode()
            out["most_common_top_crop_across_states"] = (
                str(mode.iloc[0]) if len(mode) else None
            )

    # Insights
    if out["top_crops_by_production"]:
        top = out["top_crops_by_production"][0]
        out["insights"].append(
            f"Highest aggregate production crop: **{top['crop']}** "
            f"(total production index: {top['total_production']:,.0f})."
        )
    if out["top_states_by_production"]:
        ts = out["top_states_by_production"][0]
        out["insights"].append(
            f"Largest producing state by volume: **{ts['state']}**."
        )
    if out["most_common_top_crop_across_states"]:
        out["insights"].append(
            f"Most frequently dominant crop across state rankings: **{out['most_common_top_crop_across_states']}**."
        )

    return out
