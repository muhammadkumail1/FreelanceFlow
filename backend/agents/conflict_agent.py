"""
Agent 5 — Conflict Resolution Agent
Detects when Rate Agent and Tax Agent give contradictory signals.
E.g. Rate says HOLD but Tax says WITHDRAW before threshold resets.
Uses Groq llama-3.3-70b for meta-level deliberation.
"""

import json
from groq import AsyncGroq


async def run(rate_data: dict, fee_data: dict, tax_data: dict, groq_api_key: str) -> dict:
    client = AsyncGroq(api_key=groq_api_key)

    rate_rec = rate_data["analysis"].get("timing_recommendation", "UNKNOWN")
    rate_reasoning = rate_data["analysis"].get("reasoning", "")
    fee_best = fee_data.get("best_platform", "unknown")
    fee_savings = fee_data.get("savings_best_vs_worst_pkr", 0)
    tax_timing = tax_data.get("tax_timing_advice", "immediate")
    tax_threshold = tax_data.get("threshold_warning", False)
    tax_insight = tax_data.get("key_tax_insight", "")

    # Simple rule-based conflict detection first
    has_rate_fee_conflict = (rate_rec == "HOLD" and fee_savings > 10000)
    has_rate_tax_conflict = (rate_rec == "HOLD" and tax_threshold)
    has_any_conflict = has_rate_fee_conflict or has_rate_tax_conflict

    prompt = f"""You are a meta-level financial advisor resolving conflicts between specialist agents.

AGENT SIGNALS:
- Rate Intelligence Agent says: {rate_rec}
  Reasoning: "{rate_reasoning}"

- Fee Optimizer Agent says: Best platform is {fee_best}, potential savings Rs.{fee_savings:,} vs worst option

- Tax & Compliance Agent says: {tax_timing.upper()}
  Threshold warning: {tax_threshold}
  Tax insight: "{tax_insight}"

DETECTED CONFLICTS:
- Rate vs Tax conflict: {has_rate_tax_conflict} (Rate says wait, but tax threshold may force action)
- Rate vs Fee conflict: {has_rate_fee_conflict} (Rate says wait, but significant fee savings available now)

Your job: Explain both sides of any conflict clearly so the Advisory Agent can make an informed decision.
If no real conflict, confirm agents are aligned.

Return ONLY valid JSON:
{{
  "has_conflict": <true|false>,
  "conflict_type": "rate_vs_tax|rate_vs_fee|none|multiple",
  "conflict_description": "<clear description of the tension, or 'Agents are aligned'>",
  "hold_argument": "<strongest case for waiting>",
  "withdraw_argument": "<strongest case for withdrawing now>",
  "resolution_hint": "<which signal should take priority and why>",
  "urgency_level": "low|medium|high"
}}"""

    response = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        max_tokens=600,
    )

    result = json.loads(response.choices[0].message.content)
    result["has_conflict"] = has_any_conflict  # override with deterministic value
    return result
