"""Report Agent: weekly farm strategy from all agent outputs."""

from __future__ import annotations

from typing import Any


def run(
    productivity: dict[str, Any],
    weather: dict[str, Any],
    market: dict[str, Any],
    risk: dict[str, Any],
    crop: dict[str, Any] | None,
) -> dict[str, Any]:
    lines = []

    # Headline
    rec = None
    if crop and crop.get("recommended_crop"):
        rec = crop["recommended_crop"]
    headline = (
        f"Weekly strategy: prioritize **{rec}** with climate-aware risk controls."
        if rec
        else "Weekly strategy: align planting with climate signals and market volatility."
    )

    lines.append("### Summary")
    lines.append("")
    for block in (
        productivity.get("insights") or [],
        weather.get("insights") or [],
        market.get("insights") or [],
        risk.get("insights") or [],
    ):
        for ins in block:
            lines.append(f"- {ins}")

    if crop and crop.get("status") == "ok":
        y = crop.get("predicted_yield_kg_per_ha")
        lines.append(
            f"- **Recommended crop:** {crop.get('recommended_crop')} "
            f"(predicted yield ~**{y:,.1f}** kg/ha given inputs)."
        )
    elif crop and crop.get("error"):
        lines.append(f"- Crop model note: {crop.get('error')}")

    summary = "\n".join(lines)

    action_items: list[str] = []
    if weather.get("highest_water_stress_crop"):
        w = weather["highest_water_stress_crop"]["crop"]
        action_items.append(f"Monitor irrigation / water retention for **{w}** (elevated water stress in historical data).")

    if market.get("most_volatile_commodity"):
        action_items.append(
            "Hedge or stagger sales for volatile commodities; watch weekly mandi spreads."
        )

    if risk.get("top_high_risk_states"):
        st = risk["top_high_risk_states"][0]["state"]
        action_items.append(f"If operating in high-risk regions (e.g. **{st}**), diversify crops and insurance.")

    if crop and crop.get("recommended_crop"):
        action_items.append(
            f"Validate **{crop['recommended_crop']}** against local extension advisory and soil tests."
        )

    action_items.append("Re-run this planner weekly as weather and mandi prices update.")

    return {
        "headline": headline,
        "summary": summary,
        "action_items": action_items,
        "markdown_report": _full_markdown(headline, summary, action_items),
    }


def _full_markdown(headline: str, summary: str, actions: list[str]) -> str:
    parts = [f"## {headline}", "", summary, "", "### Action items", ""]
    for a in actions:
        parts.append(f"- {a}")
    return "\n".join(parts)
