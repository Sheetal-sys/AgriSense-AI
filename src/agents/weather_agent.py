"""Weather Agent: rainfall, climate score, water stress insights."""

from __future__ import annotations

from typing import Any

import pandas as pd


def run(weather_df: pd.DataFrame) -> dict[str, Any]:
    out: dict[str, Any] = {
        "per_crop_means": [],
        "highest_climate_score_crop": None,
        "highest_water_stress_crop": None,
        "driest_year": None,
        "insights": [],
        "status": "ok",
    }

    required = {"crop", "rainfall_mm", "climate_score", "water_stress"}
    if weather_df.empty or not required.issubset(set(weather_df.columns)):
        out["status"] = "no_weather_data"
        out["insights"].append(
            "Weather dataset missing or lacks required columns (crop, rainfall_mm, climate_score, water_stress)."
        )
        return out

    agg_cols = ["rainfall_mm", "temperature_c", "climate_score", "water_stress"]
    agg_cols = [c for c in agg_cols if c in weather_df.columns]
    per_crop = weather_df.groupby("crop")[agg_cols].mean().reset_index()
    out["per_crop_means"] = per_crop.to_dict(orient="records")

    if "climate_score" in weather_df.columns:
        idx = weather_df.groupby("crop")["climate_score"].mean().idxmax()
        val = float(weather_df.groupby("crop")["climate_score"].mean().max())
        out["highest_climate_score_crop"] = {"crop": str(idx), "mean_climate_score": val}

    if "water_stress" in weather_df.columns:
        idx = weather_df.groupby("crop")["water_stress"].mean().idxmax()
        val = float(weather_df.groupby("crop")["water_stress"].mean().max())
        out["highest_water_stress_crop"] = {"crop": str(idx), "mean_water_stress": val}

    if "year" in weather_df.columns and "rainfall_mm" in weather_df.columns:
        yearly = weather_df.groupby("year")["rainfall_mm"].mean()
        if len(yearly):
            driest_year = int(yearly.idxmin())
            driest_rain = float(yearly.min())
            out["driest_year"] = {"year": driest_year, "mean_rainfall_mm": driest_rain}

    if out["highest_climate_score_crop"]:
        h = out["highest_climate_score_crop"]
        out["insights"].append(
            f"Best mean **climate score** among crops: **{h['crop']}** ({h['mean_climate_score']:.3f})."
        )
    if out["highest_water_stress_crop"]:
        w = out["highest_water_stress_crop"]
        out["insights"].append(
            f"Highest mean **water stress**: **{w['crop']}** ({w['mean_water_stress']:.3f})."
        )
    if out["driest_year"]:
        d = out["driest_year"]
        out["insights"].append(
            f"Driest year by mean rainfall: **{d['year']}** (~{d['mean_rainfall_mm']:.1f} mm)."
        )

    return out
