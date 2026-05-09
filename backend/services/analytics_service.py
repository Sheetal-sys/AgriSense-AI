from __future__ import annotations

from typing import Any

import pandas as pd

from backend.services.data_service import DATASETS
from backend.utils.serializers import clean_records, to_jsonable


def _safe_unique(df: pd.DataFrame, column: str, limit: int = 200) -> list[str]:
    if df.empty or column not in df.columns:
        return []
    values = df[column].dropna().astype(str).sort_values().unique().tolist()
    return values[:limit]


def _top_group(
    df: pd.DataFrame,
    group_col: str,
    value_col: str,
    name_key: str = "name",
    value_key: str = "value",
    limit: int = 10,
    ascending: bool = False,
) -> list[dict[str, Any]]:
    if df.empty or group_col not in df.columns or value_col not in df.columns:
        return []
    grouped = (
        df.groupby(group_col, dropna=True)[value_col]
        .sum()
        .sort_values(ascending=ascending)
        .head(limit)
    )
    return [
        {name_key: str(index), value_key: float(value)}
        for index, value in grouped.items()
        if pd.notna(value)
    ]


def _mean_group(
    df: pd.DataFrame,
    group_col: str,
    value_col: str,
    name_key: str = "name",
    value_key: str = "value",
    limit: int = 10,
    ascending: bool = False,
) -> list[dict[str, Any]]:
    if df.empty or group_col not in df.columns or value_col not in df.columns:
        return []
    grouped = (
        df.groupby(group_col, dropna=True)[value_col]
        .mean()
        .sort_values(ascending=ascending)
        .head(limit)
    )
    return [
        {name_key: str(index), value_key: float(value)}
        for index, value in grouped.items()
        if pd.notna(value)
    ]


def _event_impact(df: pd.DataFrame, flag_col: str, value_col: str = "modal_price") -> dict[str, float | None]:
    if df.empty or flag_col not in df.columns or value_col not in df.columns:
        return {"with_event_mean": None, "without_event_mean": None, "pct_diff": None}

    clean = df.dropna(subset=[value_col])
    with_event = clean[clean[flag_col] == 1][value_col].mean()
    without_event = clean[clean[flag_col] == 0][value_col].mean()

    with_event_f = float(with_event) if pd.notna(with_event) else None
    without_event_f = float(without_event) if pd.notna(without_event) else None
    pct_diff = None
    if with_event_f is not None and without_event_f not in (None, 0):
        pct_diff = ((with_event_f - without_event_f) / without_event_f) * 100

    return {
        "with_event_mean": with_event_f,
        "without_event_mean": without_event_f,
        "pct_diff": pct_diff,
    }


def datasets_summary(datasets: dict[str, pd.DataFrame]) -> dict[str, Any]:
    dataset_cards: dict[str, dict[str, Any]] = {}
    loaded_rows = 0
    total_missing = 0
    total_cells = 0

    for name, rel_path in DATASETS.items():
        df = datasets.get(name, pd.DataFrame())
        missing = int(df.isna().sum().sum()) if not df.empty else 0
        cells = int(df.shape[0] * df.shape[1]) if not df.empty else 0
        loaded_rows += int(len(df))
        total_missing += missing
        total_cells += cells

        dataset_cards[name] = {
            "path": rel_path,
            "loaded": not df.empty,
            "rows": int(len(df)),
            "columns": int(len(df.columns)),
            "missing_values": missing,
            "quality_score": round(100 - ((missing / cells) * 100), 2) if cells else 0,
            "columns_list": list(df.columns),
        }

    productivity = datasets.get("cleaned_data", pd.DataFrame())
    weather = datasets.get("weather_engineered", pd.DataFrame())
    market = datasets.get("market_price_processed", pd.DataFrame())
    risk = datasets.get("state_risk_index", pd.DataFrame())

    crops = sorted(
        set(_safe_unique(productivity, "Crop"))
        | set(_safe_unique(weather, "crop"))
        | set(_safe_unique(market, "commodity"))
    )
    states = sorted(
        set(_safe_unique(productivity, "State"))
        | set(_safe_unique(weather, "state"))
        | set(_safe_unique(market, "state"))
        | set(_safe_unique(risk, "state"))
    )

    date_ranges: dict[str, Any] = {}
    if not productivity.empty and "Year" in productivity.columns:
        date_ranges["productivity_years"] = {
            "min": int(productivity["Year"].min()),
            "max": int(productivity["Year"].max()),
        }
    if not weather.empty and "year" in weather.columns:
        date_ranges["weather_years"] = {
            "min": int(weather["year"].min()),
            "max": int(weather["year"].max()),
        }
    if not market.empty and "date" in market.columns:
        dates = pd.to_datetime(market["date"], errors="coerce").dropna()
        if not dates.empty:
            date_ranges["market_dates"] = {
                "min": dates.min().date().isoformat(),
                "max": dates.max().date().isoformat(),
            }

    return to_jsonable(
        {
            "datasets": dataset_cards,
            "totals": {
                "records": loaded_rows,
                "states": len(states),
                "crops": len(crops),
                "missing_values": total_missing,
                "quality_score": round(100 - ((total_missing / total_cells) * 100), 2) if total_cells else 0,
            },
            "available_states": states[:120],
            "available_crops": crops[:120],
            "date_ranges": date_ranges,
        }
    )


def productivity_summary(datasets: dict[str, pd.DataFrame]) -> dict[str, Any]:
    df = datasets.get("cleaned_data", pd.DataFrame())
    state_summary = datasets.get("state_productivity_final", pd.DataFrame())

    if df.empty:
        return {
            "status": "no_productivity_data",
            "insights": ["Productivity dataset is missing or empty."],
            "top_crops_by_production": [],
            "top_states_by_production": [],
            "state_productivity_ranking": [],
            "yield_trend": [],
            "area_production_scatter": [],
            "underperforming_regions": [],
            "filters": {"states": [], "districts": [], "crops": [], "years": [], "seasons": []},
        }

    ranking = []
    if not state_summary.empty:
        sort_col = "Rank" if "Rank" in state_summary.columns else "Productivity_Score"
        ascending = sort_col == "Rank"
        ranking = clean_records(state_summary.sort_values(sort_col, ascending=ascending), 12)

    yield_trend = []
    if {"Year", "Yield"}.issubset(df.columns):
        trend = df.groupby("Year")["Yield"].mean().reset_index().sort_values("Year")
        trend = trend.rename(columns={"Year": "year", "Yield": "yield"})
        yield_trend = clean_records(trend, 80)

    scatter = []
    if {"Crop", "Area", "Production"}.issubset(df.columns):
        crop_scatter = (
            df.groupby("Crop")[["Area", "Production"]]
            .sum()
            .sort_values("Production", ascending=False)
            .head(30)
            .reset_index()
            .rename(columns={"Crop": "crop", "Area": "area", "Production": "production"})
        )
        scatter = clean_records(crop_scatter, 30)

    underperforming = []
    region_cols = [c for c in ["State", "District"] if c in df.columns]
    metric = "Productivity" if "Productivity" in df.columns else "Yield"
    if region_cols and metric in df.columns:
        under = (
            df.groupby(region_cols)[metric]
            .mean()
            .reset_index()
            .sort_values(metric, ascending=True)
            .head(10)
        )
        underperforming = clean_records(under, 10)

    top_crop = _top_group(df, "Crop", "Production", "crop", "total_production", 10)
    top_state = _top_group(df, "State", "Production", "state", "total_production", 10)
    insights = []
    if top_crop:
        insights.append(f"{top_crop[0]['crop']} leads aggregate production across the processed crop dataset.")
    if top_state:
        insights.append(f"{top_state[0]['state']} is the strongest production contributor by historical volume.")
    if underperforming:
        insights.append("Low-yield districts should be prioritized for extension support, soil testing, and input optimization.")

    return to_jsonable(
        {
            "status": "ok",
            "top_crops_by_production": top_crop,
            "top_states_by_production": top_state,
            "state_productivity_ranking": ranking,
            "yield_trend": yield_trend,
            "area_production_scatter": scatter,
            "underperforming_regions": underperforming,
            "filters": {
                "states": _safe_unique(df, "State"),
                "districts": _safe_unique(df, "District"),
                "crops": _safe_unique(df, "Crop"),
                "years": _safe_unique(df, "Year"),
                "seasons": _safe_unique(df, "Season"),
            },
            "insights": insights,
        }
    )


def climate_summary(datasets: dict[str, pd.DataFrame]) -> dict[str, Any]:
    df = datasets.get("weather_engineered", pd.DataFrame())
    if df.empty:
        return {"status": "no_climate_data", "insights": ["Climate dataset is missing or empty."]}

    rainfall_trend = []
    if {"year", "rainfall_mm"}.issubset(df.columns):
        rainfall_trend = clean_records(
            df.groupby("year")["rainfall_mm"].mean().reset_index().rename(columns={"rainfall_mm": "rainfall"}),
            80,
        )

    rainfall_vs_yield = []
    if {"crop", "rainfall_mm", "yield_kg_per_ha"}.issubset(df.columns):
        rainfall_vs_yield = clean_records(
            df.groupby("crop")[["rainfall_mm", "yield_kg_per_ha"]]
            .mean()
            .reset_index()
            .rename(columns={"rainfall_mm": "rainfall", "yield_kg_per_ha": "yield"}),
            20,
        )

    climate_ranking = _mean_group(df, "state", "climate_score", "state", "climate_score", 12)
    water_stress = _mean_group(df, "state", "water_stress", "state", "water_stress", 12)
    rainfall_by_crop = _mean_group(df, "crop", "rainfall_mm", "crop", "rainfall", 10)

    insights = []
    if climate_ranking:
        insights.append(f"{climate_ranking[0]['state']} currently has the strongest mean climate score in the engineered weather set.")
    if water_stress:
        insights.append(f"{water_stress[0]['state']} shows the highest water-stress signal and needs irrigation resilience planning.")

    return to_jsonable(
        {
            "status": "ok",
            "rainfall_by_crop": rainfall_by_crop,
            "rainfall_trend": rainfall_trend,
            "rainfall_vs_yield": rainfall_vs_yield,
            "climate_score_ranking": climate_ranking,
            "water_stress_states": water_stress,
            "insights": insights,
        }
    )


def market_summary(datasets: dict[str, pd.DataFrame]) -> dict[str, Any]:
    df = datasets.get("market_price_processed", pd.DataFrame())
    if df.empty:
        return {"status": "no_market_data", "insights": ["Market dataset is missing or empty."]}

    average_price = _mean_group(df, "commodity", "modal_price", "commodity", "modal_price", 12)

    volatility = []
    if {"commodity", "modal_price"}.issubset(df.columns):
        rows = []
        for commodity, sub in df.groupby("commodity"):
            mean = sub["modal_price"].mean()
            std = sub["modal_price"].std()
            if pd.notna(mean) and mean:
                rows.append(
                    {
                        "commodity": str(commodity),
                        "volatility": float(std / mean) if pd.notna(std) else 0,
                        "mean_price": float(mean),
                    }
                )
        volatility = sorted(rows, key=lambda row: row["volatility"], reverse=True)[:12]

    monthly = []
    if {"month", "modal_price"}.issubset(df.columns):
        monthly = clean_records(
            df.groupby("month")["modal_price"].mean().reset_index().rename(columns={"modal_price": "modal_price"}),
            12,
        )

    insights = []
    if average_price:
        insights.append(f"{average_price[0]['commodity']} has the highest average modal price in the processed market data.")
    if volatility:
        insights.append(f"{volatility[0]['commodity']} is the most volatile commodity by coefficient of variation.")

    return to_jsonable(
        {
            "status": "ok",
            "average_price_by_commodity": average_price,
            "price_volatility_by_crop": volatility,
            "monthly_price_trends": monthly,
            "drought_price_impact": _event_impact(df, "drought_indicator"),
            "flood_price_impact": _event_impact(df, "flood_indicator"),
            "market_table": clean_records(df, 50),
            "insights": insights,
        }
    )


def risk_summary(datasets: dict[str, pd.DataFrame]) -> dict[str, Any]:
    df = datasets.get("state_risk_index", pd.DataFrame())
    if df.empty:
        return {"status": "no_risk_data", "insights": ["Risk index dataset is missing or empty."]}

    high = clean_records(df.sort_values("risk_index", ascending=False), 8)
    stable = clean_records(df.sort_values("risk_index", ascending=True), 8)
    all_states = clean_records(df.sort_values("risk_index", ascending=False), 80)
    avg = float(df["risk_index"].mean()) if "risk_index" in df.columns else None

    policy_cards = [
        {
            "title": "High-risk state support",
            "recommendation": "Prioritize crop insurance enrollment, drought-resilient seed distribution, and district-level advisory alerts.",
        },
        {
            "title": "Rainfall variability response",
            "recommendation": "Use rainfall variability as an early policy trigger for irrigation scheduling and contingency crop planning.",
        },
        {
            "title": "Stable state scaling",
            "recommendation": "Replicate practices from stable states into matched agro-climatic zones with similar crop portfolios.",
        },
    ]

    insights = []
    if high:
        insights.append(f"{high[0]['state']} has the highest composite agricultural risk index.")
    if stable:
        insights.append(f"{stable[0]['state']} is currently the most stable state by the same score.")

    return to_jsonable(
        {
            "status": "ok",
            "top_high_risk_states": high,
            "top_stable_states": stable,
            "risk_score_chart": all_states,
            "national_avg_risk_index": avg,
            "policy_cards": policy_cards,
            "heatmap_placeholder": all_states,
            "insights": insights,
        }
    )


def suitability_summary(datasets: dict[str, pd.DataFrame]) -> dict[str, Any]:
    df = datasets.get("crop_suitability", pd.DataFrame())
    if df.empty:
        return {"status": "no_suitability_data", "insights": ["Crop suitability dataset is missing or empty."], "ranking": []}

    ranking = clean_records(df.sort_values("suitability_score", ascending=False), 20)
    best = ranking[0] if ranking else None

    balanced = None
    drought = None
    high_risk = None
    if not df.empty:
        if {"climate_score", "soil_health_score", "water_stress"}.issubset(df.columns):
            tmp = df.copy()
            tmp["balance_score"] = tmp["climate_score"] + tmp["soil_health_score"] - tmp["water_stress"]
            balanced = clean_records(tmp.sort_values("balance_score", ascending=False), 1)
        if "water_stress" in df.columns:
            drought = clean_records(df.sort_values("water_stress", ascending=True), 1)
            high_risk = clean_records(df.sort_values("water_stress", ascending=False), 1)

    cards = [
        {"label": "Best overall crop", "crop": best.get("crop") if best else None, "score": best.get("suitability_score") if best else None},
        {
            "label": "Balanced crop",
            "crop": balanced[0].get("crop") if balanced else None,
            "score": balanced[0].get("balance_score") if balanced else None,
        },
        {
            "label": "Drought-friendly crop",
            "crop": drought[0].get("crop") if drought else None,
            "score": drought[0].get("water_stress") if drought else None,
        },
        {
            "label": "Higher risk crop",
            "crop": high_risk[0].get("crop") if high_risk else None,
            "score": high_risk[0].get("water_stress") if high_risk else None,
        },
    ]

    return to_jsonable(
        {
            "status": "ok",
            "rows": int(len(df)),
            "ranking": ranking,
            "data": ranking,
            "recommendation_cards": cards,
            "insights": [
                f"{best['crop']} has the highest modeled suitability score." if best else "No crop suitability ranking is available."
            ],
        }
    )
