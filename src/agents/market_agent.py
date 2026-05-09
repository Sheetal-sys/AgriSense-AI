"""Market Agent: price leaders, volatility, drought/flood price impact."""

from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd


def run(market_df: pd.DataFrame) -> dict[str, Any]:
    out: dict[str, Any] = {
        "highest_avg_price_commodity": None,
        "most_volatile_commodity": None,
        "drought_price_impact": None,
        "flood_price_impact": None,
        "insights": [],
        "status": "ok",
    }

    if market_df.empty or "commodity" not in market_df.columns or "modal_price" not in market_df.columns:
        out["status"] = "no_market_data"
        out["insights"].append("Market dataset missing or lacks commodity/modal_price.")
        return out

    g = market_df.groupby("commodity")["modal_price"]
    mean_px = g.mean().sort_values(ascending=False)
    if len(mean_px):
        top = mean_px.index[0]
        out["highest_avg_price_commodity"] = {
            "commodity": str(top),
            "mean_modal_price": float(mean_px.iloc[0]),
        }

    vol_rows = []
    for commodity, sub in market_df.groupby("commodity"):
        prices = sub["modal_price"].astype(float)
        m = float(prices.mean())
        if m <= 0 or np.isnan(m):
            continue
        cv = float(prices.std() / m) if len(prices) > 1 else 0.0
        vol_rows.append((commodity, cv, m))

    if vol_rows:
        vol_rows.sort(key=lambda x: x[1], reverse=True)
        c, cv, m = vol_rows[0]
        out["most_volatile_commodity"] = {
            "commodity": str(c),
            "coefficient_of_variation": cv,
            "mean_modal_price": m,
        }

    def _impact(flag_col: str) -> dict[str, float | None]:
        if flag_col not in market_df.columns:
            return {"with_event_mean": None, "without_event_mean": None, "pct_diff": None}
        df = market_df.dropna(subset=["modal_price"])
        with_ev = df[df[flag_col] == 1]["modal_price"].mean()
        without = df[df[flag_col] == 0]["modal_price"].mean()
        try:
            with_ev_f = float(with_ev) if pd.notna(with_ev) else None
            without_f = float(without) if pd.notna(without) else None
            pct = None
            if with_ev_f is not None and without_f is not None and without_f != 0:
                pct = 100.0 * (with_ev_f - without_f) / without_f
            return {
                "with_event_mean": with_ev_f,
                "without_event_mean": without_f,
                "pct_diff": pct,
            }
        except Exception:
            return {"with_event_mean": None, "without_event_mean": None, "pct_diff": None}

    out["drought_price_impact"] = _impact("drought_indicator")
    out["flood_price_impact"] = _impact("flood_indicator")

    if out["highest_avg_price_commodity"]:
        h = out["highest_avg_price_commodity"]
        out["insights"].append(
            f"Highest average **modal price** commodity: **{h['commodity']}** "
            f"(INR {h['mean_modal_price']:,.2f})."
        )
    if out["most_volatile_commodity"]:
        v = out["most_volatile_commodity"]
        out["insights"].append(
            f"Most **volatile** commodity (CV): **{v['commodity']}** ({v['coefficient_of_variation']:.4f})."
        )
    dr = out["drought_price_impact"]
    if dr.get("pct_diff") is not None:
        out["insights"].append(
            f"Drought days vs normal: modal price ~**{dr['pct_diff']:+.1f}%** vs non-drought rows."
        )
    fl = out["flood_price_impact"]
    if fl.get("pct_diff") is not None:
        out["insights"].append(
            f"Flood-flagged rows vs normal: modal price ~**{fl['pct_diff']:+.1f}%** vs non-flood rows."
        )

    return out
